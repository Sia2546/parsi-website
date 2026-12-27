// The working month on the first page. Dates come from the browser's own
// Persian calendar; nothing is sent or stored.
(() => {
  const box = document.querySelector('.cal'), fa = document.documentElement.lang === 'fa';
  const L = JSON.parse(box.dataset.words), $ = q => box.querySelector(q);
  const fmt = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC'});
  const persian = d => {
    const p = Object.fromEntries(fmt.formatToParts(d).map(x => [x.type, parseInt(x.value)]));
    return {y: p.year ?? p.relatedYear, m: p.month, d: p.day};
  };
  const plus = (d, n) => new Date(+d + n * 864e5);
  const P = n => String(n).replace(/\d/g, x => '۰۱۲۳۴۵۶۷۸۹'[x]), N = n => fa ? P(n) : String(n);
  const greg = (d, o) => new Intl.DateTimeFormat(fa ? 'fa-u-ca-gregory' : 'en-GB', {timeZone: 'UTC', ...o}).format(d);
  const today = () => { const t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12)); };
  let now = today(), chosen = now, first = start(now), era = 1180;

  function start(d) { return plus(d, 1 - persian(d).d); }
  const year = y => y + era;

  function draw(focus) {
    const c = persian(chosen), f = persian(first), days = [];
    for (let d = first; persian(d).m === f.m; d = plus(d, 1)) days.push(d);
    $('.num').textContent = P(c.d);
    $('.month').textContent = `${L.fa[c.m - 1]} ${P(year(c.y))}`;
    $('.week').textContent = L.week[(chosen.getUTCDay() + 1) % 7];
    $('.latin').textContent = fa ? '' : `${c.d} ${L.en[c.m - 1]} ${year(c.y)}`;
    $('.greg').textContent = greg(chosen, {day: 'numeric', month: 'long', year: 'numeric'});
    $('.title').textContent = `${L.fa[f.m - 1]} ${P(year(f.y))}`;
    const lead = (first.getUTCDay() + 1) % 7, body = $('tbody');
    body.textContent = '';
    for (let i = 0; i < Math.ceil((lead + days.length) / 7) * 7; i++) {
      if (i % 7 === 0) body.insertRow();
      const cell = body.lastChild.insertCell(), d = days[i - lead];
      if (!d) continue;
      const b = document.createElement('button'), s = document.createElement('small'), g = d.getUTCDate();
      b.append(P(persian(d).d), s);
      s.textContent = g === 1 ? greg(d, {day: 'numeric', month: 'short'}) : N(g);
      b.setAttribute('aria-pressed', +d === +chosen);
      b.setAttribute('aria-label', `${persian(d).d} ${(fa ? L.fa : L.en)[f.m - 1]}, ${greg(d, {day: 'numeric', month: 'long'})}`);
      if (+d === +now) b.className = 'now';
      b.onclick = () => { chosen = d; draw(true); };
      cell.append(b);
    }
    if (focus) body.querySelector('[aria-pressed=true]')?.focus();
  }
  $('.back').onclick = () => { first = start(plus(first, -1)); draw(); };
  $('.next').onclick = () => { first = start(plus(first, 32)); draw(); };
  $('.today').onclick = () => { chosen = now = today(); first = start(now); draw(); };
  for (const group of box.querySelectorAll('.pick div')) group.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const x of group.children) x.setAttribute('aria-pressed', x === b);
    if (b.dataset.era) era = +b.dataset.era;
    else box.classList.toggle('solo', b.dataset.solo === '1');
    draw();
  };
  draw();
})();
