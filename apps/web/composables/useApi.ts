export function useApi() {
  const { session } = useAccount();

  return async function api<T>(path: string, body?: unknown, method?: "DELETE"): Promise<T> {
    const token = session.value?.access_token;
    const reply: unknown = await $fetch(path, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      body: body as Record<string, unknown> | undefined,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });
    return reply as T;
  };
}
