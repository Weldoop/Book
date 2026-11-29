import { library } from "../lib/session.ts";

export default defineEventHandler(async (event) => {
  const caller = await requireUser(event);
  return library(playDatabase(event), caller.id, process.env, caller.email);
});
