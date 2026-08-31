const CONFIG = {
  // TROQUE pelo seu número: 55 + DDD + número, somente dígitos.
  whatsapp: "5584991474530",
  nomeGaleria: "Ensaio Fotográfico",
  limiteSelecao: 0 // 0 = sem limite. Ex.: 30 para permitir no máximo 30 fotos.
};

const PHOTOS = [
  {
    "id": "FOTO-001",
    "src": "fotos/foto-001.webp"
  },
  {
    "id": "FOTO-002",
    "src": "fotos/foto-002.webp"
  },
  {
    "id": "FOTO-003",
    "src": "fotos/foto-003.webp"
  },
  {
    "id": "FOTO-004",
    "src": "fotos/foto-004.webp"
  },
  {
    "id": "FOTO-005",
    "src": "fotos/foto-005.webp"
  },
  {
    "id": "FOTO-006",
    "src": "fotos/foto-006.webp"
  },
  {
    "id": "FOTO-007",
    "src": "fotos/foto-007.webp"
  },
  {
    "id": "FOTO-008",
    "src": "fotos/foto-008.webp"
  },
  {
    "id": "FOTO-009",
    "src": "fotos/foto-009.webp"
  },
  {
    "id": "FOTO-010",
    "src": "fotos/foto-010.webp"
  }
];

const gallery = document.getElementById("gallery");
const counter = document.getElementById("counter");
const bottomCounter = document.getElementById("bottomCounter");
const limitText = document.getElementById("limitText");
const clearBtn = document.getElementById("clearBtn");
const whatsappBtn = document.getElementById("whatsappBtn");
const reviewBtn = document.getElementById("reviewBtn");
const reviewDialog = document.getElementById("reviewDialog");
const reviewList = document.getElementById("reviewList");
const closeDialog = document.getElementById("closeDialog");
const sendFromDialog = document.getElementById("sendFromDialog");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxLabel = document.getElementById("lightboxLabel");

const STORAGE_KEY = "galeria-selecao-v1";
let selected = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
let lightboxIndex = 0;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...selected]));
}

function render() {
  gallery.innerHTML = "";
  PHOTOS.forEach((photo, index) => {
    const card = document.createElement("article");
    card.className = "photo-card" + (selected.has(photo.id) ? " selected" : "");
    card.innerHTML = `
      <img src="${photo.src}" loading="lazy" alt="${photo.id}">
      <div class="photo-card__overlay"></div>
      <div class="check">${selected.has(photo.id) ? "✓" : "♡"}</div>
      <span class="photo-id">${photo.id}</span>
      <button class="zoom" type="button" title="Ampliar">↗</button>
    `;

    card.addEventListener("click", (event) => {
      if (event.target.closest(".zoom")) {
        openLightbox(index);
        return;
      }
      toggle(photo.id);
    });

    gallery.appendChild(card);
  });
  updateCounters();
}

function toggle(id) {
  if (selected.has(id)) {
    selected.delete(id);
  } else {
    if (CONFIG.limiteSelecao > 0 && selected.size >= CONFIG.limiteSelecao) {
      alert(`Você já atingiu o limite de ${CONFIG.limiteSelecao} fotos.`);
      return;
    }
    selected.add(id);
  }
  save();
  render();
}

function updateCounters() {
  const n = selected.size;
  counter.textContent = `${n} ${n === 1 ? "foto selecionada" : "fotos selecionadas"}`;
  bottomCounter.textContent = `${n} ${n === 1 ? "foto" : "fotos"}`;
  limitText.textContent = CONFIG.limiteSelecao > 0 ? `Limite: ${CONFIG.limiteSelecao} fotos` : "";
}

function selectedPhotos() {
  return PHOTOS.filter(p => selected.has(p.id));
}

function sendWhatsApp() {
  if (!selected.size) {
    alert("Selecione pelo menos uma foto antes de enviar.");
    return;
  }
  const list = selectedPhotos().map(p => `• ${p.id}`).join("\n");
  const message = `Olá! 🤍\n\nFinalizei minha seleção de fotos.\n\nGaleria: ${CONFIG.nomeGaleria}\nQuantidade: ${selected.size}\n\nFotos escolhidas:\n${list}`;
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

function openReview() {
  if (!selected.size) {
    alert("Você ainda não selecionou nenhuma foto.");
    return;
  }
  reviewList.innerHTML = "";
  selectedPhotos().forEach(photo => {
    const div = document.createElement("div");
    div.className = "review-item";
    div.innerHTML = `<img src="${photo.src}" alt="${photo.id}"><span>${photo.id}</span>`;
    reviewList.appendChild(div);
  });
  reviewDialog.showModal();
}

function openLightbox(index) {
  lightboxIndex = index;
  lightbox.hidden = false;
  updateLightbox();
  document.body.style.overflow = "hidden";
}
function updateLightbox() {
  const p = PHOTOS[lightboxIndex];
  lightboxImg.src = p.src;
  lightboxLabel.textContent = p.id;
}
function closeLightboxFn() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

clearBtn.addEventListener("click", () => {
  if (!selected.size) return;
  if (confirm("Deseja limpar toda a seleção?")) {
    selected.clear(); save(); render();
  }
});
whatsappBtn.addEventListener("click", sendWhatsApp);
reviewBtn.addEventListener("click", openReview);
closeDialog.addEventListener("click", () => reviewDialog.close());
sendFromDialog.addEventListener("click", sendWhatsApp);

document.getElementById("lightboxClose").addEventListener("click", closeLightboxFn);
document.getElementById("prevPhoto").addEventListener("click", () => {
  lightboxIndex = (lightboxIndex - 1 + PHOTOS.length) % PHOTOS.length; updateLightbox();
});
document.getElementById("nextPhoto").addEventListener("click", () => {
  lightboxIndex = (lightboxIndex + 1) % PHOTOS.length; updateLightbox();
});
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightboxFn(); });
document.addEventListener("keydown", e => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightboxFn();
  if (e.key === "ArrowLeft") document.getElementById("prevPhoto").click();
  if (e.key === "ArrowRight") document.getElementById("nextPhoto").click();
});

render();
