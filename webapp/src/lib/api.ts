const baseUrl = import.meta.env.VITE_BACKEND_URL || "";

class ApiError extends Error {
  constructor(public status: number, public data: unknown, message: string) {
    super(message);
  }
}

const request = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${baseUrl}${url}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body && typeof options.body === "string" ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) return undefined as T;

  const json: unknown = await response.json();

  if (!response.ok) {
    const errJson = json as { error?: { message?: string }; message?: string } | null;
    throw new ApiError(response.status, json, errJson?.error?.message ?? errJson?.message ?? "Request failed");
  }

  // Unwrap { data: T } envelope
  if (json && typeof json === "object" && "data" in json) {
    return (json as { data: T }).data;
  }

  return json as T;
};

export const api = {
  get: <T>(url: string, options?: RequestInit) => request<T>(url, { method: "GET", ...options }),
  post: <T>(url: string, body?: unknown, options?: RequestInit) =>
    request<T>(url, { method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined, ...options }),
  put: <T>(url: string, body?: unknown, options?: RequestInit) =>
    request<T>(url, { method: "PUT", body: body !== undefined ? JSON.stringify(body) : undefined, ...options }),
  patch: <T>(url: string, body?: unknown, options?: RequestInit) =>
    request<T>(url, { method: "PATCH", body: body !== undefined ? JSON.stringify(body) : undefined, ...options }),
  delete: <T>(url: string, options?: RequestInit) => request<T>(url, { method: "DELETE", ...options }),
  raw: (url: string, options?: RequestInit) =>
    fetch(`${baseUrl}${url}`, { credentials: "include", ...options }),
};

export { ApiError };
