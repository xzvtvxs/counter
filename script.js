import "./styles.css";

const people = {
  vanya: "Ваня",
  maksim: "Максим",
  kirill: "Кирилл",
};

const personFromPath = () => {
  const slug = new URLSearchParams(window.location.search).get("person") || "vanya";
  return Object.hasOwn(people, slug) ? slug : "vanya";
};

const person = personFromPath();
const personName = people[person];
const storageKey = `team-counters-${person}`;
const nameElement = document.querySelector("[data-person-name]");
if (nameElement) nameElement.textContent = personName;
document.title = `Счётчики — ${personName}`;

document.querySelectorAll("[data-person]").forEach((link) => {
  if (link.dataset.person === person) {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  }
});

function readCounters() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return {
      requests: Number.isSafeInteger(saved.requests) && saved.requests >= 0 ? saved.requests : 0,
      tasks: Number.isSafeInteger(saved.tasks) && saved.tasks >= 0 ? saved.tasks : 0,
    };
  } catch {
    return { requests: 0, tasks: 0 };
  }
}

let counters = readCounters();

const sounds = {
  increment: new Audio(`${import.meta.env.BASE_URL}sounds/%D0%BF%D0%BB%D1%8E%D1%81_%D0%B7%D0%BD%D0%B0%D1%87%D0%B5%D0%BD%D0%B8%D0%B5.mp3`),
  decrement: new Audio(`${import.meta.env.BASE_URL}sounds/death.mp3`),
  reset: new Audio(`${import.meta.env.BASE_URL}sounds/Omae-wa-mou-shindeiru-zvuk.mp3`),
};

function playSound(action) {
  const sound = sounds[action];
  if (!sound) return;
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function saveAndRender() {
  localStorage.setItem(storageKey, JSON.stringify(counters));
  document.querySelectorAll("[data-counter]").forEach((card) => {
    const value = card.querySelector(".counter-value");
    if (value) value.textContent = String(counters[card.dataset.counter]);
  });
}

document.querySelectorAll("[data-counter]").forEach((card) => {
  const type = card.dataset.counter;
  card.querySelector(".increment")?.addEventListener("click", () => {
    if (counters[type] < Number.MAX_SAFE_INTEGER) counters[type] += 1;
    saveAndRender();
    playSound("increment");
  });
  card.querySelector(".decrement")?.addEventListener("click", () => {
    counters[type] = Math.max(0, counters[type] - 1);
    saveAndRender();
    playSound("decrement");
  });
  card.querySelector(".reset")?.addEventListener("click", () => {
    counters[type] = 0;
    saveAndRender();
    playSound("reset");
  });
});

saveAndRender();
