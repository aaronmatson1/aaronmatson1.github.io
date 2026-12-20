const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const HOURS = {
  main: [[13, 17], [10, 20], [9, 20], [9, 20], [9, 20], [9, 17], [9, 17]],
  fowler: [null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 17], [10, 17]],
};
const NAMES = { main: "Main Library", fowler: "Fowler Branch" };

// ponytail: holiday overrides hand-entered; in production these come from the CMS closures list.
const CLOSURES = {
  "2026-12-24": { close: 13 },
  "2026-12-25": null,
  "2026-12-31": { close: 17 },
  "2027-01-01": null,
};

const fmt = h => {
  const hr = h % 12 || 12;
  return `${hr} ${h < 12 ? "AM" : "PM"}`;
};

function concordNow() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "numeric", minute: "numeric", hourCycle: "h23", weekday: "short" })
      .formatToParts(new Date()).map(x => [x.type, x.value])
  );
  const date = new Date(`${p.year}-${p.month}-${p.day}T12:00:00`);
  return { date, key: `${p.year}-${p.month}-${p.day}`, hour: +p.hour + +p.minute / 60 };
}

const keyOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function hoursOn(loc, date) {
  const key = keyOf(date);
  const base = HOURS[loc][date.getDay()];
  if (!(key in CLOSURES)) return base;
  const o = CLOSURES[key];
  if (!o || !base) return null;
  return [base[0], Math.min(base[1], o.close)];
}

function status(loc) {
  const { date, hour } = concordNow();
  const today = hoursOn(loc, date);
  if (today && hour >= today[0] && hour < today[1]) {
    return { open: true, text: `Open now until ${fmt(today[1])}` };
  }
  if (today && hour < today[0]) return { open: false, text: `Closed. Opens today at ${fmt(today[0])}` };
  for (let i = 1; i <= 7; i++) {
    const d = new Date(date);
    d.setDate(d.getDate() + i);
    const h = hoursOn(loc, d);
    if (h) return { open: false, text: `Closed. Opens ${i === 1 ? "tomorrow" : DAYS[d.getDay()]} at ${fmt(h[0])}` };
  }
  return { open: false, text: "Closed" };
}

function renderHours() {
  const { date } = concordNow();
  const lines = [];
  for (const loc of Object.keys(HOURS)) {
    const s = status(loc);
    document.querySelector(`[data-status="${loc}"]`).innerHTML = `<span class="${s.open ? "open" : "closed"}">${s.text}</span>`;
    lines.push(`<strong>${NAMES[loc]}</strong> ${s.text.charAt(0).toLowerCase() + s.text.slice(1)}`);

    const rows = DAYS.map((name, i) => {
      const h = HOURS[loc][i];
      const cls = i === date.getDay() ? ' class="is-today"' : "";
      return `<tr${cls}><th scope="row">${name}</th><td>${h ? `${fmt(h[0])} – ${fmt(h[1])}` : "Closed"}</td></tr>`;
    }).join("");
    document.querySelector(`[data-hours="${loc}"]`).insertAdjacentHTML("beforeend", `<tbody>${rows}</tbody>`);
  }
  document.getElementById("today-status").innerHTML = `${DAYS[date.getDay()]}: ${lines.join(" · ")}`;
}

const EVENTS = [
  { m: "Jan", d: 6, day: "Wed", time: "10:30 AM", t: "Baby & Toddler Story Time", loc: "fowler", kids: true, tag: "Kids" },
  { m: "Jan", d: 7, day: "Thu", time: "7:00 PM", t: "Winter Book Group: Concord Authors", loc: "main", tag: "Book club" },
  { m: "Jan", d: 9, day: "Sat", time: "10:00 AM", t: "The Workshop: Introduction to the Laser Cutter", loc: "main", tag: "Makerspace" },
  { m: "Jan", d: 12, day: "Tue", time: "3:30 PM", t: "Girls Who Code Club", loc: "main", kids: true, tag: "Teens" },
  { m: "Jan", d: 14, day: "Thu", time: "7:00 PM", t: "Talk: Reading Thoreau's Journals in Winter", loc: "main", tag: "Special Collections" },
  { m: "Jan", d: 16, day: "Sat", time: "11:00 AM", t: "Seed Library Planning Morning", loc: "fowler", tag: "Garden" },
];

const evList = document.getElementById("event-list");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function renderEvents(filter) {
  const list = EVENTS.filter(e => filter === "all" || (filter === "kids" ? e.kids : e.loc === filter));
  evList.innerHTML = list.length
    ? list.map(e => `
      <li>
        <div class="date"><b>${e.d}</b><span>${e.m} · ${e.day}</span></div>
        <div><a class="event-t" href="#">${esc(e.t)}</a><span class="event-m">${e.time} · ${NAMES[e.loc]}</span></div>
        <span class="event-tag">${esc(e.tag)}</span>
      </li>`).join("")
    : `<li class="empty">No events scheduled here in the next two weeks.</li>`;
}

function setFilter(f) {
  document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
  renderEvents(f);
}
document.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => setFilter(b.dataset.filter)));
document.querySelector("[data-filter-link]").addEventListener("click", () => setFilter("kids"));

const PAGES = [
  { t: "Get a library card", k: "card sign up register new borrow" },
  { t: "Museum & recreation passes", k: "museum pass passes recreation tickets discount" },
  { t: "eLibrary: Libby, Hoopla, Kanopy", k: "ebook ebooks audiobook audiobooks film movies libby hoopla kanopy newspaper times journal" },
  { t: "Home delivery", k: "home delivery homebound mail senior" },
  { t: "Reserve a study or meeting room", k: "room rooms study meeting reserve book space" },
  { t: "Library of Things & Seed Lending Library", k: "things tools games telescope seed seeds garden" },
  { t: "The Workshop makerspace", k: "workshop makerspace laser cutter 3d printer sewing craft tools" },
  { t: "Notary services", k: "notary notarize document" },
  { t: "Special Collections research visits", k: "special collections archives research emerson thoreau alcott hawthorne history manuscripts" },
  { t: "Hours and directions", k: "hours open close directions parking address fowler main holiday" },
  { t: "Volunteer and the Friends", k: "volunteer friends donate give help" },
];

const form = document.getElementById("search-form");
const input = document.getElementById("q");
const results = document.getElementById("results");
const scope = () => form.querySelector('input[name="scope"]:checked').value;

function searchSite(q) {
  const words = q.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  if (!words.length) return [];
  const hits = [
    ...PAGES.map(p => ({ t: p.t, sub: "Page", hay: `${p.t} ${p.k}` })),
    ...EVENTS.map(e => ({ t: e.t, sub: `Event · ${e.m} ${e.d}, ${NAMES[e.loc]}`, hay: `${e.t} ${e.tag} ${NAMES[e.loc]}` })),
  ];
  return hits.filter(h => words.some(w => h.hay.toLowerCase().includes(w.replace(/s$/, ""))));
}

function render() {
  const q = input.value.trim();
  if (!q) { results.innerHTML = ""; return; }
  if (scope() === "catalog") {
    results.innerHTML = `<p>Press Search to look for “${esc(q)}” in the Minuteman Library Network catalog, shared by Concord and dozens of other area libraries.</p>`;
    return;
  }
  const hits = searchSite(q);
  results.innerHTML = hits.length
    ? `<ul>${hits.map(h => `<li><a href="#">${esc(h.t)}<span>${esc(h.sub)}</span></a></li>`).join("")}</ul>`
    : `<p>Nothing on this site matches “${esc(q)}”. Try the catalog, or <a href="#">ask a librarian</a>.</p>`;
}

input.addEventListener("input", render);
form.addEventListener("change", render);
form.addEventListener("submit", e => {
  e.preventDefault();
  if (scope() === "catalog" && input.value.trim()) {
    results.innerHTML = `<p>On the live site this opens catalog results for “${esc(input.value.trim())}”. <a href="https://concord.minlib.net">Open the Minuteman catalog</a></p>`;
  } else render();
});

document.getElementById("signup").addEventListener("submit", e => {
  e.preventDefault();
  document.getElementById("signup-msg").textContent = "Thank you. (Concept only: no email was sent.)";
});

const sizeBtn = document.querySelector("[data-textsize]");
sizeBtn.addEventListener("click", () => {
  const on = document.documentElement.classList.toggle("large-text");
  sizeBtn.setAttribute("aria-pressed", String(on));
});

const menuBtn = document.querySelector(".menu-toggle");
const nav = document.getElementById("main-nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

renderHours();
renderEvents("all");
