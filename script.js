const detailData = {
  "Nova 云豹": {
    title: "Nova 云豹 · 雾间闪光",
    copy: "她在夜林里轻声踩过落叶，每一次停顿都会有星尘从尾尖飘落。我们用半透明的雾化 TPU 让这份灵动在现实中被触摸。",
    chips: ["Mood: Lyrical", "Palette: 暗霓虹", "Collab Ready"],
  },
  "Lumi 雪鸮": {
    title: "Lumi 雪鸮 · 风雪邮差",
    copy: "一声轻鸣便能掀起雪地微光，翅尖的光纱映出极地星轨，是冬夜最温柔的指引。",
    chips: ["Mood: Serene", "Palette: 冰川蓝", "Aero Print"],
  },
  "Rinko 猩鲨": {
    title: "Rinko 猩鲨 · 海雾跃动",
    copy: "深海夜行者，荧光纹理像心跳一样浮现。我们用水光皮革记录她的勇敢。",
    chips: ["Mood: Bold", "Palette: 珊瑚电光", "Dive Ready"],
  },
  "Moss 绿犀": {
    title: "Moss 绿犀 · 雨林支点",
    copy: "苔藓包裹的肌理里藏着雨后的呼吸，她用沉稳的脚步撑起森林的信件。",
    chips: ["Mood: Grounded", "Palette: 森林青", "Earth Pulse"],
  },
};

const timelineCopy = [
  "从一本绝版自然杂志得到灵感，开始用柔软的体态记录濒危的力量。",
  "与材料科学家合作，测试雾化 TPU、再生纤维与夜光涂层的可持续性。",
  "在城市里搭建沉浸式光影快闪，用 IP 角色陪你夜行，收集第一批守护者。",
  "上线公益联名胶囊系列，将收益投入到野外科考与栖息地修复。",
];

const labSlides = [
  {
    label: "夜色雾面",
    title: "Nova 云豹 · Midnight Bloom",
    copy: "柔雾 TPU + 微光丝线，适合未来感的都市夜跑系列。",
    tags: ["Gradient Mesh", "Mist Texture", "Urban Light"],
  },
  {
    label: "冰川光带",
    title: "Lumi 雪鸮 · Aurora Drift",
    copy: "折射冰川蓝的偏光膜，与羽感皮革组合出冬夜的闪耀。",
    tags: ["Polar Shine", "Feather Touch", "Halo Stitch"],
  },
  {
    label: "潮汐霓虹",
    title: "Rinko 猩鲨 · Coral Pulse",
    copy: "荧光珊瑚色的流动光带，像是心跳一样在深海跳动。",
    tags: ["Neon Reef", "Wave Form", "Pulse Knit"],
  },
  {
    label: "雨林苔语",
    title: "Moss 绿犀 · Forest Beat",
    copy: "再生纤维与苔藓纹理的碰撞，带着泥土气息的高级质感。",
    tags: ["Moss Fabric", "Earth Tone", "Calm Strength"],
  },
];

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayCopy = document.getElementById("overlayCopy");
const overlayChips = document.getElementById("overlayChips");
const panelTitle = document.getElementById("panelTitle");
const panelCopy = document.getElementById("panelCopy");
const labLabel = document.getElementById("labLabel");
const labTitle = document.getElementById("labTitle");
const labCopy = document.getElementById("labCopy");
const moodList = document.getElementById("moodList");
const counter = document.getElementById("counter");
const progress = document.querySelector(".scroll-progress span");
const themeToggle = document.getElementById("themeToggle");

let currentSlide = 0;
let lockedMoods = [];

function updateDetail(name) {
  const data = detailData[name];
  if (!data) return;
  panelTitle.textContent = data.title;
  panelCopy.textContent = data.copy;
  overlayTitle.textContent = data.title;
  overlayCopy.textContent = data.copy;
  overlayChips.innerHTML = "";
  data.chips.forEach((chip) => {
    const span = document.createElement("span");
    span.className = "chip";
    span.textContent = chip;
    overlayChips.appendChild(span);
  });
}

function toggleOverlay(show) {
  overlay.hidden = !show;
  document.body.style.overflow = show ? "hidden" : "auto";
}

function updateTimeline(idx) {
  document.querySelectorAll(".timeline-node").forEach((node) => {
    node.classList.toggle("active", Number(node.dataset.index) === idx);
  });
  document.getElementById("timelineDetail").textContent = timelineCopy[idx];
}

function renderSlide(idx) {
  const slide = labSlides[idx];
  labLabel.textContent = slide.label;
  labTitle.textContent = slide.title;
  labCopy.textContent = slide.copy;
  ["labTag1", "labTag2", "labTag3"].forEach((id, i) => {
    document.getElementById(id).textContent = slide.tags[i];
  });
}

function renderMoodList() {
  moodList.innerHTML = "";
  if (!lockedMoods.length) {
    moodList.innerHTML = '<p style="color: var(--muted); margin: 0;">还没有收藏，点击“锁定灵感”收集你的 Moodboard。</p>';
    return;
  }
  lockedMoods.slice(-5).forEach((mood, i) => {
    const card = document.createElement("div");
    card.className = "mood-card reveal visible";
    card.innerHTML = `<div><p class="eyebrow" style="margin-bottom:4px;">#${lockedMoods.length - i}</p><strong>${mood.title}</strong><br/><span style="color: var(--muted); font-size: 14px;">${mood.label}</span></div><span class="chip">${mood.tags.join(" · ")}</span>`;
    moodList.appendChild(card);
  });
}

function updateCounter() {
  const count = document.querySelectorAll(".action-check:checked").length;
  counter.textContent = count;
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

function updateProgress() {
  const scrolled = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
  progress.style.width = `${scrolled}%`;
}

function initTheme() {
  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("light");
    themeToggle.textContent = document.body.classList.contains("light") ? "夜航" : "晨曦";
  });
}

function initActions() {
  document.querySelectorAll(".action-check").forEach((checkbox) => {
    checkbox.addEventListener("change", updateCounter);
  });
}

function initGlowButton() {
  const btn = document.getElementById("launchBtn");
  btn?.addEventListener("click", () => {
    btn.classList.add("active");
    setTimeout(() => btn.classList.remove("active"), 600);
  });
  btn?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      btn.click();
    }
  });
}

function initTimeline() {
  document.querySelectorAll(".timeline-node").forEach((node) => {
    node.addEventListener("click", () => updateTimeline(Number(node.dataset.index)));
  });
}

function initLab() {
  document.getElementById("nextSlide")?.addEventListener("click", () => {
    currentSlide = (currentSlide + 1) % labSlides.length;
    renderSlide(currentSlide);
  });

  document.getElementById("prevSlide")?.addEventListener("click", () => {
    currentSlide = (currentSlide - 1 + labSlides.length) % labSlides.length;
    renderSlide(currentSlide);
  });

  document.getElementById("lockMood")?.addEventListener("click", () => {
    const slide = labSlides[currentSlide];
    lockedMoods.push(slide);
    renderMoodList();
  });
}

function initCards() {
  document.querySelectorAll(".ip-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".ip-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      const name = card.dataset.name;
      updateDetail(name);
    });

    card.querySelector('[data-action="detail"]')?.addEventListener("click", (e) => {
      e.stopPropagation();
      const name = card.dataset.name;
      updateDetail(name);
      toggleOverlay(true);
    });
  });
}

function initOverlay() {
  document.getElementById("closeOverlay")?.addEventListener("click", () => toggleOverlay(false));
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) toggleOverlay(false);
  });
}

function initScrollEffects() {
  updateProgress();
  window.addEventListener("scroll", updateProgress);
}

function init() {
  updateDetail("Nova 云豹");
  updateTimeline(0);
  renderSlide(currentSlide);
  renderMoodList();
  updateCounter();

  initReveal();
  initTheme();
  initActions();
  initGlowButton();
  initTimeline();
  initLab();
  initCards();
  initOverlay();
  initScrollEffects();
}

document.addEventListener("DOMContentLoaded", init);
