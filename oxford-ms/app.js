// ponytail: keyword-scored local index stands in for the real AI search; swap for a vector/LLM endpoint in production.
const INDEX = [
  { t: "Pay your utility bill online", type: "Service", url: "#", k: "pay bill water electric utility utilities payment autopay", a: "You can pay water, sewer and electric bills online with a card or bank account, set up autopay, or pay by phone. No account number? Look it up with your service address." },
  { t: "Report a pothole or street issue", type: "Form", url: "forms.html", k: "report pothole street road sidewalk streetlight light sign issue problem broken", a: "Use the Report an Issue form. Pin the spot on the map, add a photo, and Public Works gets it right away. You can track the request and get a text when it's fixed." },
  { t: "Trash & recycling pickup schedule", type: "Service", url: "map.html", k: "trash garbage recycling pickup schedule day collection bulk", a: "Pickup day depends on your address. Enter it on the City Maps page to see your trash and recycling days. Holiday weeks shift one day later." },
  { t: "Apply for a building permit", type: "Form", url: "#", k: "building permit construction renovation remodel deck fence roof contractor inspection", a: "Building permits are applied for online. Upload plans, pay the fee, and schedule inspections from the same account. Most residential permits are reviewed within 5 business days." },
  { t: "Business license / privilege license", type: "Form", url: "#", k: "business license privilege tax open start company", a: "New businesses apply for a privilege license online. You'll need your state tax ID and the business address; zoning is checked automatically from the address." },
  { t: "Double Decker & OUT bus routes", type: "Service", url: "map.html", k: "bus transit oxford university transit out double decker schedule route ride", a: "Oxford University Transit (OUT) routes and live bus locations are on the City Maps page. The Double Decker runs around the Square on its posted schedule." },
  { t: "Parking on the Square", type: "Service", url: "#", k: "parking square meter garage downtown pay ticket citation", a: "Downtown parking is paid by app or kiosk. The parking garage is a short walk from the Square. Parking citations can be paid or appealed online." },
  { t: "Board of Aldermen agendas & minutes", type: "Page", url: "#", k: "board aldermen agenda minutes meeting mayor vote livestream video", a: "The Board of Aldermen meets the first and third Tuesday of each month. Agendas post ahead of each meeting; minutes and video follow." },
  { t: "Parks & recreation programs", type: "Service", url: "#", k: "park parks recreation league youth sports pool swim trails program register", a: "Register for youth leagues, classes and facility rentals online and pay in the same step. Park locations and trails are on the City Maps page." },
  { t: "City job openings", type: "Page", url: "#", k: "job jobs careers employment hiring apply work", a: "Current City openings are listed on the Jobs page. Apply online and track your application status." },
  { t: "Police non-emergency & reports", type: "Service", url: "#", k: "police report non emergency crash accident records fire", a: "For emergencies, call 911. Non-emergency reports and accident report requests can be filed online with the Police Department." },
  { t: "Zoning lookup", type: "Map", url: "map.html", k: "zoning zone land use property parcel ward voting district", a: "Enter any address on the City Maps page to see its zoning district, voting ward and parcel information." },
  { t: "Public records request", type: "Form", url: "#", k: "public records request foia document open", a: "Submit a public records request online. You'll get a tracking number and can download the records when they're ready." },
  { t: "Municipal court & tickets", type: "Service", url: "#", k: "court ticket citation fine pay docket judge", a: "Pay municipal court fines online or check the docket for your court date." },
  { t: "Start or stop utility service", type: "Form", url: "#", k: "start stop transfer service move moving new resident utilities connect", a: "Moving? Start, stop or transfer water and electric service online. Pick your date and we'll handle the rest." },
];

const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2);

function search(q) {
  const words = norm(q);
  return INDEX
    .map(d => {
      const hay = (d.t + " " + d.k).toLowerCase();
      return { d, s: words.reduce((n, w) => n + (hay.includes(w.replace(/s$/, "")) ? 1 : 0), 0) };
    })
    .filter(r => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map(r => r.d);
}

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const form = document.getElementById("search-form");
const box = document.getElementById("results");
const input = document.getElementById("q");

function render(q) {
  const hits = search(q);
  box.hidden = false;
  if (!hits.length) {
    box.innerHTML = `<p class="empty">No results for “${esc(q)}”. Try different words, or <a href="#">contact City Hall</a>.</p>`;
    return;
  }
  box.innerHTML =
    `<div class="answer"><div class="tag"><svg width="14" height="14" aria-hidden="true"><use href="#i-spark"/></svg>Quick answer</div><p>${hits[0].a}</p></div>` +
    `<ul>${hits.slice(0, 5).map(h => `<li><a href="${h.url}"><span class="type">${h.type}</span><span>${h.t}</span></a></li>`).join("")}</ul>`;
}

if (form) {
  form.addEventListener("submit", e => { e.preventDefault(); if (input.value.trim()) render(input.value); });
  document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => { input.value = b.dataset.q; render(b.dataset.q); }));
}

document.querySelectorAll("[data-dismiss]").forEach(b =>
  b.addEventListener("click", () => document.getElementById(b.dataset.dismiss).remove()));

const sizeBtn = document.querySelector("[data-textsize]");
if (sizeBtn) {
  if (localStorage.getItem("ox-large") === "1") { document.documentElement.classList.add("large-text"); sizeBtn.setAttribute("aria-pressed", "true"); }
  sizeBtn.addEventListener("click", () => {
    const on = document.documentElement.classList.toggle("large-text");
    sizeBtn.setAttribute("aria-pressed", on);
    localStorage.setItem("ox-large", on ? "1" : "0");
  });
}

const menuBtn = document.querySelector(".menu-toggle");
if (menuBtn) menuBtn.addEventListener("click", () => {
  const open = document.getElementById("main-nav").classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});

const fab = document.querySelector(".chat-fab");
const panel = document.getElementById("chat");
if (fab && panel) {
  const toggle = open => { panel.hidden = !open; fab.setAttribute("aria-expanded", open); if (open) document.getElementById("chat-q").focus(); };
  fab.addEventListener("click", () => toggle(panel.hidden));
  panel.querySelector("[data-close-chat]").addEventListener("click", () => { toggle(false); fab.focus(); });
  document.getElementById("chat-form").addEventListener("submit", e => {
    e.preventDefault();
    const q = document.getElementById("chat-q");
    const text = q.value.trim();
    if (!text) return;
    const log = document.getElementById("chat-log");
    const hit = search(text)[0];
    log.insertAdjacentHTML("beforeend", `<div class="msg me">${esc(text)}</div>`);
    log.insertAdjacentHTML("beforeend", `<div class="msg bot">${hit ? `${hit.a} <a href="${hit.url}">${hit.t} →</a>` : "I'm not sure about that one yet. You can reach City Hall Mon–Fri, 8–5."}</div>`);
    q.value = "";
    log.scrollTop = log.scrollHeight;
  });
}
