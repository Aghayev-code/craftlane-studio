const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const burger = $('.burger'), nav = $('#nav');
const setNav = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => setNav(!nav.classList.contains('open')); nav.onclick = e => e.target.matches('a') && setNav(false);

// Hero: a fogged window the visitor squeegees clean
(() => {
  const c = $('#fog'), x = c.getContext('2d'), box = c.parentElement, again = $('#again');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null, touched = false, raf = 0;
  function fog() {
    const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2);
    c.width = r.width * d; c.height = r.height * d; x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'source-over';
    const g = x.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, 'rgba(214,232,246,.93)'); g.addColorStop(1, 'rgba(176,206,230,.9)');
    x.fillStyle = g; x.fillRect(0, 0, r.width, r.height);
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { const R = 1 + rnd() * 5, px = rnd() * r.width, py = rnd() * r.height; x.fillStyle = `rgba(255,255,255,${.25 + rnd() * .45})`; x.beginPath(); x.ellipse(px, py, R, R * 1.2, 0, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { const px = rnd() * r.width, py = rnd() * r.height * .6; x.lineWidth = 2 + rnd() * 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py + 60 + rnd() * 160); x.stroke(); }
    again.classList.remove('on'); last = null;
  }
  function wipe(px, py) {
    const w = Math.max(54, c.clientWidth * .075); x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [lw, a] of [[w * 2.5, .35], [w * 2, 1]]) { x.lineWidth = lw; x.strokeStyle = `rgba(0,0,0,${a})`; x.beginPath(); x.moveTo(...(last || [px, py])); x.lineTo(px, py + .1); x.stroke(); }
    last = [px, py]; again.classList.add('on');
  }
  // One demonstration pass so the idea is clear without instructions
  window.demoWipe = t => { const W = c.clientWidth, H = c.clientHeight, rows = 3, p = Math.min(t, .999) * rows, r = Math.floor(p), f = p - r; wipe(W * (.42 + .56 * (r % 2 ? 1 - f : f)), H * (.16 + r * .24)); };
  function auto() { const t0 = performance.now(); (function go(t) { const k = (t - t0) / 2600; if (touched || k >= 1) { last = null; return; } if (k > 0) demoWipe(k); raf = requestAnimationFrame(go); })(t0); }
  box.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !e.buttons) return; touched = true; const r = c.getBoundingClientRect(); wipe(e.clientX - r.left, e.clientY - r.top); });
  box.addEventListener('pointerleave', () => last = null); box.addEventListener('pointerup', () => last = null);
  again.onclick = e => { e.stopPropagation(); fog(); }; again.onpointermove = e => e.stopPropagation();
  fog(); if (calm) { for (let i = 0; i <= 60; i++) demoWipe(i / 60); } else if (!location.hash.includes('manual')) setTimeout(auto, 700);
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; fog(); } });
})();

// Quote builder
const st = { bed: 2, bath: 1 }, lim = { bed: [1, 6], bath: [1, 5] };
const OFF = { once: 0, month: .1, fort: .15, week: .2 }, LAB = { once: 'one visit', month: 'each month', fort: 'every 2 weeks', week: 'each week' };
function calc() {
  const kind = $('[name=kind]:checked').value, f = $('[name=freq]:checked').value, sq = +$('#sq').value, L = [];
  $('.qhome').hidden = kind !== 'home'; $('.qoffice').hidden = kind === 'home';
  Object.keys(st).forEach(k => { $('#' + k).textContent = st[k]; $(`[data-s=${k}][data-d="-1"]`).disabled = st[k] === lim[k][0]; $(`[data-s=${k}][data-d="1"]`).disabled = st[k] === lim[k][1]; });
  $('#sqo').textContent = sq.toLocaleString('en-US') + ' sq ft';
  let t = kind === 'home' ? 60 + st.bed * 24 + st.bath * 28 : 45 + sq * .07;
  L.push([kind === 'home' ? `${st.bed} bed, ${st.bath} bath` : `${sq.toLocaleString('en-US')} sq ft workplace`, t]);
  $$('.ext input:checked').forEach(i => { t += +i.value; L.push([i.dataset.n, +i.value]); });
  if (OFF[f]) { L.push([`${OFF[f] * 100}% repeat discount`, -t * OFF[f]]); t *= 1 - OFF[f]; }
  $('#amt').textContent = '$' + Math.round(t); $('#per').textContent = LAB[f];
  $('#lines').innerHTML = L.map(([a, b]) => `<li><span>${a}</span><span>${b < 0 ? '−' : ''}$${Math.round(Math.abs(b))}</span></li>`).join('');
}
$('.quote').addEventListener('click', e => { const { s, d } = e.target.dataset; if (s) { st[s] += +d; calc(); } });
$('.quote').addEventListener('input', calc);
$$('[data-kind]').forEach(a => a.addEventListener('click', () => { $(`[name=kind][value=${a.dataset.kind}]`).checked = true; calc(); }));
const tmr = new Date(Date.now() + 864e5).toISOString().slice(0, 10); $('[name=date]').min = tmr; calc();
$('#form').onsubmit = e => { e.preventDefault(); const f = e.target, bad = $$('input', f).filter(i => { const no = !i.checkValidity(); i.classList.toggle('bad', no); return no; }); const m = $('.msg');
  if (bad.length) { m.textContent = 'A few details are missing: ' + bad.map(b => ({ name: 'your name', reach: 'a way to reach you', zip: 'a 5-digit ZIP', date: 'a date' }[b.name])).join(', ') + '.'; bad[0].focus(); return; }
  m.textContent = `Thanks, ${f.name.value.trim().split(' ')[0]}. A live site would send this to the Tidewell team. This is a concept, so nothing was sent.`; $('button', f).disabled = true; };

// Room checklist
const ROOMS = { Kitchen: ['kitchen', ['Counters, hob and splashback degreased', 'Sink scrubbed and tap descaled', 'Cupboard fronts wiped', 'Microwave, inside and out', 'Floor vacuumed, then mopped']], Bathroom: ['bathroom', ['Shower glass and tiles descaled', 'Toilet cleaned top to base', 'Mirror polished, no streaks', 'Towels folded and replaced', 'Floor scrubbed at the edges too']], 'Living areas': ['living', ['Every reachable surface dusted', 'Cushions straightened', 'Glass and screens wiped', 'Under the sofa, yes', 'Rugs and floors vacuumed']], Bedrooms: ['bedroom', ['Beds made, or linen changed if left out', 'Bedside tables and lamps dusted', 'Mirrors polished', 'Bins emptied', 'Floors vacuumed to the corners']] };
const tabs = $('.tabs'); tabs.innerHTML = Object.keys(ROOMS).map(r => `<button role="tab">${r}</button>`).join('');
const show = r => { $$('button', tabs).forEach(b => b.setAttribute('aria-selected', b.textContent === r)); const [img, li] = ROOMS[r]; $('#rimg').src = `img/${img}.jpg`; $('#rimg').alt = r + ', cleaned'; $('#rlist').innerHTML = li.map(t => `<li>${t}</li>`).join(''); };
tabs.onclick = e => ROOMS[e.target.textContent] && show(e.target.textContent); show('Kitchen');

// Service area
const HOODS = { 'Travis Heights': '78704', 'Zilker': '78704', 'East Austin': '78702', 'Downtown': '78701', 'Hyde Park': '78751', 'Mueller': '78723', 'Clarksville': '78703', 'Tarrytown': '78703', 'North Loop': '78751', 'Allandale': '78757', 'Crestview': '78757', 'Barton Hills': '78704', 'Rosedale': '78756', 'Windsor Park': '78723', 'Montopolis': '78741' };
$('#hoods').innerHTML = Object.entries(HOODS).map(([n, z]) => `<span data-z="${z}">${n}</span>`).join('');
$('#zipf').onsubmit = e => { e.preventDefault(); const z = $('#zip').value.trim(), hit = $$('.hoods span').filter(s => { const h = s.dataset.z === z; s.classList.toggle('hit', h); return h; });
  $('#zmsg').textContent = !/^\d{5}$/.test(z) ? 'That needs to be five digits, like 78704.' : hit.length ? `Yes. We are in ${hit.map(h => h.textContent).slice(0, 2).join(' and ')} every week.` : 'Not yet. Call us and we will tell you if a route is planned.'; };
