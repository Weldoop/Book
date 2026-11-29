import { readSave } from "../../lib/session.ts";

export default defineEventHandler(async (event) => {
  const caller = await requireUser(event);
  const id = getRouterParam(event, "id") ?? "";
  return sendPlay(await readSave(playDatabase(event), caller.id, id), caller);
});
