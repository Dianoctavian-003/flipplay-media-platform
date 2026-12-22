import {
    apiFetch,
    clearFieldErrors,
    escapeHTML,
    logout,
    mediaFileUrl,
    setMessage,
    showFieldErrors,
} from "./api.js";

const mediaForm = document.querySelector("#media-form");
const studioStatus = document.querySelector("#studio-status");
const mediaStatus = document.querySelector("#media-status");
const studioToast = document.querySelector("#studio-toast");
const studioGrid = document.querySelector("#studio-grid");
const submitButton = mediaForm.querySelector('[type="submit"]');
const editableTypes = ["anime", "drakor", "manga", "novel"];

function notify(message, kind = "info") {
    setMessage(studioToast, message, kind);
}

async function guardCreatorRoute() {
    const role = localStorage.getItem("userRole");
    if (!localStorage.getItem("token")) {
        window.location.replace("./login.html?next=creator-studio");
        return false;
    }
    if (role !== "creator") {
        window.location.replace("./login.html?reason=forbidden");
        return false;
    }

    try {
        const result = await apiFetch("/auth/me");
        const user = result?.data;
        if (!user || user.role !== "creator") {
            window.location.replace("./login.html?reason=forbidden");
            return false;
        }
        localStorage.setItem("userRole", user.role);
        return true;
    } catch (error) {
        if (error.status !== 401) {
            setMessage(studioStatus, `Gagal memverifikasi akun: ${error.message}`, "error");
        }
        return false;
    }
}

function mediaCard(media) {
    const coverUrl = mediaFileUrl(media.cover_url);
    const cover = coverUrl
        ? `<img src="${escapeHTML(coverUrl)}" alt="Cover ${escapeHTML(media.title)}" loading="lazy">`
        : `<div class="media-cover-placeholder">${escapeHTML(media.type)}</div>`;
    const typeOptions = [...new Set([...editableTypes, media.type])]
        .map((type) => `
            <option value="${escapeHTML(type)}" ${type === media.type ? "selected" : ""}>
                ${escapeHTML(type)}
            </option>
        `)
        .join("");

    return `
        <article class="media-card">
            ${cover}
            <div class="media-card-content">
                <span class="media-type">${escapeHTML(media.type)}</span>
                <h3>${escapeHTML(media.title)}</h3>
                <p class="media-genre">${escapeHTML(media.genre)}</p>
                <p>${escapeHTML(media.description || "Belum ada deskripsi.")}</p>
                <button type="button" class="integration-button integration-button-secondary"
                    data-toggle-edit="${escapeHTML(media.id)}" aria-expanded="false"
                    aria-controls="edit-media-${escapeHTML(media.id)}">
                    Edit
                </button>
                <form id="edit-media-${escapeHTML(media.id)}" class="media-edit-form integration-form"
                    data-edit-form data-edit-media="${escapeHTML(media.id)}" hidden>
                    <label>Jenis konten
                        <select name="type" required>${typeOptions}</select>
                        <span class="field-error" data-error-for="type"></span>
                    </label>
                    <label>Judul
                        <input name="title" type="text" maxlength="255" value="${escapeHTML(media.title)}" required>
                        <span class="field-error" data-error-for="title"></span>
                    </label>
                    <label>Genre
                        <input name="genre" type="text" maxlength="100" value="${escapeHTML(media.genre)}" required>
                        <span class="field-error" data-error-for="genre"></span>
                    </label>
                    <label>Deskripsi
                        <textarea name="description" rows="4" maxlength="5000">${escapeHTML(media.description || "")}</textarea>
                        <span class="field-error" data-error-for="description"></span>
                    </label>
                    <label>Ganti cover (opsional; JPG, PNG, atau WEBP; maks. 10 MB)
                        <input name="cover" type="file" accept="image/jpeg,image/png,image/webp">
                        <span class="field-error" data-error-for="cover"></span>
                    </label>
                    <button type="submit" class="integration-button">Simpan perubahan</button>
                    <button type="button" class="integration-button integration-button-danger"
                        data-delete-media="${escapeHTML(media.id)}" data-media-title="${escapeHTML(media.title)}">
                        Hapus konten
                    </button>
                    <p class="integration-message" data-edit-status role="status" aria-live="polite" hidden></p>
                </form>
            </div>
        </article>
    `;
}

async function loadMedia() {
    setMessage(mediaStatus, "Memuat konten...");
    studioGrid.replaceChildren();
    try {
        const result = await apiFetch("/media");
        if (!Array.isArray(result?.data)) throw new Error("Format data katalog dari API tidak sesuai.");
        studioGrid.innerHTML = result.data.map(mediaCard).join("");
        for (const media of result.data) {
            const form = studioGrid.querySelector(`[data-edit-media="${CSS.escape(String(media.id))}"]`);
            form.dataset.original = JSON.stringify({
                type: media.type,
                title: media.title,
                genre: media.genre,
                description: media.description || "",
            });
        }
        setMessage(mediaStatus, result.data.length
            ? `${result.data.length} konten tersedia.`
            : "Belum ada konten di katalog.");
    } catch (error) {
        setMessage(mediaStatus, `Konten gagal dimuat: ${error.message}`, "error");
    }
}

mediaForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(mediaForm);
    setMessage(studioStatus, "Menyimpan konten...");
    submitButton.disabled = true;

    const values = new FormData(mediaForm);
    const cover = values.get("cover");
    const payload = {
        type: values.get("type"),
        title: values.get("title"),
        genre: values.get("genre"),
        description: values.get("description"),
    };

    try {
        const created = await apiFetch("/media", {
            method: "POST",
            body: JSON.stringify(payload),
        });

        if (cover instanceof File && cover.size > 0) {
            const formData = new FormData();
            formData.append("cover", cover);
            try {
                await apiFetch(`/media/${created.data.id}/cover`, {
                    method: "POST",
                    body: formData,
                });
            } catch (error) {
                mediaForm.reset();
                if (error.status === 422) {
                    showFieldErrors(mediaForm, error.body?.errors);
                }
                setMessage(
                    studioStatus,
                    error.status === 422
                        ? "Konten berhasil dibuat, tetapi validasi cover gagal. Periksa kolom cover."
                        : `Konten berhasil dibuat, tetapi upload cover gagal: ${error.message}`,
                    "error",
                );
                notify(studioStatus.textContent, "error");
                await loadMedia();
                return;
            }
        }

        mediaForm.reset();
        setMessage(studioStatus, "Konten berhasil disimpan.");
        await loadMedia();
        notify("Konten berhasil disimpan.", "success");
    } catch (error) {
        if (error.status === 422) {
            showFieldErrors(mediaForm, error.body?.errors);
            setMessage(studioStatus, "Validasi gagal. Periksa pesan pada setiap kolom.", "error");
        } else if (error.status === 403) {
            setMessage(studioStatus, "Akses ditolak. Hanya creator yang dapat mengelola konten.", "error");
        } else {
            setMessage(studioStatus, `Konten gagal disimpan: ${error.message}`, "error");
        }
        notify(studioStatus.textContent, "error");
    } finally {
        submitButton.disabled = false;
    }
});

studioGrid.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-edit-form]");
    if (!form) return;
    event.preventDefault();

    clearFieldErrors(form);
    const values = new FormData(form);
    const file = values.get("cover");
    const submitButton = form.querySelector('[type="submit"]');
    const deleteButton = form.querySelector("[data-delete-media]");
    const status = form.querySelector("[data-edit-status]");
    const mediaId = encodeURIComponent(form.dataset.editMedia);
    const original = JSON.parse(form.dataset.original);
    const payload = {};

    for (const field of ["type", "title", "genre", "description"]) {
        const value = values.get(field) ?? "";
        if (value !== original[field]) payload[field] = value;
    }

    const hasCover = file instanceof File && file.size > 0;
    if (!Object.keys(payload).length && !hasCover) {
        setMessage(status, "Belum ada perubahan untuk disimpan.");
        return;
    }

    submitButton.disabled = true;
    deleteButton.disabled = true;
    setMessage(status, "Menyimpan perubahan...");

    try {
        if (Object.keys(payload).length) {
            await apiFetch(`/media/${mediaId}`, {
                method: "PATCH",
                body: JSON.stringify(payload),
            });
        }

        if (hasCover) {
            const body = new FormData();
            body.append("cover", file);
            try {
                await apiFetch(`/media/${mediaId}/cover`, {
                    method: "POST",
                    body,
                });
            } catch (error) {
                await loadMedia();
                const message = Object.keys(payload).length
                    ? `Detail konten tersimpan, tetapi cover gagal diunggah: ${error.message}`
                    : `Cover gagal diunggah: ${error.message}`;
                setMessage(mediaStatus, message, "error");
                notify(message, "error");
                return;
            }
        }

        await loadMedia();
        notify("Konten berhasil diperbarui.", "success");
    } catch (error) {
        if (error.status === 422) {
            showFieldErrors(form, error.body?.errors);
            setMessage(status, "Data tidak valid. Periksa kembali kolom yang ditandai.", "error");
        } else if (error.status === 403) {
            setMessage(status, "Akses ditolak. Hanya creator yang dapat mengubah konten.", "error");
        } else {
            setMessage(status, `Perubahan gagal disimpan: ${error.message}`, "error");
        }
        notify(status.textContent, "error");
    } finally {
        submitButton.disabled = false;
        deleteButton.disabled = false;
    }
});

studioGrid.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-toggle-edit]");
    if (editButton) {
        const form = document.getElementById(`edit-media-${editButton.dataset.toggleEdit}`);
        form.hidden = !form.hidden;
        editButton.setAttribute("aria-expanded", String(!form.hidden));
        editButton.textContent = form.hidden ? "Edit" : "Tutup edit";
        return;
    }

    const button = event.target.closest("[data-delete-media]");
    if (!button) return;
    const title = button.dataset.mediaTitle;
    if (!window.confirm(`Hapus "${title}" dari katalog?`)) return;

    button.disabled = true;
    setMessage(mediaStatus, `Menghapus "${title}"...`);
    try {
        await apiFetch(`/media/${encodeURIComponent(button.dataset.deleteMedia)}`, {
            method: "DELETE",
        });
        await loadMedia();
        notify(`Konten "${title}" berhasil dihapus.`, "success");
    } catch (error) {
        setMessage(mediaStatus, `Gagal menghapus konten: ${error.message}`, "error");
        notify(mediaStatus.textContent, "error");
        button.disabled = false;
    }
});

document.querySelector("#studio-logout").addEventListener("click", logout);
document.querySelector("#refresh-media").addEventListener("click", loadMedia);

if (await guardCreatorRoute()) {
    await loadMedia();
}
