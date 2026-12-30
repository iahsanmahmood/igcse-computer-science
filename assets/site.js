/* The bar on every page: search (press /), menu, and which units are done. */
const cs = (() => {
  const here = document.currentScript.src.replace(/assets\/site\.js.*$/, '');
  const D = window.CS_DATA, KD = 'cs0478:done';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const topic = n => D.topics.find(t => t.n === n);
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild };
  const outside = d => d.addEventListener('click', e => { if (e.target === d) d.close() });

  /* search */
  let find, sel = 0;
  const build = () => {
    find = el(`<dialog class="cs" id="cs-find" aria-label="Search"><div class="top"><input type="search" placeholder="Try binary, SQL or cache" aria-label="Search units and key terms" autocomplete="off"><button type="button" class="cs-x" aria-label="Close">×</button></div><div class="res"></div></dialog>`);
    document.body.append(find); outside(find);
    const q = find.querySelector('input'), res = find.querySelector('.res');
    find.querySelector('.cs-x').onclick = () => find.close();
    const row = (href, b, c, f, t, s) => `<a href="${here}${href}"><b style="background:${c};color:${f}">${esc(b)}</b><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></a>`;
    const unit = u => { const t = topic(u[2]); return row(`notes/${u[0]}.html`, u[0], t.c, t.f, u[1]) };
    const mark = () => { const a = [...res.querySelectorAll('a')]; sel = Math.max(0, Math.min(sel, a.length - 1)); a.forEach((x, i) => x.classList.toggle('on', i === sel)); if (a[sel]) a[sel].scrollIntoView({ block: 'nearest' }) };
    const go = () => {
      const s = q.value.trim().toLowerCase(); sel = 0;
      const words = s.split(/\s+/);
      const us = D.units.filter(u => { const h = (u[0] + ' ' + u[1] + ' ' + topic(u[2]).name).toLowerCase(); return words.every(w => h.includes(w)) });
      const ts = s ? D.terms.filter(t => t[0].toLowerCase().includes(s)).sort((a, b) => a[0].toLowerCase().indexOf(s) - b[0].toLowerCase().indexOf(s)).slice(0, 12) : [];
      const uh = us.map(unit).join(''), th = ts.map(t => { const p = topic(parseInt(t[2][0])); return row(`notes/${t[2][0]}.html`, t[2][0], p.c, p.f, t[0], t[1].replace(/<[^>]+>/g, '')) }).join('');
      res.innerHTML = (uh ? `<h2>Units</h2>${uh}` : '') + (th ? `<h2>Key terms</h2>${th}` : '') || '<p>Nothing matches that. Try a shorter word.</p>';
      res.scrollTop = 0; mark();
    };
    q.addEventListener('input', go);
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel += e.key === 'ArrowDown' ? 1 : -1; mark() }
      if (e.key === 'Enter') { const a = res.querySelector('a.on'); if (a) a.click() }
    });
    find.go = go;
  };
  const search = () => { if (!find) build(); const q = find.querySelector('input'); q.value = ''; find.go(); find.showModal(); q.focus() };
  document.querySelectorAll('[data-cs-find]').forEach(b => b.addEventListener('click', search));
  addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const a = e.composedPath()[0]; if (a.matches && a.matches('input,textarea,select,[contenteditable]')) return;
    e.preventDefault(); if (!find || !find.open) search();
  });

  /* menu, for small screens */
  let menu;
  document.querySelectorAll('[data-cs-menu]').forEach(b => b.addEventListener('click', () => {
    if (!menu) {
      const rail = document.querySelector('#cs-rail ol');
      menu = el('<dialog class="cs" id="cs-menu" aria-label="Menu"><button type="button" class="cs-x" aria-label="Close">×</button><div class="main"></div></dialog>');
      document.querySelectorAll('#cs-bar nav a').forEach(a => menu.lastChild.append(a.cloneNode(true)));
      if (rail) { menu.append(el('<h2>In this unit</h2>')); rail.querySelectorAll('a').forEach(a => { const c = a.cloneNode(true); c.querySelector('i').remove(); menu.append(c) }) }
      document.body.append(menu); outside(menu);
      menu.querySelector('.cs-x').onclick = () => menu.close();
      menu.addEventListener('click', e => { if (e.target.closest('a')) menu.close() });
    }
    menu.showModal();
  }));

  /* a few bits fly up when an answer is right */
  const burst = from => {
    if (still.matches || !from.animate) return;
    const r = from.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const b = document.createElement('span'); b.className = 'bitfly'; b.textContent = i % 3 ? 1 : 0; b.setAttribute('aria-hidden', 'true');
      b.style.left = r.left + r.width / 2 - 14 + 'px'; b.style.top = r.top + r.height / 2 - 16 + 'px'; document.body.append(b);
      const a = Math.PI * (1.08 + .84 * i / 5), d = 90 + (i * 37 % 70), x = Math.cos(a) * d, y = Math.sin(a) * d;
      b.animate([{ transform: 'translate(0,0) scale(.4)' }, { transform: `translate(${x}px,${y}px) rotate(${x / 3}deg)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${x * 1.25}px,${y + 190}px) rotate(${x}deg)`, opacity: 0 }], { duration: 1000 + i * 25, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => b.remove();
    }
  };
  const flip = (code, from) => { const d = new Set(get(KD, [])), on = !d.has(code); on ? d.add(code) : d.delete(code); put(KD, [...d]); return on };
  return { D, get, put, esc, still, topic, el, search, burst, flip, done: () => new Set(get(KD, [])) };
})();
