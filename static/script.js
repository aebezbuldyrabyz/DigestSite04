let allContent = [];
let activeTag = null;

document.addEventListener("DOMContentLoaded", () => {
    loadContent();
    setupSearch();
    setupModal();
});

/* ---------- Загрузка данных с сервера ---------- */
async function loadContent() {
    try {
        const response = await fetch("/api/content");
        allContent = await response.json();
        renderTags();
        renderCards(allContent);
    } catch (error) {
        console.error("Ошибка загрузки:", error);
    }
}

/* ---------- Отрисовка тегов-фильтров ---------- */
function renderTags() {
    const container = document.getElementById("filter-tags");
    const allTags = new Set();

    allContent.forEach((card) => card.tags.forEach((tag) => allTags.add(tag)));

    // Кнопка "Все"
    const allBtn = createTagButton("все", true);
    allBtn.addEventListener("click", () => {
        activeTag = null;
        document.querySelectorAll(".tag-btn").forEach((btn) => btn.classList.remove("active"));
        allBtn.classList.add("active");
        applyFilters();
    });
    container.appendChild(allBtn);

    allTags.forEach((tag) => {
        const btn = createTagButton(tag, false);
        btn.addEventListener("click", () => {
            activeTag = tag;
            document.querySelectorAll(".tag-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            applyFilters();
        });
        container.appendChild(btn);
    });
}

function createTagButton(text, isActive) {
    const btn = document.createElement("button");
    btn.className = "tag-btn" + (isActive ? " active" : "");
    btn.textContent = text;
    return btn;
}

/* ---------- Отрисовка карточек ---------- */
function renderCards(cards) {
    const container = document.getElementById("cards-container");
    const noResults = document.getElementById("no-results");

    container.innerHTML = "";

    if (cards.length === 0) {
        noResults.style.display = "block";
        return;
    }

    noResults.style.display = "none";

    cards.forEach((card) => {
        const el = document.createElement("div");
        el.className = "card";
        el.innerHTML = `
            <div class="card-image-wrapper">
                <img class="card-image" src="${card.image}" alt="${card.title}">
            </div>
            <div class="card-body">
                <div class="card-title">${card.title}</div>
                <div class="card-description">${card.description}</div>
                <div class="card-tags">
                    ${card.tags.map((t) => `<span class="card-tag">${t}</span>`).join("")}
                </div>
                <a href="${card.url}" target="_blank" rel="noopener" class="card-button">
                    Открыть материал &#8594;
                </a>
            </div>
        `;

        // Клик по карточке открывает модальное окно
        el.addEventListener("click", (e) => {
            if (!e.target.closest(".card-button")) {
                openModal(card);
            }
        });

        container.appendChild(el);
    });
}

/* ---------- Поиск + фильтр ---------- */
function setupSearch() {
    const input = document.getElementById("search-input");
    input.addEventListener("input", applyFilters);
}

function applyFilters() {
    const query = document.getElementById("search-input").value.toLowerCase().trim();

    let filtered = allContent;

    if (activeTag) {
        filtered = filtered.filter((card) => card.tags.includes(activeTag));
    }

    if (query) {
        filtered = filtered.filter(
            (card) =>
                card.title.toLowerCase().includes(query) ||
                card.description.toLowerCase().includes(query) ||
                card.tags.some((t) => t.includes(query))
        );
    }

    renderCards(filtered);
}

/* ---------- Модальное окно ---------- */
function setupModal() {
    const modal = document.getElementById("modal");
    const closeBtn = document.getElementById("modal-close");

    closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal();
    });
}

function openModal(card) {
    document.getElementById("modal-image").src = card.image;
    document.getElementById("modal-image").alt = card.title;
    document.getElementById("modal-title").textContent = card.title;
    document.getElementById("modal-description").textContent = card.description;
    document.getElementById("modal-full-text").textContent = card.full_text;
    document.getElementById("modal-link").href = card.url;

    const tagsContainer = document.getElementById("modal-tags");
    tagsContainer.innerHTML = card.tags.map((t) => `<span class="card-tag">${t}</span>`).join("");

    document.getElementById("modal").classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    document.getElementById("modal").classList.remove("open");
    document.body.style.overflow = "";
}
