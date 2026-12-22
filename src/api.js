import { API_BASE_URL } from "./config.js";

export class ApiError extends Error {
    constructor(message, status, body) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.body = body;
    }
}

function clearSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
}

function redirectToLogin(reason) {
    clearSession();

    if (window.location.pathname.endsWith("/login.html")) return;
    window.location.assign(`./login.html?reason=${encodeURIComponent(reason)}`);
}

export async function apiFetch(endpoint, options = {}) {
    const headers = new Headers(options.headers || {});
    const body = options.body;
    const isFormData = body instanceof FormData;

    headers.set("Accept", "application/json");
    if (body && !isFormData && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const token = localStorage.getItem("token");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const responseBody = response.status === 204
        ? null
        : await response.json().catch(() => null);

    const isAuthSubmission = /^\/auth\/(login|register)$/.test(endpoint);
    if (response.status === 401 && !isAuthSubmission) {
        redirectToLogin("expired");
        throw new ApiError("Sesi berakhir. Silakan login kembali.", 401, responseBody);
    }

    if (!response.ok) {
        throw new ApiError(
            responseBody?.message || `Permintaan gagal (HTTP ${response.status}).`,
            response.status,
            responseBody,
        );
    }

    return responseBody;
}

export function saveSession(result) {
    if (!result?.access_token || !result?.user?.role) {
        throw new Error("Respons autentikasi API tidak memuat access_token atau role pengguna.");
    }
    localStorage.setItem("token", result.access_token);
    localStorage.setItem("userRole", result.user.role);
}

export async function logout() {
    try {
        if (localStorage.getItem("token")) {
            await apiFetch("/auth/logout", { method: "POST" });
        }
    } finally {
        clearSession();
        window.location.assign("./index.html");
    }
}

export function mediaFileUrl(fileUrl) {
    if (!fileUrl) return "";

    try {
        const apiUrl = new URL(API_BASE_URL);
        const siteUrl = new URL(fileUrl, `${apiUrl.origin}/`);
        if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") return "";
        return siteUrl.href;
    } catch {
        return "";
    }
}

export function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function showFieldErrors(form, errors) {
    clearFieldErrors(form);
    Object.entries(errors || {}).forEach(([field, messages]) => {
        const errorElement = form.querySelector(`[data-error-for="${CSS.escape(field)}"]`);
        if (errorElement) errorElement.textContent = messages[0] || "Periksa kembali nilai ini.";
    });
}

export function clearFieldErrors(form) {
    form.querySelectorAll("[data-error-for]").forEach((element) => {
        element.textContent = "";
    });
}

export function setMessage(element, message, kind = "info") {
    element.textContent = message;
    element.dataset.kind = kind;
    element.hidden = !message;
}
