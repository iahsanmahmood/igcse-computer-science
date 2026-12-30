/* Key terms: the flash cards and the list. Known cards are kept in this browser. */
(() => {
  const $ = i => document.getElementById(i), T = cs.D.terms, K = 'cs0478:terms', paper = t => t[2].some(c => ($('dp').value === '1') === (parseInt(c) < 7));
  let know = new Set(cs.get(K, [])), line = [], now = null;
  const pool = () => T.filter(t => !$('dp').value || paper(t));
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  const card = $('card');
  const show = () => {
    const p = pool(), k = p.filter(t => know.has(t[0])).length;
    $('got').textContent = `You know ${k} of ${p.length}`; $('fill').style.width = 100 * k / p.length + '%';
    now = line[0]; card.setAttribute('aria-expanded', 'false'); $('yes').disabled = $('no').disabled = !now;
    $('ct').textContent = now ? now[0] : 'You know them all'; card.querySelector('small').textContent = now ? 'Say the meaning, then press the card' : 'Start again to practise once more';
    setTimeout(() => { $('cn').textContent = now ? now[0] : ''; $('cd').innerHTML = now ? now[1] : '' }, cs.still.matches ? 0 : 200);
  };
  const deal = () => { line = mix(pool().filter(t => !know.has(t[0]))); show() };
  const flip = () => { if (now) card.setAttribute('aria-expanded', String(card.getAttribute('aria-expanded') !== 'true')) };
  card.addEventListener('click', flip);
  $('yes').addEventListener('click', () => { know.add(now[0]); cs.put(K, [...know]); line.shift(); cs.burst($('yes')); show() });
  $('no').addEventListener('click', () => { line.splice(Math.min(6, line.length), 0, line.shift()); show() });   // it comes back a few cards later
  $('dp').addEventListener('change', deal);
  $('again').addEventListener('click', () => { pool().forEach(t => know.delete(t[0])); cs.put(K, [...know]); deal() });
  deal();

  const q = $('q'), p = $('p'), R = [...document.querySelectorAll('.t')];
  const go = () => {
    const s = q.value.trim().toLowerCase(); let k = 0;
    R.forEach(t => { const on = (!s || t.dataset.s.includes(s)) && (!p.value || t.dataset.p.includes(p.value)); t.hidden = !on; k += on });
    document.querySelectorAll('.let').forEach(l => l.hidden = !l.querySelector('.t:not([hidden])'));
    $('n').textContent = k ? `${k} ${k === 1 ? 'term' : 'terms'}. The number opens the unit that explains the term.` : 'No terms match that search. Try a shorter word.';
  };
  q.addEventListener('input', go); p.addEventListener('change', go); go();
})();
