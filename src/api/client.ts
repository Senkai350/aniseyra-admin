const SESSION_KEY = "aniseyra.admin.session";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = "ApiError"; }
}
export function readToken() { return sessionStorage.getItem(SESSION_KEY); }
export function writeToken(token: string | null) {
  if (token) sessionStorage.setItem(SESSION_KEY, token);
  else sessionStorage.removeItem(SESSION_KEY);
}
export function message(error: unknown) {
  return error instanceof Error ? error.message : "Не удалось выполнить запрос";
}
async function errorResponse(response: Response) {
  let detail = "Ошибка запроса (" + response.status + ")";
  try {
    const data = await response.json() as { detail?: string; title?: string; errors?: { location?: string; message?: string }[] };
    detail = data.detail || data.title || detail;
    if (data.errors?.length) detail += ": " + data.errors.map(e => [e.location, e.message].filter(Boolean).join(" — ")).join("; ");
  } catch { /* non-JSON upstream error */ }
  return new ApiError(response.status, detail);
}
export async function request(path: string, init: RequestInit = {}, auth = true): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = readToken();
  if (auth && token) headers.set("Authorization", "Bearer " + token);
  if (!path.startsWith("/api/v1/")) throw new Error("Недопустимый API-путь");
  const res = await fetch(path, { ...init, headers, credentials: "same-origin", cache: "no-store", redirect: "error" });
  if (!res.ok) {
    if (res.status === 401 && auth && token && readToken() === token) {
      writeToken(null);
      window.dispatchEvent(new Event("aniseyra:session-expired"));
    }
    throw await errorResponse(res);
  }
  return res;
}
export async function json<T>(path: string, method = "GET", body?: unknown, auth = true): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const res = await request("/api/v1" + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }, auth);
  return await res.json() as T;
}
export async function download(path: string, filename: string) {
  const response = await request(path);
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
