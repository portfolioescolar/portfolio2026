const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

document.querySelectorAll(".reveal").forEach((element) => {
  observer.observe(element);
});

const courseKey = document.body.dataset.courseKey;
const mediaStorageKey = courseKey ? `fp-media-${courseKey}` : "";
const carouselStates = {};
const localAdminPassword = "fp2026";
const isAdminSession = () => sessionStorage.getItem("fp-admin-auth") === "true";
const supabaseConfig = () => window.FP_SUPABASE_CONFIG || {};
const hasSupabaseConfig = () => Boolean(supabaseConfig().url && supabaseConfig().anonKey);
let supabaseModulePromise = null;
const cloudMediaCache = {};

const initSupabase = async () => {
  if (!hasSupabaseConfig()) return null;

  if (!supabaseModulePromise) {
    supabaseModulePromise = import("./supabase-integration.js").catch((error) => {
      console.warn("Nao foi possivel conectar ao Supabase.", error);
      supabaseModulePromise = null;
      return null;
    });
  }

  return supabaseModulePromise;
};

const getSupabaseSession = async () => {
  const api = await initSupabase();
  if (!api?.supabase) return null;

  const { data } = await api.supabase.auth.getSession();
  return data?.session || null;
};

const getCarouselDescriptor = (carouselId) => `carousel:${courseKey || "geral"}:${carouselId}`;

const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const readMediaData = () => {
  if (!mediaStorageKey) return {};

  try {
    return JSON.parse(localStorage.getItem(mediaStorageKey)) || {};
  } catch {
    return {};
  }
};

const writeMediaData = (data) => {
  if (!mediaStorageKey) return;
  localStorage.setItem(mediaStorageKey, JSON.stringify(data));
};

const readStoredPortfolio = (key) => {
  try {
    return JSON.parse(localStorage.getItem(`fp-portfolio-${key}`)) || {};
  } catch {
    return {};
  }
};

const getInitials = (name) => name
  .trim()
  .split(/\s+/)
  .slice(0, 2)
  .map((part) => part[0] || "")
  .join("")
  .toUpperCase();

const openClassFromHash = () => {
  const targetId = window.location.hash.replace("#", "");
  if (!targetId) return;

  const button = document.querySelector(`.class-btn[data-target="${targetId}"]`);
  if (button) button.click();

  document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.addEventListener("hashchange", openClassFromHash);
window.setTimeout(openClassFromHash, 120);

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  if (!file || !file.size) {
    resolve("");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
  reader.readAsDataURL(file);
});

const setupHiddenAdminAccess = () => {
  const trigger = document.createElement("button");
  trigger.className = "admin-secret-trigger";
  trigger.type = "button";
  trigger.setAttribute("aria-label", "Acesso administrador");
  trigger.title = "Acesso administrador";

  const modal = document.createElement("div");
  modal.className = "admin-login-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <form class="admin-login-box">
      <div>
        <span>Acesso restrito</span>
        <h2>Login ADM</h2>
        <p>Digite a senha para liberar fotos, vídeos e registros.</p>
      </div>
      <label>
        Senha
        <input type="password" name="password" placeholder="Senha ADM" required>
      </label>
      <div class="supabase-login-fields">
        <span>Salvar para todos os computadores</span>
        <label>
          E-mail Supabase
          <input type="email" name="supabaseEmail" placeholder="admin@email.com">
        </label>
        <label>
          Senha Supabase
          <input type="password" name="supabasePassword" placeholder="Senha do usuario admin">
        </label>
      </div>
      <div class="admin-login-actions">
        <button class="tool-btn" type="submit">Entrar</button>
        <button class="tool-btn ghost" type="button" data-admin-close>Fechar</button>
      </div>
      <p class="admin-message" data-admin-message></p>
    </form>
  `;

  document.body.append(trigger, modal);

  const form = modal.querySelector("form");
  const message = modal.querySelector("[data-admin-message]");

  const close = () => {
    modal.hidden = true;
    form.reset();
  };

  trigger.addEventListener("click", () => {
    modal.hidden = false;
    modal.querySelector("input")?.focus();
  });

  document.querySelectorAll("[data-admin-dblclick]").forEach((element) => {
    element.title = "Clique duas vezes para acesso ADM";
    element.addEventListener("dblclick", () => {
      modal.hidden = false;
      modal.querySelector("input")?.focus();
    });
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-admin-close]")) close();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const password = String(formData.get("password") || "").trim();
    const supabaseEmail = String(formData.get("supabaseEmail") || "").trim();
    const supabasePassword = String(formData.get("supabasePassword") || "").trim();

    if (password !== localAdminPassword) {
      message.textContent = "Senha incorreta.";
      message.className = "admin-message error";
      return;
    }

    if ((supabaseEmail || supabasePassword) && (!supabaseEmail || !supabasePassword)) {
      message.textContent = "Preencha e-mail e senha do Supabase.";
      message.className = "admin-message error";
      return;
    }

    if (hasSupabaseConfig() && supabaseEmail && supabasePassword) {
      try {
        const api = await initSupabase();
        await api.loginAdministrador(supabaseEmail, supabasePassword);
      } catch (error) {
        message.textContent = "Senha ADM certa, mas o login do Supabase falhou.";
        message.className = "admin-message error";
        console.warn(error);
        return;
      }
    }

    sessionStorage.setItem("fp-admin-auth", "true");
    message.textContent = hasSupabaseConfig()
      ? "Acesso liberado. Supabase pronto se o login foi preenchido."
      : "Acesso liberado. Configure o Supabase para salvar na nuvem.";
    message.className = "admin-message success";
    renderAdminState();
    window.setTimeout(close, 450);
  });
};

const setupCardBorderFill = () => {
  const cardSelector = [
    ".stat-card",
    ".course-card",
    ".portfolio-card",
    ".portfolio-class-card",
    ".admin-card",
    ".dashboard-class-card",
    ".room-card",
    ".student-card",
  ].join(",");

  const buttonSelector = [
    ".course-arrow",
    ".student-action",
    ".tool-btn",
    ".submit-btn",
  ].join(",");

  document.querySelectorAll(cardSelector).forEach((card) => {
    if (card.dataset.cardBorderReady === "true") return;

    const targetButton = card.querySelector(buttonSelector);
    if (!targetButton) return;
    card.dataset.cardBorderReady = "true";

    const resetBorder = () => {
      card.classList.remove("card-button-near");
      card.style.setProperty("--card-border-opacity", "0");
      card.style.setProperty("--card-border-fill", "0deg");
    };

    card.addEventListener("pointermove", (event) => {
      const rect = targetButton.getBoundingClientRect();
      const closestX = Math.max(rect.left, Math.min(event.clientX, rect.right));
      const closestY = Math.max(rect.top, Math.min(event.clientY, rect.bottom));
      const distance = Math.hypot(event.clientX - closestX, event.clientY - closestY);
      const intensity = Math.max(0, Math.min(1, 1 - distance / 220));

      card.classList.toggle("card-button-near", intensity > 0.34);
      card.style.setProperty("--card-border-opacity", String(0.22 + (intensity * 0.78)));
      card.style.setProperty("--card-border-fill", `${(90 + (270 * intensity)).toFixed(1)}deg`);
    });

    card.addEventListener("pointerleave", resetBorder);
    resetBorder();
  });
};

window.setupCardBorderFill = setupCardBorderFill;
setupCardBorderFill();

const updateCarousel = (carouselId) => {
  const carousel = document.getElementById(`carousel-${carouselId}`);
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-track");
  const slides = [...carousel.querySelectorAll(".carousel-slide")];
  if (!track || !slides.length) return;

  const currentIndex = carouselStates[carouselId] || 0;
  slides.forEach((slide, index) => {
    slide.classList.toggle("active", index === currentIndex);
  });
  track.style.transform = `translateX(-${currentIndex * 100}%)`;
};

const listCloudCarouselMedia = async (carouselId) => {
  const api = await initSupabase();
  if (!api) return null;

  try {
    const descriptor = getCarouselDescriptor(carouselId);
    const projects = await api.listarProjetos();

    return (projects || [])
      .filter((project) => project.descricao === descriptor)
      .sort((a, b) => new Date(a.data_criacao) - new Date(b.data_criacao))
      .flatMap((project) => (project.midias || []).map((media) => ({
        id: media.id,
        projectId: project.id,
        title: project.titulo,
        type: media.tipo === "video" ? "video" : "image",
        media: media.arquivo_url,
        source: "supabase",
      })));
  } catch (error) {
    console.warn("Nao foi possivel carregar registros do Supabase.", error);
    return null;
  }
};

const refreshCloudCarouselMedia = async (carouselId) => {
  const items = await listCloudCarouselMedia(carouselId);
  if (items) cloudMediaCache[carouselId] = items;
  return items;
};

const getCarouselMediaItems = (carouselId) => {
  if (Object.hasOwn(cloudMediaCache, carouselId)) return cloudMediaCache[carouselId];

  const data = readMediaData();
  return data[carouselId] || [];
};

const renderCarouselMedia = async (carouselId, { refreshCloud = true } = {}) => {
  const carousel = document.getElementById(`carousel-${carouselId}`);
  const track = carousel?.querySelector(".carousel-track");
  if (!track) return;

  track.querySelectorAll("[data-user-slide]").forEach((slide) => slide.remove());

  if (refreshCloud && hasSupabaseConfig() && courseKey) {
    await refreshCloudCarouselMedia(carouselId);
  }

  const items = getCarouselMediaItems(carouselId);

  items.forEach((item) => {
    const mediaMarkup = item.type === "video"
      ? `<video src="${escapeHtml(item.media)}" controls preload="metadata"></video>`
      : `<img src="${escapeHtml(item.media || item.image)}" alt="${escapeHtml(item.title || "Imagem do carrossel")}">`;

    const slide = document.createElement("div");
    slide.className = "carousel-slide";
    slide.dataset.userSlide = "true";
    slide.innerHTML = `
      <div class="user-media-frame">
        ${mediaMarkup}
        <button class="carousel-remove-btn" type="button" data-remove-media="${escapeHtml(item.id)}" data-carousel-id="${escapeHtml(carouselId)}" aria-label="Remover registro">×</button>
      </div>
      ${item.title ? `<div class="user-slide-title">${escapeHtml(item.title)}</div>` : ""}
    `;
    const removeButton = slide.querySelector("[data-remove-media]");
    removeButton.dataset.mediaSource = item.source || "local";
    removeButton.dataset.removeProject = item.projectId || "";
    track.appendChild(slide);
  });
};

const renderAllCarouselMedia = async () => {
  const carousels = [...document.querySelectorAll(".carousel")];
  await Promise.all(carousels.map((carousel) => renderCarouselMedia(carousel.id.replace("carousel-", ""))));
};

const buildAdminMediaTools = (carouselId) => `
  <div class="admin-media-tools" data-admin-media-tools hidden>
    <div class="admin-media-head">
      <strong>Adicionar registro</strong>
      <span>Fotos, vídeos e legendas do carrossel</span>
    </div>
    <form class="admin-media-form" data-carousel-media-form="${escapeHtml(carouselId)}">
      <label>
        Título
        <input type="text" name="title" placeholder="Ex: Culminância 2026">
      </label>
      <label>
        Link da mídia
        <input type="url" name="mediaUrl" placeholder="https://...">
      </label>
      <label>
        Arquivo
        <input type="file" name="mediaFile" accept="image/*,video/mp4,video/webm">
      </label>
      <button class="submit-btn" type="submit">Adicionar</button>
    </form>
    <p class="admin-media-note">Vídeos grandes funcionam melhor usando link.</p>
  </div>
`;

const setupAdminMediaTools = () => {
  if (!courseKey) return;

  document.querySelectorAll(".carousel").forEach((carousel) => {
    const carouselId = carousel.id.replace("carousel-", "");
    const container = carousel.closest(".carousel-container");
    if (!container || container.querySelector(`[data-carousel-media-form="${carouselId}"]`)) return;
    container.insertAdjacentHTML("beforeend", buildAdminMediaTools(carouselId));
  });
};

const renderAdminState = () => {
  document.body.classList.toggle("admin-unlocked", isAdminSession());
  document.querySelectorAll("[data-admin-media-tools]").forEach((tool) => {
    tool.hidden = !isAdminSession();
  });
};

const saveCloudMedia = async ({ carouselId, title, mediaUrl, file, type }) => {
  const api = await initSupabase();
  const session = await getSupabaseSession();
  if (!api || !session) return null;

  const project = await api.criarProjeto({
    titulo: title || "Registro sem titulo",
    descricao: getCarouselDescriptor(carouselId),
    curso_id: null,
    autor: "ADM",
  });

  if (file && file.size) {
    return type === "video"
      ? api.enviarVideo(project.id, file)
      : api.enviarImagem(project.id, file);
  }

  return api.registrarMidiaUrl(project.id, {
    tipo: type === "video" ? "video" : "imagem",
    arquivo_url: mediaUrl,
    nome_arquivo: mediaUrl,
  });
};

const saveLocalMedia = async ({ carouselId, title, media, type }) => {
  const data = readMediaData();
  data[carouselId] = [
    ...(data[carouselId] || []),
    {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
      type,
      media,
      createdAt: new Date().toISOString(),
    },
  ];
  writeMediaData(data);
};

const setupAdminMediaEvents = () => {
  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-carousel-media-form]");
    if (!form) return;

    event.preventDefault();
    if (!isAdminSession()) return;

    const carouselId = form.dataset.carouselMediaForm;
    const formData = new FormData(form);
    const file = formData.get("mediaFile");
    const mediaUrl = String(formData.get("mediaUrl") || "").trim();
    const title = String(formData.get("title") || "").trim();

    let media = mediaUrl;
    let type = mediaUrl.match(/\.(mp4|webm)(\?|#|$)/i) ? "video" : "image";

    if (file && file.size) {
      type = file.type.startsWith("video/") ? "video" : "image";
      media = await fileToDataUrl(file);
    }

    if (!media) return;

    if (hasSupabaseConfig()) {
      try {
        const savedCloudMedia = await saveCloudMedia({ carouselId, title, mediaUrl, file, type });
        if (!savedCloudMedia) {
          await saveLocalMedia({ carouselId, title, media, type });
        }
      } catch (error) {
        console.warn("Falha ao salvar no Supabase. Salvando localmente.", error);
        await saveLocalMedia({ carouselId, title, media, type });
      }
    } else {
      await saveLocalMedia({ carouselId, title, media, type });
    }

    form.reset();
    await renderCarouselMedia(carouselId);
    carouselStates[carouselId] = 0;
    updateCarousel(carouselId);
  });

  document.addEventListener("click", async (event) => {
    const removeButton = event.target.closest("[data-remove-media]");
    if (!removeButton || !isAdminSession()) return;

    const carouselId = removeButton.dataset.carouselId;
    const mediaId = removeButton.dataset.removeMedia;
    if (removeButton.dataset.mediaSource === "supabase" && removeButton.dataset.removeProject) {
      const api = await initSupabase();
      await api.excluirProjeto(removeButton.dataset.removeProject);
      await refreshCloudCarouselMedia(carouselId);
    } else {
      const data = readMediaData();
      data[carouselId] = (data[carouselId] || []).filter((item) => item.id !== mediaId);
      writeMediaData(data);
    }

    await renderCarouselMedia(carouselId, { refreshCloud: false });
    const slideCount = document.querySelectorAll(`#carousel-${carouselId} .carousel-slide`).length;
    carouselStates[carouselId] = Math.min(carouselStates[carouselId] || 0, Math.max(0, slideCount - 1));
    updateCarousel(carouselId);
  });
};

const nextSlide = (carouselId) => {
  const carousel = document.getElementById(`carousel-${carouselId}`);
  if (!carousel) return;

  const slides = carousel.querySelectorAll(".carousel-slide");
  if (!slides.length) return;
  carouselStates[carouselId] = ((carouselStates[carouselId] || 0) + 1) % slides.length;
  updateCarousel(carouselId);
};

const prevSlide = (carouselId) => {
  const carousel = document.getElementById(`carousel-${carouselId}`);
  if (!carousel) return;

  const slides = carousel.querySelectorAll(".carousel-slide");
  if (!slides.length) return;
  carouselStates[carouselId] = ((carouselStates[carouselId] || 0) - 1 + slides.length) % slides.length;
  updateCarousel(carouselId);
};

const flipCard = (card) => {
  card.classList.toggle("flipped");
};

document.querySelectorAll(".carousel").forEach((carousel) => {
  const carouselId = carousel.id.replace("carousel-", "");
  carouselStates[carouselId] = 0;
  updateCarousel(carouselId);
});

window.nextSlide = nextSlide;
window.prevSlide = prevSlide;
window.flipCard = flipCard;

setupHiddenAdminAccess();
setupAdminMediaTools();
setupAdminMediaEvents();
renderAdminState();
renderAllCarouselMedia().then(() => {
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const carouselId = carousel.id.replace("carousel-", "");
    carouselStates[carouselId] = Math.min(carouselStates[carouselId] || 0, Math.max(0, carousel.querySelectorAll(".carousel-slide").length - 1));
    updateCarousel(carouselId);
  });
});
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
