// Galerias de visitas técnicas e tema para as páginas do portfólio.
(() => {
  const fotos = {
  "sebrae": [
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.16.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.161.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.18w.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.199.jpeg"
  ],
  "ciee": [
    "img/visitas/ciee/WhatsApp Image 2026-12-08 at 20.51.17.jpeg",
    "img/visitas/ciee/WhatsApp Image 2026-12-08 at 20.51.173.jpeg",
    "img/visitas/ciee/WhatsApp Image 2026-12-08 at 20.51.178.jpeg"
  ],
  "fiap": [
    "img/visitas/fiap/WhatsApp Image 2026-12-08 at 20.50.52.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-08 at 20.50.531.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-08 at 20.50.552.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-10 at 16.55.23.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-10 at 16.55.231.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-11 at 14.04.01.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-11 at 14.04.37.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-11 at 14.04.38.jpeg",
    "img/visitas/fiap/WhatsApp Image 2026-12-11 at 14.04.39.jpeg",
    "img/visitas/fiap/a.jpeg",
    "img/visitas/fiap/addddd.jpeg",
    "img/visitas/fiap/d.jpeg",
    "img/visitas/fiap/f.jpeg",
    "img/visitas/fiap/fs.jpeg",
    "img/visitas/fiap/g.jpeg",
    "img/visitas/fiap/ggggggg.jpeg",
    "img/visitas/fiap/llllll.jpeg",
    "img/visitas/fiap/s.jpeg",
    "img/visitas/fiap/z.jpeg"
  ]
};
  const modal = document.querySelector("#gallery-modal");
  const box = document.querySelector(".photo-lightbox");
  let lastPhotoTrigger = null;
  let lastGalleryTrigger = null;
  let activePhotos = [];
  let activeIndex = 0;
  let touchStart = null;
  const previous = box?.querySelector("[data-photo-prev]");
  const next = box?.querySelector("[data-photo-next]");
  const counter = box?.querySelector("[data-photo-counter]");
  const photo = box?.querySelector("img");
  const isPhotoOpen = () => Boolean(box?.classList.contains("is-open"));
  const isGalleryOpen = () => Boolean(modal?.classList.contains("is-open"));

  const renderPhoto = () => {
    if (!photo || !activePhotos.length) return;
    const current = activePhotos[activeIndex];
    photo.src = current.currentSrc || current.src;
    photo.alt = current.alt || "Foto ampliada";
    if (counter) counter.textContent = (activeIndex + 1) + " / " + activePhotos.length;
    if (previous) previous.hidden = activePhotos.length < 2;
    if (next) next.hidden = activePhotos.length < 2;
  };

  const movePhoto = (step) => {
    if (!isPhotoOpen() || activePhotos.length < 2) return;
    activeIndex = (activeIndex + step + activePhotos.length) % activePhotos.length;
    renderPhoto();
  };

  const showPhoto = (trigger) => {
    if (!box || !trigger) return;
    const grid = trigger.closest(".course-photo-grid, .gallery-grid");
    activePhotos = grid ? [...grid.querySelectorAll("img[src]")] : [trigger];
    activeIndex = activePhotos.indexOf(trigger);
    if (activeIndex < 0) return;
    lastPhotoTrigger = trigger;
    touchStart = null;
    renderPhoto();
    box.classList.add("is-open");
    box.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    box.querySelector("[data-photo-close]")?.focus();
  };

  const bindPhoto = (image) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-haspopup", "dialog");
    image.addEventListener("click", () => showPhoto(image));
    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showPhoto(image);
      }
    });
  };

  document.querySelectorAll("[data-gallery]").forEach(card => card.addEventListener("click", () => {
    const grid = modal?.querySelector("#gallery-grid");
    if (!grid) return;
    lastGalleryTrigger = card;
    modal.querySelector("#gallery-title").textContent = card.dataset.title || "Visita";
    grid.replaceChildren();
    (fotos[card.dataset.gallery] || []).forEach((src, i) => {
      const image = document.createElement("img");
      image.src = src;
      image.alt = "Registro " + (i + 1) + " da visita ao " + card.dataset.title;
      image.loading = "lazy";
      bindPhoto(image);
      grid.append(image);
    });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modal.querySelector(".gallery-close")?.focus();
  }));

  const closePhoto = () => {
    if (!isPhotoOpen()) return;
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden", "true");
    photo?.removeAttribute("src");
    activePhotos = [];
    touchStart = null;
    document.body.style.overflow = isGalleryOpen() ? "hidden" : "";
    lastPhotoTrigger?.focus();
  };
  const close = () => {
    if (!isGalleryOpen()) return;
    if (isPhotoOpen()) closePhoto();
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastGalleryTrigger?.focus();
  };

  modal?.querySelectorAll("[data-close-gallery]").forEach(el => el.addEventListener("click", close));
  previous?.addEventListener("click", () => movePhoto(-1));
  next?.addEventListener("click", () => movePhoto(1));
  box?.addEventListener("click", event => {
    if (event.target === box || event.target.closest("[data-photo-close]")) closePhoto();
  });
  photo?.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) { touchStart = null; return; }
    touchStart = {x: event.touches[0].clientX, y: event.touches[0].clientY};
  }, {passive:true});
  photo?.addEventListener("touchend", event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) movePhoto(dx < 0 ? 1 : -1);
  }, {passive:true});
  photo?.addEventListener("touchcancel", () => { touchStart = null; }, {passive:true});
  document.querySelectorAll(".course-photo-grid img").forEach(bindPhoto);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (isPhotoOpen()) closePhoto(); else close();
    }
    if (isPhotoOpen() && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      movePhoto(event.key === "ArrowLeft" ? -1 : 1);
    }
    if (event.key === "Tab") {
      const activeDialog = isPhotoOpen() ? box : isGalleryOpen() ? modal : null;
      if (!activeDialog) return;
      const items = [...activeDialog.querySelectorAll('button, [tabindex="0"]')]
        .filter(el => !el.hidden && !el.disabled && el.getClientRects().length);
      if (!items.length) return;
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && (document.activeElement === first || !activeDialog.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !activeDialog.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    }
  });
  const button = document.querySelector(".site-theme-toggle");
  const setTheme = (theme) => {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.body.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("fp-portfolio-theme", dark ? "dark" : "light"); } catch {}
    button?.setAttribute("aria-label", dark ? "Ativar tema claro" : "Ativar tema escuro");
    button?.setAttribute("title", dark ? "Ativar tema claro" : "Ativar tema escuro");
    const symbol = button?.querySelector("[data-theme-symbol]");
    if (symbol) symbol.innerHTML = dark ? '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 13.3A9 9 0 0 1 10.7 3.2 9 9 0 1 0 20.8 13.3Z"/></svg>' : '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>';
  };
  setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  button?.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  const menus = [...document.querySelectorAll(".site-nav .course-menu")];
  menus.forEach(menu => {
    menu.querySelector("summary")?.addEventListener("click", () => {
      if (!menu.open) menus.forEach(other => { if (other !== menu) other.open = false; });
    });
    menu.addEventListener("click", event => {
      if (event.target.closest(".menu-panel a")) menu.open = false;
    });
  });
  document.addEventListener("click", event => {
    menus.forEach(menu => { if (!menu.contains(event.target)) menu.open = false; });
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    menus.forEach(menu => {
      if (menu.open) { menu.open = false; menu.querySelector("summary")?.focus(); }
    });
  });
  const openVisitFromHash = () => {
    const key = location.hash.slice(1);
    if (!["ciee", "fiap", "sebrae"].includes(key)) return;
    const card = document.getElementById(key);
    if (card?.matches("[data-gallery]")) card.click();
  };
  window.addEventListener("hashchange", openVisitFromHash);
  document.querySelectorAll('.visits-menu a[href*="#"]').forEach(link => {
    link.addEventListener("click", () => {
      const target = new URL(link.href, location.href);
      if (target.pathname === location.pathname && target.hash === location.hash) openVisitFromHash();
    });
  });
  openVisitFromHash();
})();

/* Apresentação dos cursos: diálogo nativo, sem dependências externas. */
(() => {
  const dialog = document.getElementById("courses-dialog");
  const trigger = document.querySelector("[data-open-courses]");
  if (!dialog || !trigger) return;
  let previousOverflow = "";
  let pressedBackdrop = false;
  const open = () => {
    if (dialog.open) return;
    previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    dialog.querySelector(".courses-dialog-body")?.scrollTo(0, 0);
  };
  const close = () => { if (dialog.open) dialog.close(); };
  trigger.addEventListener("click", open);
  dialog.querySelectorAll("[data-close-courses]").forEach(button => button.addEventListener("click", close));
  dialog.addEventListener("pointerdown", event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener("click", event => {
    if (pressedBackdrop && event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
    }
    pressedBackdrop = false;
  });
  dialog.addEventListener("close", () => {
    document.body.style.overflow = previousOverflow;
    trigger.focus({preventScroll:true});
  });
})();

/* Homenagem da Maratona Tech: abertura automática uma vez por sessão. */
(() => {
  const dialog = document.getElementById("award-dialog");
  const trigger = document.querySelector("[data-open-award]");
  if (!dialog || !trigger || typeof dialog.showModal !== "function") return;
  const key = "fp-maratona-recognition-2026-seen";
  let previousOverflow = "";
  let previousFocus = null;
  let pressedBackdrop = false;
  const open = () => {
    if (dialog.open || document.querySelector("dialog[open]")) return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    dialog.querySelector(".award-body")?.scrollTo(0,0);
    try { sessionStorage.setItem(key,"1"); } catch {}
  };
  const close = () => { if (dialog.open) dialog.close(); };
  trigger.addEventListener("click", open);
  dialog.querySelectorAll("[data-close-award]").forEach(b => b.addEventListener("click", close));
  dialog.addEventListener("pointerdown", e => { pressedBackdrop = e.target === dialog; });
  dialog.addEventListener("click", e => {
    if (pressedBackdrop && e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
    pressedBackdrop = false;
  });
  dialog.addEventListener("close", () => {
    document.body.style.overflow = previousOverflow;
    if (previousFocus && previousFocus !== document.body) previousFocus.focus({preventScroll:true});
    else document.querySelector(".school-brand")?.focus({preventScroll:true});
  });
  let seen = false;
  try { seen = sessionStorage.getItem(key) === "1"; } catch {}
  if (!seen && !location.hash) open();
})();
