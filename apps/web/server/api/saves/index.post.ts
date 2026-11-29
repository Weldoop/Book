import { requestedModel } from "../../../shared/play.ts";
import { openGame } from "../../lib/session.ts";

export default defineEventHandler(async (event) => {
  const caller = await requireUser(event);
  const body = await readBody(event);
  const configId = body && typeof body === "object" ? (body as { configId?: unknown }).configId : undefined;
  return sendPlay(await openGame(playDatabase(event), caller.id, configId, storyModel(requestedModel(body))), caller);
});
