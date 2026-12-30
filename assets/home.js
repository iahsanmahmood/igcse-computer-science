/* Home page: the binary machine, the topic keys, the countdown and the term card. */
(() => {
  const $ = i => document.getElementById(i), D = cs.D, KL = 'cs0478:last', KE = 'cs0478:exam';
  /* ---- the machine */
  const V = [128, 64, 32, 16, 8, 4, 2, 1], box = $('bits');
  box.innerHTML = V.map((v, i) => (i === 4 ? '<span></span>' : '') + `<button type="button" class="bit ${i < 4 ? 'hi' : 'lo'}" role="switch" aria-checked="false" aria-label="${v}"><i></i><span>${v}</span><u></u></button>`).join('');
  const B = [...box.querySelectorAll('.bit')], bag = [156, 45, 200, 77, 255, 91, 16, 130, 63, 184, 101, 240, 37, 119];
  let goal = 78, made = 0, at = 0;
  const val = () => B.reduce((n, b, i) => n + (b.getAttribute('aria-checked') === 'true' ? V[i] : 0), 0);
  const set = n => B.forEach((b, i) => b.setAttribute('aria-checked', String(!!(n & V[i]))));
  const char = n => n === 32 ? '<small>space</small>' : n > 32 && n < 127 ? cs.esc(String.fromCharCode(n)) : '<small>none</small>';
  const show = () => { const n = val(), h = n.toString(16).toUpperCase().padStart(2, '0'); $('rD').textContent = n; $('rH').innerHTML = `<span class="hi">${h[0]}</span><span class="lo">${h[1]}</span>`; $('rC').innerHTML = char(n) };
  const ask = () => { $('goal').innerHTML = `Make <b>${goal}</b>` };
  B.forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true')); show();
    if (val() !== goal) return ask();
    made++; const on = V.filter((v, i) => goal & v);
    $('goal').innerHTML = `Yes. ${on.length > 1 ? on.join(' + ') + ' = ' : ''}<b>${goal}</b>${made > 1 ? `, and that is ${made} in a row` : ''}`;
    cs.burst(b);
  }));
  $('next').addEventListener('click', () => { if (val() !== goal) made = 0; goal = bag[at++ % bag.length]; set(0); show(); ask() });
  ask(); show();

  /* ---- topics */
  const units = t => D.units.filter(u => u[2] === t), key = t => `<button type="button" class="tk" role="tab" id="k-${t.n}" aria-label="Topic ${t.n}, ${cs.esc(t.name)}" aria-controls="panel" style="--c:${t.c};--f:${t.f}"><b>${t.n}</b><span class="nm">${t.s}</span><span class="reg"></span></button>`;
  $('k1').innerHTML = D.topics.filter(t => t.n < 7).map(key).join(''); $('k2').innerHTML = D.topics.filter(t => t.n > 6).map(key).join('');
  let open = 0;
  const paint = () => {
    const d = cs.done(), n = D.units.filter(u => d.has(u[0])).length;
    D.topics.forEach(t => { const u = units(t.n), k = u.filter(x => d.has(x[0])).length; $('k-' + t.n).querySelector('.reg').textContent = k ? `${k} of ${u.length} done` : `${u.length} units` });
    $('count').textContent = n === D.units.length ? 'All units done. Well done!' : n ? `${n} of ${D.units.length} units done` : 'Tick Done when you finish a unit';
    const us = units(open), k = us.filter(u => d.has(u[0])).length; $('on').textContent = k === us.length ? 'All units done' : `${k} of ${us.length} units done`;
    $('panel').querySelectorAll('.cs-sw').forEach(b => b.setAttribute('aria-checked', String(d.has(b.dataset.c))));
  };
  const fill = t => {
    open = t.n; const p = $('panel'); p.style.setProperty('--c', t.c); p.style.setProperty('--f', t.f); p.setAttribute('aria-labelledby', 'k-' + t.n);
    p.innerHTML = `<div class="about"><h3>${cs.esc(t.name)}</h3><p id="on"></p>${t.svg}</div><ul class="us">${units(t.n).map(u => `<li><a href="notes/${u[0]}.html"><b>${u[0]}</b><span>${cs.esc(u[1])}</span></a><button type="button" class="cs-sw" role="switch" data-c="${u[0]}" aria-label="${u[0]} finished"></button></li>`).join('')}</ul>`;
    document.querySelectorAll('.tk').forEach(b => { const on = b.id === 'k-' + t.n; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1 });
    paint();
  };
  const go = (n, quiet) => { const t = cs.topic(n); if (!t || n === open) return; if (!quiet) try { history.replaceState(null, '', '#topic-' + n) } catch (e) {} fill(t); if (!quiet && !cs.still.matches) $('panel').animate([{ opacity: .3 }, { opacity: 1 }], { duration: 180 }) };
  document.querySelector('.keys').addEventListener('click', e => { const b = e.target.closest('.tk'); if (!b) return; go(+b.id.slice(2)); if (matchMedia('(max-width:640px)').matches) $('panel').scrollIntoView() });   // on a phone the units are below the keys
  document.querySelector('.keys').addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); const n = (open - 1 + s + 10) % 10 + 1; go(n); $('k-' + n).focus() } });
  $('panel').addEventListener('click', e => { const b = e.target.closest('.cs-sw'); if (b) { cs.flip(b.dataset.c, b); paint(); exam() } });
  const last = D.units.find(u => u[0] === cs.get(KL, '')), hash = () => +(/^#topic-(\d+)$/.exec(location.hash) || [])[1];
  const start = hash(); fill(cs.topic(start) || (last && cs.topic(last[2])) || D.topics[0]); if (start) $('panel').scrollIntoView();
  addEventListener('hashchange', () => { const n = hash(); if (n) { go(n, 1); $('panel').scrollIntoView() } });
  if (last) { const r = $('resume'); r.href = `notes/${last[0]}.html`; $('resumeC').textContent = last[0]; $('resumeT').textContent = last[1]; r.hidden = false }

  /* ---- countdown */
  const exam = () => {
    const e = cs.get(KE, {}), p = csPlan.make(D.units);
    [1, 2].forEach(n => { const x = p.ex.find(x => x.n === n); $('c' + n).innerHTML = x ? `<b>${x.left}</b> ${x.left === 1 ? 'day' : 'days'}` : e[n] ? 'This date has passed' : 'Choose the date below' });
    const now = p.blocks[0];
    $('exS').textContent = !p.ex.length ? 'Enter your exam dates and get a week-by-week plan.' : now && now.units.length ? `${p.step === 1 ? 'Today' : 'This week'}: ${now.units.map(u => u[0]).join(', ')}` : 'Every unit is finished. Use the time for past papers.';
  };
  [1, 2].forEach(n => { $('d' + n).value = cs.get(KE, {})[n] || ''; $('d' + n).addEventListener('change', x => { const o = cs.get(KE, {}); if (x.target.value) o[n] = x.target.value; else delete o[n]; cs.put(KE, o); exam() }) });
  exam(); addEventListener('pageshow', e => { if (e.persisted) { paint(); exam() } });

  /* ---- term card */
  let w = -1; const f = $('flip'), term = () => { let n; do n = Math.floor(Math.random() * D.terms.length); while (n === w); w = n; $('wT').textContent = D.terms[n][0]; $('wD').innerHTML = D.terms[n][1] };
  term(); f.addEventListener('click', () => f.setAttribute('aria-expanded', String(f.getAttribute('aria-expanded') !== 'true')));
  $('another').addEventListener('click', () => { const was = f.getAttribute('aria-expanded') === 'true'; f.setAttribute('aria-expanded', 'false'); setTimeout(term, was && !cs.still.matches ? 220 : 0) });
})();
