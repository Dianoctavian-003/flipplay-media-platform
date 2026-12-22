import {
    apiFetch,
    clearFieldErrors,
    saveSession,
    setMessage,
    showFieldErrors,
} from "./api.js";

const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const notice = document.querySelector("#auth-notice");
const loginTab = document.querySelector("#show-login");
const registerTab = document.querySelector("#show-register");

function selectForm(formName) {
    const showLogin = formName === "login";
    loginForm.hidden = !showLogin;
    registerForm.hidden = showLogin;
    loginTab.classList.toggle("active", showLogin);
    registerTab.classList.toggle("active", !showLogin);
    loginTab.setAttribute("aria-selected", String(showLogin));
    registerTab.setAttribute("aria-selected", String(!showLogin));
    setMessage(notice, "");
}

function handleQueryNotice() {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("reason");
    if (reason === "expired") {
        setMessage(notice, "Sesi berakhir atau token tidak valid. Silakan login kembali.", "error");
    } else if (reason === "forbidden") {
        setMessage(notice, "Halaman Creator Studio hanya dapat diakses oleh creator.", "error");
    }
}

async function submitAuth(event, endpoint, form, successMessage) {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Memproses...";
    clearFieldErrors(form);
    setMessage(notice, "");

    try {
        const payload = Object.fromEntries(new FormData(form).entries());
        const result = await apiFetch(endpoint, {
            method: "POST",
            body: JSON.stringify(payload),
        });
        saveSession(result);
        setMessage(notice, successMessage);
        const next = new URLSearchParams(window.location.search).get("next");
        window.location.assign(next === "creator-studio" && result.user.role === "creator"
            ? "./creator-studio.html"
            : "./index.html");
    } catch (error) {
        if (error.status === 422) {
            showFieldErrors(form, error.body?.errors);
            setMessage(notice, "Periksa kembali kolom yang ditandai.", "error");
        } else {
            setMessage(
                notice,
                error.status === 401
                    ? "Email atau password salah."
                    : error.status === 403
                        ? "Akun ini tidak diizinkan melakukan tindakan tersebut."
                        : error.message,
                "error",
            );
        }
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
}

loginTab.addEventListener("click", () => selectForm("login"));
registerTab.addEventListener("click", () => selectForm("register"));
loginForm.addEventListener("submit", (event) => {
    submitAuth(event, "/auth/login", loginForm, "Login berhasil.");
});
registerForm.addEventListener("submit", (event) => {
    submitAuth(event, "/auth/register", registerForm, "Akun berhasil dibuat.");
});

handleQueryNotice();
