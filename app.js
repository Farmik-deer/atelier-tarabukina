const HOURS = [
  [1, "Понедельник", "10:00", "19:00"],
  [2, "Вторник", "10:00", "19:00"],
  [3, "Среда", "10:00", "19:00"],
  [4, "Четверг", "10:00", "19:00"],
  [5, "Пятница", "10:00", "19:00"],
  [6, "Суббота", "10:00", "19:00"],
  [0, "Воскресенье", "10:00", "17:00"],
];

const MAX_PHONE = "79782422244"; // номер для подсказки
const THEME_KEY = "atelier-theme";

function nowSimf() {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Simferopol",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const wd = (parts.find((p) => p.type === "weekday")?.value || "")
    .replace(".", "")
    .slice(0, 2)
    .toLowerCase();
  const map = { вс: 0, пн: 1, вт: 2, ср: 3, чт: 4, пт: 5, сб: 6 };
  return { day: map[wd] ?? new Date().getDay(), minutes: hour * 60 + minute };
}

function toMin(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function renderHours() {
  const now = nowSimf();
  const row = HOURS.find((h) => h[0] === now.day);
  const open = row && now.minutes >= toMin(row[2]) && now.minutes < toMin(row[3]);
  const dot = document.getElementById("dot");
  const text = document.getElementById("status-text");
  if (dot && text && row) {
    dot.className = open ? "on" : "";
    text.textContent = open
      ? "Открыто до " + row[3]
      : "Закрыто · " + row[2] + "–" + row[3];
  }
  const list = document.getElementById("hours-list");
  if (list) {
    list.innerHTML = HOURS.map(([day, label, a, b]) => {
      const today = day === now.day ? ' class="today"' : "";
      return `<li${today}><span>${label}</span><span>${a}–${b}</span></li>`;
    }).join("");
  }
}

renderHours();
setInterval(renderHours, 30000);

// Soft reveal on scroll
const revealEls = document.querySelectorAll(".hero-panel, .strip, .work, .place, .book");
revealEls.forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
);
revealEls.forEach((el) => io.observe(el));
document.querySelector(".hero-panel")?.classList.add("in");

/* theme */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#141210" : "#f7f3ec";
  try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
}

(function initTheme() {
  let theme = "light";
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") theme = saved;
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) theme = "dark";
  } catch (_) {}
  applyTheme(theme);
})();

document.getElementById("theme-btn")?.addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(cur === "dark" ? "light" : "dark");
});

/* form */
const form = document.getElementById("book-form");
const hint = document.getElementById("form-hint");

form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const service = form.service.value;
  const when = form.when.value.trim();
  const comment = form.comment.value.trim();

  if (!name || !phone || !service) {
    hint.className = "form-msg err";
    hint.textContent = "Заполните имя, телефон и услугу.";
    return;
  }

  const lines = [
    "Запись в ателье (Тарабукина 40)",
    "Имя: " + name,
    "Телефон: " + phone,
    "Услуга: " + service,
  ];
  if (when) lines.push("Когда: " + when);
  if (comment) lines.push("Комментарий: " + comment);

  const text = lines.join("\n");

  // Копируем текст заявки в буфер обмена
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  // Личная ссылка-приглашение ателье
  const url = "https://max.ru/u/f9LHodD0cOI6sHj0mRt9gHtAT3I0bsSV3s_EWkOCKM1nYCPsQRTHOW8dD0A";

  hint.className = "form-msg ok";
  hint.textContent = "Текст заявки скопирован. Открываем MAX…";
  window.open(url, "_blank", "noopener,noreferrer");
});
