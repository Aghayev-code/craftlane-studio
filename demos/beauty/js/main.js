const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = [
  { n: 'First Reading', w: 'Meeting your skin properly', m: 45, p: 95, i: 1, d: 'A close look under good light, a gentle cleanse, and a plan written in plain words. Start here if you have never had a facial or your last one made things worse.', x: ['Double cleanse', 'Skin analysis', 'Barrier-calming mask', 'Written home plan'] },
  { n: 'The Long Facial', w: 'Dry, tight, overworked', m: 90, p: 210, i: 2, d: 'Ninety slow minutes of cleansing, massage and layered hydration. No machines and no talking unless you want to.', x: ['Enzyme exfoliation', 'Forty minutes of face and neck massage', 'Hydrating mask', 'Oil finish'] },
  { n: 'Quiet Skin', w: 'Redness and reactivity', m: 60, p: 165, i: 3, d: 'Cool tools, few ingredients and light pressure. For skin that argues with everything you put on it.', x: ['Patch check on arrival', 'Cryo globes', 'Fragrance-free mask', 'LED light'] },
  { n: 'Clear Out', w: 'Congestion and breakouts', m: 60, p: 170, i: 4, d: 'Steam, careful extractions and a salicylic mask. We stop before your skin gets cross.', x: ['Steam and soften', 'Manual extractions', 'Salicylic mask', 'Aftercare for three days'] },
  { n: 'Half-Hour Polish', w: 'Tired, dull, short on time', m: 30, p: 85, i: 5, d: 'A lactic peel and a cold mask in your lunch break. You can go straight back to work.', x: ['Cleanse', 'Lactic peel, 10%', 'Cold gel mask', 'SPF'] }
];
$('#tlist').innerHTML = T.map((t, i) => `<li><button data-i="${i}" aria-haspopup="dialog"><b>${t.n}</b><span>${t.w}</span><span>${t.m} min</span><span>$${t.p}</span></button></li>`).join('');
$('#tsel').innerHTML = T.map(t => `<option>${t.n}, ${t.m} min</option>`).join('') + '<option>Not sure yet</option>';
// Hover image follows the pointer on desktop
const fl = $('.float'); $$('#tlist button').forEach(b => { b.onpointerenter = e => { if (e.pointerType !== 'mouse') return; $('img', fl).src = `img/t-${T[b.dataset.i].i}.jpg`; fl.classList.add('on'); }; b.onpointerleave = () => fl.classList.remove('on'); });
$('#tlist').onpointermove = e => { fl.style.transform = `translate(${Math.min(innerWidth - 280, e.clientX + 30)}px,${Math.max(10, e.clientY - 180)}px)`; };
const dlg = $('#dlg'), choose = i => { $('#tsel').selectedIndex = i; dlg.open && dlg.close(); $('#visit').scrollIntoView(); };
$('#tlist').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = T[b.dataset.i]; fl.classList.remove('on'); $('#dc').innerHTML = `<img src="img/t-${t.i}.jpg" alt=""><div><h3>${t.n}</h3><p>${t.d}</p><ul>${t.x.map(k => `<li>${k}</li>`).join('')}</ul><p>${t.m} minutes, $${t.p}</p><button class="cta" data-i="${b.dataset.i}">Request this</button></div>`; dlg.showModal(); };
dlg.onclick = e => { if (e.target === dlg || e.target.matches('.x')) dlg.close(); if (e.target.matches('.cta')) choose(+e.target.dataset.i); };
// Recommendation
const REC = { dry: [4, 1], red: [2, 2], clog: [3, 3], dull: [4, 1] }, WHY = { dry: 'Tight skin is usually thirsty and a little over-washed. ', red: 'Reactive skin wants less, done carefully. ', clog: 'Congestion clears best with patience and a light hand. ', dull: 'Dull skin often needs one good polish and more sleep. ' };
function rec() { const f = $('[name=feel]:checked').value, l = $('[name=time]:checked').value === 'l', i = REC[f][+l], t = T[i]; $('#ans').innerHTML = `<h3>${t.n}</h3><p>${WHY[f]}${t.d}</p><p class="pr">${t.m} minutes, $${t.p}</p><button class="cta" type="button">Request this</button>`; $('#ans .cta').onclick = () => choose(i); }
$('.rd').onchange = rec; rec();
// Next open days, Tuesday to Saturday
const ds = []; for (let i = 1; ds.length < 6; i++) { const d = new Date(Date.now() + i * 864e5); if (d.getDay() > 1) ds.push(d); }
$('#dates').innerHTML = ds.map((d, i) => { const l = d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }); return `<label><input type="radio" name="day" value="${l}" ${i ? '' : 'checked'}><span>${l}</span></label>`; }).join('');
$('#vf').onsubmit = e => { e.preventDefault(); const f = e.target, bad = $$('[required]', f).filter(i => { const no = !i.checkValidity(); i.classList.toggle('bad', no); i.setAttribute('aria-invalid', no); return no; }), m = $('.msg', f); if (bad.length) { m.textContent = 'Please add your name and a valid email so Mira can reply.'; bad[0].focus(); return; }
  m.textContent = `Thank you, ${f.name.value.trim().split(' ')[0]}. You asked for ${f.t.value.split(',')[0]} on ${f.day.value}, ${f.part.value}. This is a concept site, so nothing was sent.`; $('.cta', f).disabled = true; };
