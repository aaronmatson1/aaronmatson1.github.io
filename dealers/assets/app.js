(() => {
  const $ = s => document.querySelector(s), cars = JSON.parse($('#data').textContent), dlg = $('#dlg');
  const fail = im => im.closest('.ph')?.classList.add('gone');
  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') fail(e.target); }, true);
  document.querySelectorAll('img').forEach(im => { if (im.getAttribute('src') && im.complete && !im.naturalWidth) fail(im); });

  function show(i) {
    const c = cars[i]; if (!c) return;
    const im = $('#d-img'); im.closest('.ph').classList.remove('gone'); im.src = c.photo; im.alt = c.name;
    $('#d-name').textContent = c.name; $('#d-price').textContent = c.price; $('#d-src').href = c.url;
    const spec = $('#d-spec'); spec.replaceChildren();
    for (const [k, v] of [['Mileage', c.miles + ' miles'], ['Drivetrain', c.drivetrain], ['Engine', c.engine], ['VIN', c.vin]]) {
      if (!v) continue;
      const box = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v; box.append(dt, dd); spec.append(box);
    }
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  const fromHash = () => { const m = location.hash.match(/^#car-(\d+)$/); if (m) show(m[1] - 1); else if (dlg.open) dlg.close(); };
  addEventListener('hashchange', fromHash);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-car]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); show(+a.dataset.car); history.replaceState(null, '', a.hash);
  });
  dlg.addEventListener('close', () => { if (/^#car-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
  fromHash();

  const list = $('#list'), original = [...list.children];
  $('#sort').addEventListener('change', e => {
    const k = e.target.value, s = k === 'year' ? -1 : 1;
    list.append(...(k ? [...original].sort((a, b) => s * (a.dataset[k] - b.dataset[k])) : original));
  });

  document.querySelectorAll('form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); f.reset();
    const n = f.querySelector('.note'); n.setAttribute('role', 'status'); n.classList.add('ok');
    n.textContent = 'Concept only: nothing was sent. ' + f.dataset.done;
  }));
  const day = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/Denver' }).format(new Date());
  document.querySelectorAll('[data-day]').forEach(r => { if (r.cells[0].textContent === day) r.className = 'today'; });
})();
