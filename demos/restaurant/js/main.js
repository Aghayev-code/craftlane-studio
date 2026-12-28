const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Hours in 24h decimals; index 0 = Sunday
const HOURS = [[12, 16], null, [17.5, 23], [17.5, 23], [17.5, 23], [17.5, 23.5], [12, 23.5]];
const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hm = h => { const m = Math.round(h % 1 * 60), H = Math.floor(h); return `${H % 12 || 12}${m ? '.' + String(m).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };

const MENU = {
  'While you decide': [['Sourdough, cultured butter', 'Teo’s, baked this afternoon', 4.5, 'v'], ['Green olives, orange peel', '', 4, 'vg gf'], ['Fried chickpeas, smoked salt', '', 4, 'vg gf']],
  'Small': [['Roast squash, bitter leaves', 'Radicchio, red onion, pumpkin seeds', 9, 'vg gf'], ['Beetroot, whipped feta', 'Dill, hazelnuts', 8.5, 'v gf'], ['Mussels, cider, bacon', 'Bread for the bottom of the bowl', 11, ''], ['White beans on toast', 'Sage, lemon, a lot of oil', 8, 'vg']],
  'Bigger': [['Hand-cut tagliatelle, mushroom ragù', 'Hard cheese if you like it', 15, 'v'], ['Grilled salmon, greens', 'Lime, brown butter', 24, 'gf'], ['Pork chop, fennel, mustard', 'For one hungry person or two polite ones', 22, 'gf'], ['Green lentils, charred fennel', 'Salsa verde, burnt orange', 14.5, 'vg gf']],
  'After': [['Dark chocolate cake', 'Still warm, with cream', 8, 'v'], ['Poached pear, almond cake', '', 7.5, 'v'], ['One good cheese', 'Oatcakes, quince', 9, 'v'], ['Lemon sorbet, cold vodka', 'Or without', 7, 'vg gf']]
};
const LAB = { v: 'vegetarian', vg: 'vegan', gf: 'gluten free' };

if ($('#sheet')) {
  $('#sheet').innerHTML = Object.entries(MENU).map(([h, L]) => `<section><h2>${h}</h2><ul>${L.map(([n, d, p, t]) => `<li data-t="${t}"><b>${n}${t ? `<span class="tag">${t.split(' ').map(k => LAB[k]).join(', ')}</span>` : ''}</b><span>£${p % 1 ? p.toFixed(2) : p}</span>${d ? `<small>${d}</small>` : ''}</li>`).join('')}</ul></section>`).join('');
  const on = new Set();
  $('#diet').onclick = e => { const d = e.target.dataset.d; if (!d) return; on.has(d) ? on.delete(d) : on.add(d); e.target.setAttribute('aria-pressed', on.has(d)); let n = 0;
    $$('#sheet li').forEach(li => { const t = li.dataset.t.split(' '), ok = [...on].every(k => t.includes(k) || k === 'v' && t.includes('vg')); li.classList.toggle('off', !ok); n += ok; }); $('#dcount').textContent = on.size ? `${n} dishes fit` : ''; };
}

if ($('#bf')) {
  const now = new Date(), dow = now.getDay(), t = now.getHours() + now.getMinutes() / 60, h = HOURS[dow], openNow = h && t >= h[0] && t < h[1];
  const nx = [0, 1, 2, 3, 4, 5, 6].map(i => [(dow + i) % 7, i]).find(([d, i]) => HOURS[d] && (i || t < HOURS[d][0]));
  if ($('#now')) $('#now').textContent = openNow ? `Open now, until ${hm(h[1])}` : `Opens ${nx[1] === 0 ? 'today' : nx[1] === 1 ? 'tomorrow' : NAMES[nx[0]]} from ${hm(HOURS[nx[0]][0])}`;
  if ($('#hours')) $('#hours').innerHTML = [2, 3, 4, 5, 6, 0, 1].map(d => `<tr class="${d === dow ? 'today' : ''}"><td>${NAMES[d]}</td><td>${HOURS[d] ? HOURS[d].map(hm).join(' to ') : 'Closed'}</td></tr>`).join('');

  // Booking: days we are open, half-hour slots, last table 90 minutes before close
  const sel = { party: 2, day: null, time: null }, chip = (box, items, key) => { box.innerHTML = items.map(([v, l, off]) => `<button type="button" data-v="${v}" ${off ? 'disabled' : ''} aria-pressed="${String(sel[key]) === String(v)}">${l}</button>`).join(''); box.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; sel[key] = b.dataset.v; if (key !== 'time') sel.time = null; render(); }; };
  const days = []; for (let i = 0; days.length < 7; i++) { const d = new Date(now); d.setDate(d.getDate() + i); if (HOURS[d.getDay()] && !(i === 0 && t > HOURS[d.getDay()][1] - 2)) days.push(d); }
  const key = d => d.toDateString(); sel.day = key(days[0]);
  function render() {
    chip($('#party'), [1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, n]), 'party'); chip($('#days'), days.map(d => [key(d), `${NAMES[d.getDay()].slice(0, 3)}<small>${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}</small>`]), 'day');
    const d = new Date(sel.day), H = HOURS[d.getDay()], today = key(d) === key(now), s = []; for (let k = H[0]; k <= H[1] - 1.5; k += .5) if (!(k > 15 && k < 17.5)) s.push([k, hm(k), today && k < t + .5]); chip($('#times'), s, 'time'); table();
  }
  // The table beside the form: one plate for each guest, and the light of the chosen hour
  const rt = $('#rt'), P = ['squash', 'pasta', 'salmon']; rt.insertAdjacentHTML('afterbegin', '<i class="cloth"></i><img class="vase" src="img/vase.webp" alt="" style="--w:27%;--a:0deg;--k:0px;--s:1">' + [...Array(8)].map((_, i) => `<img src="img/p-${P[i % 3]}.webp" alt="">`).join('') + '<i class="can"></i>');
  function table() { const n = +sel.party, R = rt.clientWidth, big = n < 5 ? 1.08 : n < 7 ? .98 : .86; $$('img:not(.vase)', rt).forEach((m, i) => { const on = i < n; m.style.cssText = `--w:25%;--a:${on ? 360 / n * i + 200 : 200}deg;--k:${R * (on ? .315 : .7)}px;--s:${on ? big : .6};opacity:${+on}`; }); const h = +sel.time; rt.dataset.n = n; rt.dataset.t = $('#book').dataset.t = h >= 20 ? 3 : h >= 17.5 ? 2 : 1; rt.dispatchEvent(new Event('laid')); }
  render(); addEventListener('resize', table);
  // One evening: the slider relights the room and can carry its hour into the booking form
  const hr = $('#hour'); if (hr) { const T = [[17.5, 'Low sun', 'The first bread comes out and the room smells of it. Quietest hour, best light.'], [18.5, 'The room fills', 'Somebody has opened the red. The bar is busy and nobody is in a hurry.'], [19.5, 'Candles', 'The sun is behind the rooftops. Everyone looks better than they did at lunch.'], [20.5, 'Late supper', 'Ros starts crossing things off the board. Order the salmon if it is still there.'], [21.5, 'Last plates', 'The ovens are cooling. There may be the end of a loaf in it for you.']], f = () => { const v = +hr.value, x = T.filter(q => q[0] <= v).pop(); $('#hh').textContent = hm(v); $('#ht').textContent = x[1]; $('#hp').textContent = x[2]; hr.setAttribute('aria-valuetext', `${hm(v)}, ${x[1]}`); hr.style.setProperty('--p', (v - hr.min) / (hr.max - hr.min) * 100 + '%'); $('#hb').textContent = `Book for ${hm(v)}`; }; hr.addEventListener('input', f); f();
    $('#hb').onclick = () => { const v = +hr.value, d = days.find(q => { const H = HOURS[q.getDay()]; return v >= H[0] && v <= H[1] - 1.5 && !(key(q) === key(now) && v < t + .5); }); if (d) { sel.day = key(d); sel.time = String(v); render(); } }; }
  $('#bf').onsubmit = e => { e.preventDefault(); const f = e.target, m = $('.msg', f), bad = $$('[required]', f).filter(i => { const no = !i.value.trim(); i.classList.toggle('bad', no); return no; });
    if (!sel.time) { m.textContent = 'Pick a time first.'; $('#times button:not(:disabled)')?.focus(); return; } if (bad.length) { m.textContent = 'We need a name and a phone number to hold the table.'; bad[0].focus(); return; }
    m.textContent = `Table for ${sel.party}, ${new Date(sel.day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${hm(+sel.time)}. On a live site this would reach the restaurant now. This is a concept, so nothing was sent.`; };
}

if ($('#gal')) {
  const lb = $('#lb'), ims = $$('#gal img'); let i = 0; const show = n => { i = (n + ims.length) % ims.length; $('img', lb).src = ims[i].src; $('img', lb).alt = ims[i].alt; $('p', lb).textContent = ims[i].alt; };
  $('#gal').onclick = e => { const b = e.target.closest('button'); if (b && !$('#gal').dataset.moved) { show(+b.dataset.i); lb.showModal(); } };
  lb.onclick = e => { if (e.target === lb) return lb.close(); const g = e.target.dataset.g; if (g) +g ? show(i + +g) : lb.close(); };
  lb.onkeydown = e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); };
}
