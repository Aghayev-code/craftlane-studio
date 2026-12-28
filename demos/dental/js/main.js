const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const burger = $('.burger'), nav = $('#nav'), setNav = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Close' : 'Menu'; };
burger.onclick = () => setNav(!nav.classList.contains('open')); nav.onclick = e => e.target.matches('a') && setNav(false);
// Reason-for-visit guide
const WHY = [
  ['I have not been in years', 'New patient visit', 'You will not get a lecture. We look, take photos, and tell you what matters now and what can wait.', '60 minutes', '$185, x-rays included'],
  ['Something hurts', 'Same-day assessment', 'We keep two slots open each day for pain. We find the cause first and settle it if we can.', '30 minutes', '$95, taken off any treatment'],
  ['I want a check and clean', 'Exam and hygiene', 'The regular visit. A full check with the dentist, then an unhurried clean with our hygienist.', '60 minutes', '$210'],
  ['A tooth is broken or missing', 'Restoration consult', 'We go through fillings, crowns, bridges and implants, with drawings, costs and how long each one lasts.', '45 minutes', '$120, taken off any treatment'],
  ['I do not like my smile', 'Cosmetic consult', 'Bring a photo if it helps. We start with the smallest change that would make you happy.', '45 minutes', '$120, taken off any treatment'],
  ['I am bringing my child', 'First visit for kids', 'A ride in the chair, a count of the teeth, and a sticker. Treatment only if it is needed.', '30 minutes', '$75']
];
$('#why').innerHTML = WHY.map((w, i) => `<li role="presentation"><button role="tab" data-i="${i}">${w[0]}</button></li>`).join('');
$('#rs').innerHTML = WHY.map(w => `<option>${w[1]}</option>`).join('');
const show = i => { const [, t, d, m, f] = WHY[i]; $$('#why button').forEach((b, k) => b.setAttribute('aria-selected', k === i)); $('#card').innerHTML = `<h3>${t}</h3><p>${d}</p><dl><dt>Time</dt><dd>${m}</dd><dt>Fee</dt><dd>${f}</dd></dl><a class="btn" href="#request">Request this visit</a>`; $('#card .btn').onclick = () => { $('#rs').selectedIndex = i; }; };
$('#why').onclick = e => e.target.dataset.i && show(+e.target.dataset.i); show(0);
$('#why').onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = $$('#why button'), n = (b.indexOf(document.activeElement) + d + b.length) % b.length; b[n].focus(); show(n); };
// Fee finder
const FEES = [['New patient exam with x-rays', '60 min', '$185'], ['Exam and hygiene clean', '60 min', '$210'], ['White filling, one surface', '40 min', '$190'], ['White filling, three surfaces', '60 min', '$290'], ['Porcelain crown', '2 visits', '$1,350'], ['Root canal, front tooth', '75 min', '$820'], ['Simple extraction', '40 min', '$210'], ['Implant with crown', '4 to 6 months', 'from $4,200'], ['Whitening trays for home', '2 visits', '$380'], ['Night guard', '2 visits', '$520']];
const fees = q => { const L = FEES.filter(f => f[0].toLowerCase().includes(q.toLowerCase())); $('#ft').innerHTML = L.length ? L.map(([a, b, c]) => `<tr><td>${q ? a.replace(new RegExp(q.replace(/[^\w ]/g, ''), 'i'), m => m ? `<mark>${m}</mark>` : '') : a}</td><td>${b}</td><td>${c}</td></tr>`).join('') : '<tr><td colspan="3">Not listed here. Call us and we will give you a figure.</td></tr>'; };
$('#q').oninput = e => fees(e.target.value.trim()); fees('');
// Hours
const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], H = [null, [8, 17], [8, 17], [10, 19], [8, 17], [8, 15], [9, 13]], f = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`, n = new Date(), d = n.getDay(), t = n.getHours() + n.getMinutes() / 60;
$('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(k => `<tr class="${k === d ? 'today' : ''}"><td>${D[k]}</td><td>${H[k] ? `${f(H[k][0])} to ${f(H[k][1])}` : 'Closed'}</td></tr>`).join('');
$('#open').textContent = H[d] && t >= H[d][0] && t < H[d][1] ? `Open today until ${f(H[d][1])}` : 'Closed right now. Requests are read first thing.';
$('#rf').onsubmit = e => { e.preventDefault(); const F = e.target, bad = $$('[required]', F).filter(i => { const no = !i.checkValidity(); i.classList.toggle('bad', no); i.setAttribute('aria-invalid', no); return no; }), m = $('.msg', F); if (bad.length) { m.textContent = 'We need your name and a phone number to call you back.'; bad[0].focus(); return; }
  m.textContent = `Thank you, ${F.name.value.trim().split(' ')[0]}. ${F.why.value} with ${F.who.value}${F.nerv.checked ? ', with extra time' : ''}. This is a concept site, so nothing was sent.`; $('.btn', F).disabled = true; };
