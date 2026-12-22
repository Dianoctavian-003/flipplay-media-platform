const API_URL = "https://graphql.anilist.co";
const ANILIST_QUERY = `
    query VibeGridMedia($type: MediaType!) {
        Page(perPage: 16) {
            media(type: $type, sort: POPULARITY_DESC, isAdult: false) {
                id
                title { english romaji native }
                coverImage { large }
                averageScore
                episodes
                chapters
                volumes
                genres
                description(asHtml: false)
                siteUrl
            }
        }
    }
`;

const MEDIA_SOURCES = [
    { type: "anime", queryType: "ANIME" },
    { type: "manga", queryType: "MANGA" },
];

const FALLBACK_MEDIA = [
    {
        type: "anime",
        title: "Attack on Titan",
        score: 8.5,
        episodes: 25,
        genres: [{ name: "Action" }, { name: "Drama" }, { name: "Suspense" }],
        synopsis: "Di balik tembok yang melindungi manusia, Eren dan teman-temannya menghadapi ancaman para Titan.",
        url: "https://myanimelist.net/anime/16498/Shingeki_no_Kyojin",
        localImage: "./images/anime.jpg",
    },
    {
        type: "anime",
        title: "Haikyu!!",
        score: 8.4,
        episodes: 25,
        genres: [{ name: "Sports" }, { name: "Drama" }, { name: "School" }],
        synopsis: "Shoyo Hinata bergabung dengan tim voli sekolah dan berusaha mengejar impiannya sebagai pemain.",
        url: "https://myanimelist.net/anime/20583/Haikyuu",
        localImage: "./images/anime.jpg",
    },
    {
        type: "anime",
        title: "Violet Evergarden",
        score: 8.7,
        episodes: 13,
        genres: [{ name: "Drama" }, { name: "Fantasy" }],
        synopsis: "Violet memulai hidup baru dengan menulis surat dan mencoba memahami arti kata-kata yang pernah ia dengar.",
        url: "https://myanimelist.net/anime/33352/Violet_Evergarden",
        localImage: "./images/anime.jpg",
    },
    {
        type: "anime",
        title: "Your Lie in April",
        score: 8.6,
        episodes: 22,
        genres: [{ name: "Drama" }, { name: "Romance" }, { name: "Music" }],
        synopsis: "Seorang pianis muda menemukan kembali musik setelah bertemu pemain biola yang penuh semangat.",
        url: "https://myanimelist.net/anime/23273/Shigatsu_wa_Kimi_no_Uso",
        localImage: "./images/anime.jpg",
    },
    {
        type: "anime",
        title: "Blue Lock",
        score: 8.1,
        episodes: 24,
        genres: [{ name: "Sports" }, { name: "Action" }],
        synopsis: "Para striker muda bersaing dalam program latihan intensif untuk membentuk penyerang terbaik Jepang.",
        url: "https://myanimelist.net/anime/49596/Blue_Lock",
        localImage: "./images/anime.jpg",
    },
    {
        type: "manga",
        title: "One Piece",
        score: 9.2,
        chapters: 1100,
        volumes: 100,
        genres: [{ name: "Action" }, { name: "Adventure" }, { name: "Fantasy" }],
        synopsis: "Monkey D. Luffy berlayar bersama krunya untuk mencari harta karun legendaris bernama One Piece.",
        url: "https://myanimelist.net/manga/13/One_Piece",
        localImage: "./images/manga.jpg",
    },
];

const AURAS = [
    { id: "all", label: "Semua Aura", matches: () => true },
    {
        id: "high-energy",
        label: "High Energy",
        matches: (media) => hasGenre(media, ["Action", "Adventure", "Sports"]),
    },
    {
        id: "melancholy",
        label: "Melancholy",
        matches: (media) => hasGenre(media, ["Drama", "Romance", "Suspense", "Tragedy"]),
    },
    {
        id: "binge-mode",
        label: "Binge Mode",
        matches: (media) => media.type === "anime"
            ? (media.episodes ?? 0) >= 24
            : (media.chapters ?? 0) >= 50 || (media.volumes ?? 0) >= 10,
    },
];

const MEDIA_FILTERS = [
    { id: "all", label: "Semua" },
    { id: "anime", label: "Anime" },
    { id: "manga", label: "Manga" },
    { id: "drama", label: "Drama" },
];

let allMedia = [];
let activeAura = "all";
let activeMedia = "all";
let keyword = "";

const searchInput = document.getElementById("search");
const mediaButtons = document.getElementById("media-buttons");
const auraButtons = document.getElementById("aura-buttons");
const resultInfo = document.getElementById("result-info");
const loadingElement = document.getElementById("loading");
const errorElement = document.getElementById("error");
const errorMessage = document.getElementById("error-message");
const retryButton = document.getElementById("retry-btn");
const emptyElement = document.getElementById("empty");
const grid = document.getElementById("grid");

function hasGenre(media, names) {
    return (media.genres ?? []).some((genre) => names.includes(genre.name));
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getSafeUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" ? url.href : "#";
    } catch {
        return "#";
    }
}

function getSafeImageUrl(value) {
    try {
        const baseUrl = new URL(document.baseURI);
        const url = new URL(value, baseUrl);
        return url.protocol === "https:" || url.origin === baseUrl.origin ? url.href : "";
    } catch {
        return "";
    }
}

function createCard(media) {
    const title = media.title_english || media.title || "Judul tidak tersedia";
    const imageUrl = media.localImage || media.images?.jpg?.large_image_url || media.images?.jpg?.image_url;
    const isDrama = media.type === "anime" && hasGenre(media, ["Drama"]);
    const mediaLabel = isDrama ? "Drama · Anime" : media.type === "anime" ? "Anime" : "Manga";
    const length = media.type === "anime"
        ? `${media.episodes ?? "?"} episode`
        : `${media.chapters ?? "?"} chapter`;
    const genres = (media.genres ?? [])
        .slice(0, 3)
        .map((genre) => `<span class="border border-pink-100 px-2 py-1 text-xs text-rose-700">${escapeHTML(genre.name)}</span>`)
        .join("");
    const synopsis = media.synopsis
        ? `${escapeHTML(media.synopsis.slice(0, 150))}${media.synopsis.length > 150 ? "..." : ""}`
        : "Belum ada sinopsis untuk judul ini.";
    const safeImageUrl = imageUrl ? getSafeImageUrl(imageUrl) : "";
    const image = safeImageUrl
        ? `<img src="${escapeHTML(safeImageUrl)}" alt="Sampul ${escapeHTML(title)}" class="aspect-3/4 w-full object-cover" loading="lazy">`
        : `<div class="flex aspect-3/4 items-center justify-center bg-pink-100 text-2xl font-bold text-pink-600">FlipPlay</div>`;

    return `
        <article class="overflow-hidden border border-rose-100 bg-white text-rose-950 transition hover:-translate-y-1 hover:shadow-xl">
            ${image}
            <div class="flex min-h-64 flex-col p-5">
                <p class="text-xs font-semibold uppercase tracking-widest text-pink-600">${mediaLabel}</p>
                <h3 class="mt-2 line-clamp-2 text-lg font-bold">${escapeHTML(title)}</h3>
                <p class="mt-2 text-sm text-rose-600">${media.score ?? "Belum ada skor"} · ${length}</p>
                <p class="mt-3 line-clamp-3 text-sm leading-relaxed text-rose-700">${synopsis}</p>
                <div class="mt-auto flex flex-wrap gap-2 pt-4">${genres}</div>
                <a href="${escapeHTML(getSafeUrl(media.url))}" target="_blank" rel="noopener noreferrer"
                    class="mt-5 inline-flex items-center text-sm font-semibold text-pink-700 hover:text-pink-900">
                    Lihat detail <span class="ml-2" aria-hidden="true">↗</span>
                </a>
            </div>
        </article>
    `;
}

function renderMediaButtons() {
    mediaButtons.innerHTML = MEDIA_FILTERS.map((filter) => {
        const selected = filter.id === activeMedia;
        const style = selected
            ? "border-pink-500 bg-pink-500 text-white"
            : "border-pink-300 bg-white text-pink-700 hover:bg-pink-100";

        return `<button type="button" data-media="${filter.id}" aria-pressed="${selected}"
            class="rounded-md border px-4 py-2 text-sm font-semibold transition ${style}">${filter.label}</button>`;
    }).join("");
}

function renderAuraButtons() {
    auraButtons.innerHTML = AURAS.map((aura) => {
        const selected = aura.id === activeAura;
        const style = selected
            ? "border-pink-500 bg-pink-500 text-white"
            : "border-pink-300 bg-white text-pink-700 hover:bg-pink-100";

        return `<button type="button" data-aura="${aura.id}" aria-pressed="${selected}"
            class="rounded-md border px-4 py-2 text-sm font-semibold transition ${style}">${aura.label}</button>`;
    }).join("");
}

function renderGrid() {
    const aura = AURAS.find((item) => item.id === activeAura);
    const normalizedKeyword = keyword.trim().toLocaleLowerCase();
    const filteredMedia = allMedia.filter((media) => {
        const isDrama = media.type === "anime" && hasGenre(media, ["Drama"]);
        const matchesMedia = activeMedia === "all"
            || activeMedia === media.type
            || (activeMedia === "drama" && isDrama);
        const searchableTitle = [media.title, media.title_english, media.title_japanese]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase();

        return matchesMedia && aura.matches(media) && searchableTitle.includes(normalizedKeyword);
    });

    resultInfo.textContent = allMedia.length
        ? `Menampilkan ${filteredMedia.length} dari ${allMedia.length} judul`
        : "";
    emptyElement.classList.toggle("hidden", allMedia.length === 0 || filteredMedia.length > 0);
    grid.innerHTML = filteredMedia.map(createCard).join("");
}

async function fetchSource(source) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({ query: ANILIST_QUERY, variables: { type: source.queryType } }),
    });

    if (!response.ok) {
        throw new Error(`AniList API merespons dengan status ${response.status}.`);
    }

    const result = await response.json();
    if (result.errors?.length) {
        throw new Error(result.errors.map((item) => item.message).join(" "));
    }

    const mediaList = result.data?.Page?.media;
    if (!Array.isArray(mediaList)) {
        throw new Error("Format data dari AniList API tidak sesuai.");
    }

    return mediaList.map((media) => ({
        ...media,
        type: source.type,
        title_english: media.title?.english || "",
        title_japanese: media.title?.native || "",
        title: media.title?.english || media.title?.romaji || media.title?.native || "Judul tidak tersedia",
        score: Number.isFinite(media.averageScore) ? (media.averageScore / 10).toFixed(1) : null,
        genres: (media.genres ?? []).map((name) => ({ name })),
        synopsis: media.description || "",
        url: media.siteUrl,
        images: { jpg: { large_image_url: media.coverImage?.large } },
    }));
}

async function loadMedia() {
    loadingElement.classList.remove("hidden");
    errorElement.classList.add("hidden");
    emptyElement.classList.add("hidden");
    grid.innerHTML = "";
    resultInfo.textContent = "";

    try {
        const results = await Promise.allSettled(MEDIA_SOURCES.map(fetchSource));
        const successfulSources = results.filter((result) => result.status === "fulfilled");
        const failedSources = results.filter((result) => result.status === "rejected");
        allMedia = successfulSources.flatMap((result) => result.value);

        if (allMedia.length === 0) {
            allMedia = FALLBACK_MEDIA;
            renderGrid();
            errorMessage.textContent = "AniList API tidak terjangkau. Data contoh lokal ditampilkan; data API akan menggantikannya saat koneksi pulih.";
            errorElement.classList.remove("hidden");
            return;
        }

        renderGrid();

        if (failedSources.length > 0) {
            errorMessage.textContent = "Sebagian katalog gagal dimuat. Data yang berhasil diambil tetap ditampilkan.";
            errorElement.classList.remove("hidden");
        }
    } catch (error) {
        errorMessage.textContent = error instanceof TypeError
            ? "Tidak dapat terhubung ke AniList API. Periksa koneksi internet lalu coba lagi."
            : error.message || "Terjadi kesalahan saat mengambil data. Coba lagi.";
        errorElement.classList.remove("hidden");
    } finally {
        loadingElement.classList.add("hidden");
    }
}

searchInput.addEventListener("input", (event) => {
    keyword = event.target.value;
    renderGrid();
});

mediaButtons.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-media]");
    if (!button) return;

    activeMedia = button.dataset.media;
    renderMediaButtons();
    renderGrid();
});

auraButtons.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-aura]");
    if (!button) return;

    activeAura = button.dataset.aura;
    renderAuraButtons();
    renderGrid();
});

retryButton.addEventListener("click", loadMedia);

renderMediaButtons();
renderAuraButtons();
loadMedia();
