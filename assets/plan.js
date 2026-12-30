/* Exam countdown and revision plan. Used by plan.html and the home page. */
const csPlan = (() => {
  const KE = 'cs0478:exam', KD = 'cs0478:done', DAY = 864e5;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  const day = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null };
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) };
  const gap = (a, b) => Math.round((b - a) / DAY);
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const show = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Blocks of 7 days from today (or single days when an exam is less than 3 weeks away). The last quarter, at most 14 days, is kept for past papers. */
  function make(units) {
    const e = get(KE, {}), done = new Set(get(KD, [])), t = today();
    const ex = [1, 2].map(n => { const d = day(e[n]); return d && gap(t, d) > 0 ? { n, d, left: gap(t, d), units: units.filter(u => (u[2] < 7 ? 1 : 2) === n && !done.has(u[0])) } : null }).filter(Boolean);
    if (!ex.length) return { ex, blocks: [] };
    const step = Math.min(...ex.map(x => x.left)) < 21 ? 1 : 7, blocks = [];
    const at = i => blocks[i] = blocks[i] || { from: add(t, i * step), to: add(t, i * step + step - 1), units: [], tasks: [] };
    ex.forEach(x => {
      const n = Math.max(1, Math.ceil(x.left / step)), keep = n > 1 ? Math.max(1, Math.min(Math.round(14 / step), Math.floor(n / 4))) : 0, use = n - keep;
      x.units.forEach((u, i) => at(Math.floor(i * use / x.units.length)).units.push(u));
      for (let i = x.units.length ? use : 0; i < n; i++) at(i).tasks.push(`Paper ${x.n}: past papers, and the written questions that you found hard`);
      const last = at(n - 1); (last.exam = last.exam || []).push(`Paper ${x.n} exam: ${show(x.d)}`);
    });
    for (let i = 0; i < blocks.length; i++) at(i);
    blocks.forEach(b => { if (step === 1) b.to = b.from; });
    return { ex, blocks, step };
  }
  const name = (b, i, s) => s === 1 ? (i ? show(b.from) : 'Today') : (i ? `${show(b.from)} to ${show(b.to)}` : `This week, to ${show(b.to)}`);
  function page(units) {
    const $ = i => document.getElementById(i), draw = () => {
      const e = get(KE, {}), t = today();
      [1, 2].forEach(n => { const d = day(e[n]), k = d && gap(t, d); $('c' + n).innerHTML = !d ? '<span class="sub">No date yet</span>' : k > 0 ? `<b>${k}</b> ${k === 1 ? 'day' : 'days'} to go` : k === 0 ? '<b>Today</b> Good luck!' : '<span class="sub">This date has passed</span>' });
      const p = make(units), left = p.ex.reduce((a, x) => a + x.units.length, 0);
      $('say').textContent = !p.ex.length ? 'Enter at least one date to see your plan.' : left ? `${left} ${left === 1 ? 'unit' : 'units'} left. Tick Done when you finish a unit, and the plan changes.` : 'Every unit is finished. Use the time for past papers.';
      $('plan').innerHTML = p.blocks.map((b, i) => b.units.length || b.tasks.length || b.exam ? `<section class="week${i ? '' : ' now'}"><h3>${name(b, i, p.step)}</h3>`
        + (b.units.length ? `<ul>${b.units.map(u => { const c = CS_DATA.topics.find(x => x.n === u[2]); return `<li><a href="notes/${u[0]}.html"><b style="background:${c.c};color:${c.f}">${u[0]}</b><span>${esc(u[1])}</span></a><button type="button" class="cs-sw" role="switch" aria-checked="false" data-c="${u[0]}" aria-label="${u[0]} finished"></button></li>` }).join('')}</ul>` : '')
        + b.tasks.map(x => `<p>${x}</p>`).join('') + (b.exam || []).map(x => `<p class="big">${x}</p>`).join('') + '</section>' : '').join('');
    };
    const e = get(KE, {});
    [1, 2].forEach(n => { $('d' + n).value = e[n] || ''; $('d' + n).addEventListener('change', x => { const o = get(KE, {}); if (x.target.value) o[n] = x.target.value; else delete o[n]; put(KE, o); draw() }) });
    $('plan').addEventListener('click', x => { const b = x.target.closest('.cs-sw'); if (!b) return; b.setAttribute('aria-checked', 'true'); cs.flip(b.dataset.c, b); setTimeout(draw, 650) });
    addEventListener('pageshow', draw); draw();
  }
  return { make, page };
})();
