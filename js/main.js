/* =============================================================
   main.js — общая логика сайта (тема, меню, портфолио, форма)
   ============================================================= */

(function () {
  "use strict";

  /* -----------------------------------------------------------
     1. Переключение темы (тёмная / светлая)
     Состояние сохраняется в localStorage, начальная установка
     темы происходит ещё до отрисовки в <head>, чтобы не было
     "вспышки" неправильной темы.
     ----------------------------------------------------------- */
  function initThemeToggle() {
    const toggleButtons = document.querySelectorAll("[data-theme-toggle]");
    if (!toggleButtons.length) return;

    toggleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const current =
          document.documentElement.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem("theme", next);
        } catch (e) {
          /* localStorage может быть недоступен */
        }
      });
    });
  }

  /* -----------------------------------------------------------
     2. Мобильное меню (гамбургер)
     ----------------------------------------------------------- */
  function initBurgerMenu() {
    const burger = document.querySelector("[data-burger]");
    const nav = document.querySelector("[data-nav]");
    if (!burger || !nav) return;

    burger.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
    });

    // Закрываем меню при клике на ссылку
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* -----------------------------------------------------------
     3. Динамический год в футере
     ----------------------------------------------------------- */
  function initDynamicYear() {
    const el = document.querySelector("[data-year]");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* -----------------------------------------------------------
     4. SVG иконки (используем inline SVG, чтобы не было сетевых
     зависимостей). Возвращает строку с HTML.
     ----------------------------------------------------------- */
  const ICONS = {
    play:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3h7v7"/><path d="M10 14L21 3"/><path d="M21 14v7h-7"/><path d="M3 10v11h11"/></svg>',
    image:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  };

  /* -----------------------------------------------------------
     5. Загрузка и рендер портфолио
     ----------------------------------------------------------- */
  const CATEGORY_LABELS = {
    all: "Все",
    video: "Видео",
    audio: "Аудио",
    screenshot: "Скриншоты",
    app: "Приложения и игры",
  };

  function escapeHtml(str) {
    if (str === undefined || str === null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Элемент-плейсхолдер для thumbnail (если файла нет)
  function buildThumb(src, alt, fallbackLabel) {
    const safeAlt = escapeHtml(alt || "");
    if (!src) {
      return `<div class="card__thumb-fallback">${escapeHtml(
        fallbackLabel || "Превью"
      )}</div>`;
    }
    // onerror — заменим на fallback при отсутствии изображения
    return `<img class="card__thumb" src="${escapeHtml(
      src
    )}" alt="${safeAlt}" loading="lazy"
            onerror="this.outerHTML='<div class=&quot;card__thumb-fallback&quot;>${escapeHtml(
              fallbackLabel || "Превью"
            )}</div>'">`;
  }

  function buildTags(tags) {
    if (!tags || !tags.length) return "";
    const items = tags
      .map((t) => `<span class="card__tag">${escapeHtml(t)}</span>`)
      .join("");
    return `<div class="card__tags">${items}</div>`;
  }

  // Создание карточки в зависимости от категории
  function buildCard(item) {
    const title = escapeHtml(item.title || "");
    const desc = escapeHtml(item.description || "");
    const tags = buildTags(item.tags);
    const cat = item.category;

    let mediaHtml = "";
    let footerHtml = "";

    if (cat === "video") {
      mediaHtml = `
        <div class="card__media" data-video-wrap>
          ${buildThumb(item.thumbnail, item.title, "Видео")}
          <button class="card__play-overlay" type="button"
                  data-video-play
                  data-video-src="${escapeHtml(item.mediaUrl || "")}"
                  aria-label="Воспроизвести видео">
            <span class="card__play-icon">${ICONS.play}</span>
          </button>
        </div>`;
    } else if (cat === "audio") {
      mediaHtml = `
        <div class="card__media">
          ${buildThumb(item.thumbnail, item.title, "Аудио")}
        </div>`;
      footerHtml = `
        <div class="audio-player" data-audio-player>
          <audio preload="metadata" src="${escapeHtml(item.mediaUrl || "")}"></audio>
          <button class="audio-player__btn" type="button" data-audio-toggle
                  aria-label="Воспроизвести/пауза">
            <span class="icon-play">${ICONS.play}</span>
            <span class="icon-pause">${ICONS.pause}</span>
          </button>
          <div class="audio-player__info">
            <div class="audio-player__progress" data-audio-progress>
              <div class="audio-player__progress-fill" data-audio-fill></div>
            </div>
            <div class="audio-player__time">
              <span data-audio-current>0:00</span>
              <span data-audio-duration>0:00</span>
            </div>
          </div>
        </div>`;
    } else if (cat === "screenshot") {
      const fullUrl = item.mediaUrl || item.thumbnail || "";
      mediaHtml = `
        <button class="card__media" type="button" data-lightbox
                data-image-src="${escapeHtml(fullUrl)}"
                data-image-alt="${escapeHtml(item.title || "")}"
                aria-label="Открыть изображение">
          ${buildThumb(item.thumbnail || fullUrl, item.title, "Скриншот")}
        </button>`;
    } else if (cat === "app") {
      mediaHtml = `
        <div class="card__media">
          ${buildThumb(item.thumbnail, item.title, "Приложение")}
        </div>`;
      if (item.appUrl) {
        footerHtml = `
          <div class="card__footer">
            <a class="card__app-link" href="${escapeHtml(
              item.appUrl
            )}" target="_blank" rel="noopener noreferrer">
              Открыть проект ${ICONS.external}
            </a>
          </div>`;
      }
    } else {
      mediaHtml = `<div class="card__media">${buildThumb(
        item.thumbnail,
        item.title,
        "Превью"
      )}</div>`;
    }

    return `
      <article class="card" data-category="${escapeHtml(cat)}">
        ${mediaHtml}
        <div class="card__body">
          <h3 class="card__title">${title}</h3>
          ${desc ? `<p class="card__desc">${desc}</p>` : ""}
          ${tags}
          ${footerHtml}
        </div>
      </article>`;
  }

  function renderPortfolio(items) {
    const grid = document.querySelector("[data-portfolio-grid]");
    if (!grid) return;

    if (!items.length) {
      grid.innerHTML = `<p class="portfolio-empty">Пока нет проектов в этой категории.</p>`;
      return;
    }

    grid.innerHTML = items.map(buildCard).join("");

    // После рендера инициализируем интерактивные элементы
    initAudioPlayers(grid);
    initVideoPlayers(grid);
    initLightbox(grid);
  }

  function initFilters(allItems) {
    const buttons = document.querySelectorAll("[data-filter]");
    if (!buttons.length) {
      renderPortfolio(allItems);
      return;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-filter");
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        const filtered =
          cat === "all" ? allItems : allItems.filter((i) => i.category === cat);
        renderPortfolio(filtered);
      });
    });

    // Изначально — все
    renderPortfolio(allItems);
  }

  function initPortfolio() {
    const grid = document.querySelector("[data-portfolio-grid]");
    if (!grid) return;

    fetch("data/portfolio.json", { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error("Ошибка загрузки данных");
        return res.json();
      })
      .then((items) => {
        if (!Array.isArray(items)) throw new Error("Неверный формат данных");
        initFilters(items);
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error("Не удалось загрузить portfolio.json:", err);
        grid.innerHTML = `<p class="portfolio-empty">Не удалось загрузить данные портфолио.</p>`;
      });
  }

  /* -----------------------------------------------------------
     6. Кастомный аудиоплеер
     ----------------------------------------------------------- */
  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? "0" + s : s}`;
  }

  function initAudioPlayers(root) {
    const players = root.querySelectorAll("[data-audio-player]");
    players.forEach((player) => {
      const audio = player.querySelector("audio");
      const toggle = player.querySelector("[data-audio-toggle]");
      const progressBar = player.querySelector("[data-audio-progress]");
      const fill = player.querySelector("[data-audio-fill]");
      const current = player.querySelector("[data-audio-current]");
      const duration = player.querySelector("[data-audio-duration]");

      if (!audio || !toggle) return;

      toggle.addEventListener("click", () => {
        // Останавливаем все остальные плееры
        document.querySelectorAll("[data-audio-player] audio").forEach((a) => {
          if (a !== audio && !a.paused) {
            a.pause();
            const p = a.closest("[data-audio-player]");
            if (p) p.classList.remove("is-playing");
          }
        });

        if (audio.paused) {
          audio.play().catch(() => {
            /* возможна ошибка: файл отсутствует */
          });
        } else {
          audio.pause();
        }
      });

      audio.addEventListener("play", () => player.classList.add("is-playing"));
      audio.addEventListener("pause", () =>
        player.classList.remove("is-playing")
      );
      audio.addEventListener("ended", () =>
        player.classList.remove("is-playing")
      );

      audio.addEventListener("loadedmetadata", () => {
        if (duration) duration.textContent = formatTime(audio.duration);
      });

      audio.addEventListener("timeupdate", () => {
        if (audio.duration) {
          const pct = (audio.currentTime / audio.duration) * 100;
          if (fill) fill.style.width = pct + "%";
        }
        if (current) current.textContent = formatTime(audio.currentTime);
      });

      // Перемотка по клику на полосу
      if (progressBar) {
        progressBar.addEventListener("click", (e) => {
          if (!audio.duration) return;
          const rect = progressBar.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          audio.currentTime = Math.max(
            0,
            Math.min(audio.duration, ratio * audio.duration)
          );
        });
      }
    });
  }

  /* -----------------------------------------------------------
     7. Видеоплеер: запуск по клику на превью.
     Заменяем оверлей на <video controls autoplay>.
     ----------------------------------------------------------- */
  function initVideoPlayers(root) {
    const buttons = root.querySelectorAll("[data-video-play]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrap = btn.closest("[data-video-wrap]");
        const src = btn.getAttribute("data-video-src");
        if (!wrap || !src) return;

        wrap.innerHTML = `
          <video class="card__video" src="${escapeHtml(
            src
          )}" controls autoplay playsinline preload="metadata">
            Ваш браузер не поддерживает воспроизведение видео.
          </video>`;
      });
    });
  }

  /* -----------------------------------------------------------
     8. Lightbox для скриншотов
     ----------------------------------------------------------- */
  function initLightbox(root) {
    const triggers = root.querySelectorAll("[data-lightbox]");
    if (!triggers.length) return;

    let modal = document.querySelector("[data-modal]");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal";
      modal.setAttribute("data-modal", "");
      modal.innerHTML = `
        <div class="modal__content">
          <button class="modal__close" type="button" data-modal-close
                  aria-label="Закрыть">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <img class="modal__image" src="" alt="">
        </div>`;
      document.body.appendChild(modal);
    }

    const modalImg = modal.querySelector(".modal__image");
    const closeBtn = modal.querySelector("[data-modal-close]");
    const content = modal.querySelector(".modal__content");

    function openModal(src, alt) {
      modalImg.src = src;
      modalImg.alt = alt || "";
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modalImg.src = "";
      document.body.style.overflow = "";
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const src = trigger.getAttribute("data-image-src");
        const alt = trigger.getAttribute("data-image-alt");
        if (src) openModal(src, alt);
      });
    });

    // Закрытие по клику вне content
    if (!modal.dataset.bound) {
      modal.addEventListener("click", (e) => {
        if (!content.contains(e.target)) closeModal();
      });
      closeBtn.addEventListener("click", closeModal);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) {
          closeModal();
        }
      });
      modal.dataset.bound = "1";
    }
  }

  /* -----------------------------------------------------------
     9. Форма обратной связи: валидация и заглушка отправки
     ----------------------------------------------------------- */
  function initContactForm() {
    const form = document.querySelector("[data-contact-form]");
    if (!form) return;

    const successBox = form.querySelector("[data-form-success]");

    function setError(field, message) {
      const wrapper = field.closest(".form__field");
      if (!wrapper) return;
      const errorEl = wrapper.querySelector(".form__error");
      wrapper.classList.add("has-error");
      if (errorEl) errorEl.textContent = message;
    }

    function clearError(field) {
      const wrapper = field.closest(".form__field");
      if (wrapper) wrapper.classList.remove("has-error");
    }

    function validateEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    // Сбрасываем ошибку при вводе
    form.querySelectorAll(".form__input, .form__select, .form__textarea").forEach(
      (el) => {
        el.addEventListener("input", () => clearError(el));
        el.addEventListener("change", () => clearError(el));
      }
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const name = form.querySelector('[name="name"]');
      const email = form.querySelector('[name="email"]');
      const messenger = form.querySelector('[name="messenger"]');
      const projectType = form.querySelector('[name="projectType"]');
      const description = form.querySelector('[name="description"]');

      if (!name.value.trim()) {
        setError(name, "Пожалуйста, введите имя");
        valid = false;
      }
      if (!email.value.trim()) {
        setError(email, "Пожалуйста, введите email");
        valid = false;
      } else if (!validateEmail(email.value.trim())) {
        setError(email, "Введите корректный email");
        valid = false;
      }
      if (!messenger.value.trim()) {
        setError(messenger, "Укажите контакт для связи");
        valid = false;
      }
      if (!projectType.value) {
        setError(projectType, "Выберите тип проекта");
        valid = false;
      }
      if (!description.value.trim() || description.value.trim().length < 10) {
        setError(description, "Опишите задачу подробнее (мин. 10 символов)");
        valid = false;
      }

      if (!valid) return;

      // Заглушка отправки
      if (successBox) {
        successBox.classList.add("is-visible");
        successBox.textContent =
          "Спасибо! Сообщение отправлено. Я свяжусь с вами в ближайшее время.";
      }
      form.reset();

      // Скрываем сообщение через 6 секунд
      setTimeout(() => {
        if (successBox) successBox.classList.remove("is-visible");
      }, 6000);
    });
  }

  /* -----------------------------------------------------------
     10. Подсветка активной ссылки в навигации
     ----------------------------------------------------------- */
  function initActiveNav() {
    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav__link").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (
        href === path ||
        (path === "" && href === "index.html") ||
        (path === "/" && href === "index.html")
      ) {
        link.classList.add("is-active");
      }
    });
  }

  /* -----------------------------------------------------------
     Инициализация после загрузки DOM
     ----------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initBurgerMenu();
    initDynamicYear();
    initActiveNav();
    initPortfolio();
    initContactForm();
  });
})();
