const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// RFP reviewer notes, remembered across pages
const notesBtn = $("[data-notes]");
if (notesBtn) {
  const set = on => {
    document.body.classList.toggle("show-notes", on);
    notesBtn.setAttribute("aria-pressed", on);
    notesBtn.textContent = on ? "Hide RFP notes" : "Show RFP notes";
    localStorage.setItem("fwv-notes", on ? "1" : "0");
  };
  set(localStorage.getItem("fwv-notes") === "1");
  notesBtn.addEventListener("click", () => set(!document.body.classList.contains("show-notes")));
}

$$("[data-dismiss]").forEach(b => b.addEventListener("click", () => {
  $("#" + b.dataset.dismiss).remove();
  $("#main").focus({ preventScroll: true });
}));

// Mobile menu + disclosure dropdowns (APG disclosure navigation pattern)
const menuBtn = $(".menu-toggle");
const nav = $("#main-nav");
menuBtn?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});

const navBtns = $$(".nav-btn");
const closeAll = except => navBtns.forEach(b => {
  if (b === except) return;
  b.setAttribute("aria-expanded", "false");
  $("#" + b.getAttribute("aria-controls")).hidden = true;
});
navBtns.forEach(b => {
  const dd = $("#" + b.getAttribute("aria-controls"));
  b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    closeAll(b);
    b.setAttribute("aria-expanded", open);
    dd.hidden = !open;
  });
  b.parentElement.addEventListener("keydown", e => {
    if (e.key === "Escape" && !dd.hidden) { closeAll(); b.focus(); }
  });
  b.parentElement.addEventListener("focusout", e => {
    if (!b.parentElement.contains(e.relatedTarget) && innerWidth > 920) closeAll();
  });
});
document.addEventListener("click", e => { if (!e.target.closest(".main-nav")) closeAll(); });

// Audience tabs (APG tabs, automatic activation)
const tabs = $$('[role="tab"]');
const activate = (tab, focus) => {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    $("#" + t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => activate(t));
  t.addEventListener("keydown", e => {
    const n = tabs.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); activate(tabs[to], true); }
  });
});

// Notices carousel with pause (WCAG 2.2.2), APG carousel pattern
const car = $("#notices");
if (car) {
  const slides = $$(".slide", car);
  const dots = $$(".dots span", car);
  const live = $("#slides");
  const rot = $("[data-rotate]", car);
  let i = 0, timer = null;
  let userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = n => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.hidden = k !== i);
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
  };
  const stop = () => { clearInterval(timer); timer = null; live.setAttribute("aria-live", "polite"); };
  const start = () => { if (userPaused || timer) return; live.setAttribute("aria-live", "off"); timer = setInterval(() => show(i + 1), 6000); };
  const label = () => { rot.textContent = userPaused ? "▶" : "❚❚"; rot.setAttribute("aria-label", userPaused ? "Play notices" : "Pause notices"); };
  rot.addEventListener("click", () => { userPaused = !userPaused; label(); userPaused ? stop() : start(); });
  $("[data-prev]", car).addEventListener("click", () => show(i - 1));
  $("[data-next]", car).addEventListener("click", () => show(i + 1));
  car.addEventListener("mouseenter", stop);
  car.addEventListener("mouseleave", () => { if (!car.contains(document.activeElement)) start(); });
  car.addEventListener("focusin", stop);
  car.addEventListener("focusout", e => { if (!car.contains(e.relatedTarget)) start(); });
  label();
  userPaused ? stop() : start();
}

// ponytail: keyword-scored local index stands in for the CMS search (e.g. SearchWP / Relevanssi on WordPress).
const INDEX = [
  { t: "Pay your water & sewer bill", type: "Service", url: "https://www.xpress-pay.com/", k: "pay bill water sewer utility payment autopay xpress", a: "Pay online by card or bank account through Xpress-pay. You can also pay in person at Town Hall, Mon–Fri 8–4." },
  { t: "Parking downtown", type: "Visitors", url: "#", k: "park parking lot downtown rv where car free time limit", a: "Downtown has free public lots with time limits posted. RV and trailer parking is on the edge of downtown. On Bridge Day, use the shuttles." },
  { t: "Town Council agendas & minutes", type: "Meetings", url: "meetings.html", k: "council agenda minutes meeting vote video recorder mayor", a: "Town Council meets the first Monday of each month at 6:00 PM at Town Hall. Agendas post at least three days ahead; minutes follow approval." },
  { t: "Bridge Day", type: "Visitors", url: "#bridge-day", k: "bridge day october festival jump base gorge shuttle", a: "Bridge Day is the third Saturday in October. The bridge closes to cars; shuttles run from town. Vendor permits open each summer." },
  { t: "Town code & ordinances", type: "Records", url: "https://codelibrary.amlegal.com/", k: "code ordinance law rule zoning noise american legal", a: "The full Town code is hosted by American Legal Publishing and is searchable there. New ordinances are also in the document library." },
  { t: "Trash & recycling pickup", type: "Service", url: "#", k: "trash garbage recycling pickup day schedule holiday", a: "Pickup day depends on your street. Holiday weeks shift one day later." },
  { t: "Building, fence & sign permits", type: "Business", url: "#", k: "permit building fence sign zoning construction renovate deck", a: "Most permits start with a short online form. Zoning is checked against your address, and staff reply within five business days." },
  { t: "Business license", type: "Business", url: "#", k: "business license open start renew vendor", a: "Apply for or renew a municipal business license online. Event vendors use the separate vendor permit." },
  { t: "Report a website accessibility barrier", type: "Form", url: "accessibility.html#report", k: "accessibility barrier screen reader report problem website broken", a: "Use the barrier report form. A staff member replies within two business days and will get you the information another way in the meantime." },
  { t: "Document library", type: "Records", url: "meetings.html#library", k: "document form budget audit report record pdf library", a: "Every public document, from budgets to forms, is in one filterable library." },
];
const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2);
const search = q => {
  const words = norm(q);
  return INDEX.map(d => ({ d, s: words.filter(w => (d.t + " " + d.k).toLowerCase().includes(w.replace(/s$/, ""))).length }))
    .filter(r => r.s).sort((a, b) => b.s - a.s).map(r => r.d);
};
const sForm = $("#search-form");
sForm?.addEventListener("submit", e => {
  e.preventDefault();
  const q = $("#q").value.trim();
  if (!q) return;
  const hits = search(q), box = $("#results");
  box.hidden = false;
  box.innerHTML = hits.length
    ? `<div class="answer"><b>Quick answer</b><p>${hits[0].a}</p></div><ul>${hits.slice(0, 4).map(h => `<li><a href="${h.url}"><span class="type">${h.type}</span><span>${h.t}</span></a></li>`).join("")}</ul>`
    : `<p class="empty">No results for “${esc(q)}”. Call Town Hall at 304-574-0101.</p>`;
  $("#results-status").textContent = hits.length ? `${hits.length} results. ${hits[0].a}` : "No results.";
});

// Meetings & document library filter
const lib = $("#lib-filters");
if (lib) {
  const rows = $$("#lib-body tr");
  const run = () => {
    const q = $("#f-q").value.toLowerCase().trim();
    const [type, body, year] = ["#f-type", "#f-body", "#f-year"].map(s => $(s).value);
    let n = 0;
    rows.forEach(r => {
      const ok = (!q || r.textContent.toLowerCase().includes(q)) && (!type || r.dataset.type === type)
        && (!body || r.dataset.body === body) && (!year || r.dataset.year === year);
      r.hidden = !ok;
      n += ok;
    });
    $("#lib-count").textContent = `Showing ${n} of ${rows.length} documents`;
  };
  lib.addEventListener("input", run);
  lib.addEventListener("submit", e => e.preventDefault());
  lib.addEventListener("reset", () => setTimeout(run));
  run();
}

// Barrier report form: error summary + inline errors (WCAG 3.3.1 / 3.3.3)
const rForm = $("#report-form");
rForm?.addEventListener("submit", e => {
  e.preventDefault();
  const checks = [
    ["r-page", v => v.trim(), "Enter the page or document where you found the problem"],
    ["r-desc", v => v.trim().length >= 10, "Describe the problem in a sentence or two"],
    ["r-email", v => !v || /^\S+@\S+\.\S+$/.test(v), "Enter an email address like name@example.com, or leave it blank"],
  ];
  const errs = [];
  checks.forEach(([id, ok, msg]) => {
    const f = $("#" + id), err = $("#" + id + "-err");
    const bad = !ok(f.value);
    f.setAttribute("aria-invalid", bad);
    err.hidden = !bad;
    err.textContent = bad ? msg : "";
    if (bad) errs.push(`<li><a href="#${id}">${msg}</a></li>`);
  });
  const sum = $("#error-summary");
  if (errs.length) {
    sum.hidden = false;
    $("ul", sum).innerHTML = errs.join("");
    sum.focus();
    return;
  }
  sum.hidden = true;
  const ref = "A11Y-" + String(Date.now()).slice(-5);
  const email = $("#r-email").value.trim();
  rForm.hidden = true;
  const ok = $("#report-ok");
  ok.hidden = false;
  $("#ok-ref").textContent = ref;
  $("#ok-reply").textContent = email ? `We'll reply to ${email} within two business days.` : "You didn't leave an email, so call 304-574-0101 with this number if you'd like a reply.";
  ok.focus();
});

// Staff guardrails: live checks before publish
const ed = $("#editor");
if (ed) {
  const lum = hex => {
    const c = hex.match(/\w\w/g).map(h => parseInt(h, 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const vague = /^(click here|here|read more|more|link|learn more)$/i;
  const run = () => {
    const level = $("#e-level").value, alt = $("#e-alt").value.trim(), deco = $("#e-deco").checked;
    const link = $("#e-link").value.trim(), color = $("#e-color").value;
    const r = ratio(color, "#ffffff");
    const results = [
      [level === "h2", level === "h2" ? "Heading levels are in order (H1 → H2)" : "Heading skips from H1 to H4. Use H2 so screen reader users can navigate by heading."],
      [alt || deco, alt || deco ? "Image has alt text, or is marked decorative" : "Image needs alt text describing it, or mark it decorative"],
      [link && !vague.test(link), link && !vague.test(link) ? "Link text says where it goes" : `Link text “${esc(link || "(empty)")}” doesn't say where it goes`],
      [r >= 4.5, `Button contrast is ${r.toFixed(2)}:1 ${r >= 4.5 ? "(passes 4.5:1)" : "(needs 4.5:1; use the darker accessible variant)"}`],
    ];
    $("#e-checks").innerHTML = results.map(([ok, msg]) => `<li class="${ok ? "ok" : "bad"}">${msg}</li>`).join("");
    const pv = $("#e-preview");
    pv.querySelector("[data-h]").outerHTML = `<${level} data-h>${esc($("#e-title").value || "Untitled")}</${level}>`;
    pv.querySelector("[data-img]").textContent = deco ? "[decorative image]" : alt ? `[image: ${alt}]` : "[image: ⚠ no alt text]";
    const a = pv.querySelector("[data-link]"); a.textContent = link || "(empty link)";
    const b = pv.querySelector(".pv-btn"); b.style.background = color; b.style.color = "#fff";
    return results.filter(x => !x[0]).length;
  };
  ed.addEventListener("input", run);
  ed.addEventListener("submit", e => {
    e.preventDefault();
    const bad = run();
    $("#e-status").textContent = bad ? `Not published. Fix ${bad} issue${bad > 1 ? "s" : ""} in the checklist first.` : "Published. (Demo: nothing was saved.)";
  });
  run();
}
