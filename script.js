// Galerias de visitas técnicas e tema para as páginas do portfólio.
(() => {
  const fotos = {
  "sebrae": [
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.16.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.161.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.18w.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-08 at 20.51.199.jpeg",
    "img/visitas/sebrae/WhatsApp Image 2026-12-14 at 16.02.00.jpeg",
    "img/visitas/sebrae/qqqqqqqq.jpeg",
    "img/visitas/sebrae/wwww.jpeg"
  ],
  "ciee": [
    "img/visitas/ciee/WhatsApp Image 2026-12-08 at 20.51.17.jpeg",
    "img/visitas/ciee/WhatsApp Image 2026-12-08 at 20.51.173.jpeg",
    "img/visitas/ciee/WhatsApp Image 2026-12-08 at 20.51.178.jpeg",
    "img/visitas/ciee/WhatsApp Image 2026-12-14 at 15.58.01.jpeg",
    "img/visitas/ciee/cccccccc.jpeg",
    "img/visitas/ciee/cczzz.jpeg",
    "img/visitas/ciee/dddddd.jpeg",
    "img/visitas/ciee/zxzxa.jpeg"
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
    photo.src = current.dataset.fullSrc || current.src;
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
      image.decoding = "async";
      const variant = window.PORTFOLIO_IMAGE_VARIANTS?.[src];
      if (variant) {
        const picture = document.createElement("picture");
        picture.className = "responsive-photo";
        const source = document.createElement("source");
        source.type = "image/webp";
        source.srcset = variant.srcset;
        source.sizes = "(max-width: 360px) 90vw, (max-width: 640px) 45vw, 300px";
        image.width = variant.width;
        image.height = variant.height;
        image.dataset.fullSrc = src;
        picture.append(source,image);
        bindPhoto(image);
        grid.append(picture);
      } else {
        bindPhoto(image);
        grid.append(image);
      }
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

/* Navegação compacta, sem dependências, com alternativa sem JavaScript. */
(() => {
  const trigger = document.querySelector(".mobile-menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!trigger || !nav) return;
  const small = window.matchMedia("(max-width: 940px)");
  const isOpen = () => trigger.getAttribute("aria-expanded") === "true";
  const setOpen = (open, restoreFocus = false) => {
    if (!small.matches) { nav.hidden = false; trigger.hidden = true; trigger.setAttribute("aria-expanded","false"); return; }
    trigger.hidden = false;
    nav.hidden = !open;
    trigger.setAttribute("aria-expanded",String(open));
    trigger.setAttribute("aria-label",open ? "Fechar menu" : "Abrir menu");
    if (!open) nav.querySelectorAll("details[open]").forEach(item => { item.open = false; });
    if (restoreFocus) trigger.focus({preventScroll:true});
  };
  trigger.addEventListener("click",() => setOpen(!isOpen()));
  nav.addEventListener("click",event => { if (small.matches && event.target.closest("a[href]")) setOpen(false); });
  document.addEventListener("click",event => { if (small.matches && isOpen() && !nav.contains(event.target) && !trigger.contains(event.target)) setOpen(false); });
  document.addEventListener("keydown",event => {
    if (event.key === "Escape" && small.matches && isOpen() && !document.querySelector("dialog[open]")) setOpen(false,true);
  });
  const sync = () => setOpen(false);
  if (small.addEventListener) small.addEventListener("change",sync); else small.addListener(sync);
  sync();
})();

/* Catálogo de projetos: diálogo nativo com links para as seções. */
(() => {
  const dialog = document.getElementById("projects-dialog");
  const trigger = document.querySelector("[data-open-projects]");
  if (!dialog || !trigger || typeof dialog.showModal !== "function") return;
  let previousOverflow = "";
  let pressedBackdrop = false;
  trigger.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dialog.open) return;
    previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    dialog.querySelector(".courses-dialog-body")?.scrollTo(0, 0);
  });
  const close = () => { if (dialog.open) dialog.close(); };
  dialog.querySelectorAll("[data-close-projects]").forEach(button => button.addEventListener("click", close));
  dialog.querySelectorAll(".project-dialog-card").forEach(link => link.addEventListener("click", event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) close();
  }));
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
