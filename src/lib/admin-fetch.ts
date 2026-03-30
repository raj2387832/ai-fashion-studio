const ADMIN_TOKEN_KEY = "admin_session_token";
const ADMIN_USER_KEY = "admin_session_user";

export async function adminFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  const headers = new Headers(options.headers);
  headers.set("x-admin-token", token);

  const response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  return response;
}
