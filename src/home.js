import {
    apiFetch,
    escapeHTML,
    logout,
    mediaFileUrl,
    setMessage,
} from "./api.js";

const catalogGrid = document.querySelector("#catalog-grid");
const catalogStatus = document.querySelector("#catalog-status");
const clearCatalogFilter = document.querySelector("#clear-catalog-filter");
const mediaTypes = ["anime", "drakor", "manga", "novel"];
const categoryNames = {
    anime: "Anime",
    drakor: "Drama",
    manga: "Manga",
    novel: "Light Novel",
};
const requestedType = new URLSearchParams(window.location.search).get("type");
const selectedType = mediaTypes.includes(requestedType) ? requestedType : "";
const token = localStorage.getItem("token");
const role = localStorage.getItem("userRole");
const creatorMenu = document.querySelector("#creator-studio-menu");
const studioCta = document.querySelector("#studio-cta");
const loginLink = document.querySelector("#login-link");
const logoutButton = document.querySelector("#logout-button");

if (token) {
    loginLink.classList.add("hidden");
    logoutButton.classList.remove("hidden");
}

if (role === "creator") {
    creatorMenu.classList.remove("hidden");
    studioCta.classList.remove("hidden");
}

logoutButton.addEventListener("click", logout);

if (selectedType) {
    clearCatalogFilter.classList.remove("hidden");
}

function renderMedia(media) {
    const coverUrl = mediaFileUrl(media.cover_url);
    const cover = coverUrl
        ? `<img src="${escapeHTML(coverUrl)}" alt="Cover ${escapeHTML(media.title)}" loading="lazy">`
        : `<div class="media-cover-placeholder">${escapeHTML(media.type)}</div>`;

    return `
        <article class="media-card">
            ${cover}
            <div class="media-card-content">
                <span class="media-type">${escapeHTML(media.type)}</span>
                <h3>${escapeHTML(media.title)}</h3>
                <p class="media-genre">${escapeHTML(media.genre)}</p>
                <p>${escapeHTML(media.description || "Belum ada deskripsi.")}</p>
            </div>
        </article>
    `;
}

async function loadCatalog() {
    setMessage(catalogStatus, "Memuat katalog FlipPlay...");
    catalogGrid.replaceChildren();

    try {
        const endpoint = selectedType
            ? `/media?type=${encodeURIComponent(selectedType)}`
            : "/media";
        const result = await apiFetch(endpoint);
        const media = result?.data;
        if (!Array.isArray(media)) {
            throw new Error("Format data katalog dari API tidak sesuai.");
        }

        catalogGrid.innerHTML = media.map(renderMedia).join("");
        setMessage(
            catalogStatus,
            media.length
                ? `${media.length} konten${selectedType ? ` kategori ${categoryNames[selectedType]}` : ""} ditampilkan.`
                : selectedType
                    ? `Belum ada konten untuk kategori ${categoryNames[selectedType]}.`
                    : "Belum ada konten. Silakan kembali nanti.",
        );
    } catch (error) {
        setMessage(catalogStatus, `Katalog gagal dimuat: ${error.message}`, "error");
    }
}

loadCatalog();
