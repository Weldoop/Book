import { createClient } from "@supabase/supabase-js";
import { createProvider } from "@book/llm";
import type { LLMProvider } from "@book/schema";
import type { H3Event } from "h3";
import { SupabasePlayDb } from "../lib/supabase-db.ts";
import { isTester, storyModelById, withoutDebug } from "../../shared/play.ts";
import type { PlayView } from "../../shared/play.ts";
import type { PlayOutcome } from "../lib/session.ts";

function configured(event: H3Event): { url: string; publishable: string; secret: string } {
  const config = useRuntimeConfig(event);
  const url = config.public.supabaseUrl;
  const publishable = config.public.supabaseKey;
  const secret = config.supabaseSecretKey;
  if (!url || !publishable || !secret) {
    throw createError({
      statusCode: 500,
      statusMessage: "Not configured",
      data: { error: "Supabase URL, publishable key, and secret key are not set." },
    });
  }
  return { url, publishable, secret };
}

export function playDatabase(event: H3Event): SupabasePlayDb {
  const { url, secret } = configured(event);
  const client = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  return new SupabasePlayDb(client);
}

export interface Caller {
  id: string;
  email: string | null;
  tester: boolean;
}

export async function requireUser(event: H3Event): Promise<Caller> {
  const { url, publishable } = configured(event);
  const header = getHeader(event, "authorization") ?? "";
  const token = /^Bearer\s+(\S+)/i.exec(header)?.[1];
  if (!token) {
    throw createError({ statusCode: 401, statusMessage: "Sign in", data: { error: "Sign in first." } });
  }
  const client = createClient(url, publishable, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    throw createError({ statusCode: 401, statusMessage: "Sign in", data: { error: "Sign in again." } });
  }
  const email = data.user.email ?? null;
  return { id: data.user.id, email, tester: isTester(email, process.env) };
}

export function storyModel(requested?: unknown): LLMProvider {
  const choice = storyModelById(requested);
  const env = { ...process.env, BOOK_MODEL_STRONG: choice.id, BOOK_MODEL_CHEAP: choice.cheap };
  if (choice.provider === "xai") {
    if (!process.env.XAI_API_KEY) {
      throw createError({
        statusCode: 500,
        statusMessage: "No model key",
        data: { error: "XAI_API_KEY is not set on the server." },
      });
    }
    return createProvider("xai", env);
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    throw createError({
      statusCode: 500,
      statusMessage: "No model key",
      data: { error: "ANTHROPIC_API_KEY is not set on the server." },
    });
  }
  return createProvider("anthropic", env);
}

/** Debug figures leave the server only for a tester. */
export function sendPlay(outcome: PlayOutcome, caller: Caller): PlayView {
  if (!outcome.ok) {
    throw createError({
      statusCode: outcome.status,
      statusMessage: "Request failed",
      data: { error: outcome.error },
    });
  }
  return caller.tester ? outcome.view : withoutDebug(outcome.view);
}
