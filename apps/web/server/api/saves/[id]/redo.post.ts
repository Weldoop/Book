import { requestedModel } from "../../../../shared/play.ts";
import { redoTurn } from "../../../lib/session.ts";

export default defineEventHandler(async (event) => {
  const caller = await requireUser(event);
  const id = getRouterParam(event, "id") ?? "";
  const body = await readBody(event);
  const input = body && typeof body === "object" ? (body as { input?: unknown }).input : undefined;
  return sendPlay(await redoTurn(playDatabase(event), caller.id, id, input, storyModel(requestedModel(body))), caller);
});
