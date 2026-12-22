const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function readResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (response.status === 204) {
    return null;
  }

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text ? { detail: text } : null;
}

export async function apiFetch(path, options = {}) {
  const {
    auth = true,
    body,
    headers: customHeaders,
    ...requestOptions
  } = options;

  const headers = {
    Accept: "application/json",
    ...customHeaders,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = sessionStorage.getItem("univera.accessToken");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers,
    body:
      body === undefined ||
      typeof body === "string" ||
      body instanceof FormData
        ? body
        : JSON.stringify(body),
  });

  const data = await readResponse(response);

  if (!response.ok) {
    if (auth && response.status === 401) {
      sessionStorage.removeItem("univera.user");
      sessionStorage.removeItem("univera.accessToken");
      window.dispatchEvent(
        new Event("univera-auth-invalid"),
      );
    }

    const message =
      data?.detail ||
      data?.error ||
      data?.non_field_errors?.[0] ||
      "The backend request failed.";

    throw new ApiError(message, response.status, data);
  }

  return data;
}
