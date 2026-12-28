const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Mobile navigation
const nav = $('#nav'), burger = $('.burger');
const setNav = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; };
burger.onclick = () => setNav(!nav.classList.contains('open'));
nav.onclick = e => e.target.matches('a') && setNav(false);
addEventListener('keydown', e => e.key === 'Escape' && setNav(false));

// Barbell plan builder: one plate per weekly session
const PLATES = ['#E3241B', '#1B56C4', '#F2B705', '#1E8F4E', '#EFEFEB'], SIZE = [88, 88, 88, 88, 62];
const PLANS = [
  ['Once a week', 'One coached class. Enough to build the habit and keep what you have.', 79],
  ['Twice a week', 'Where most beginners should start. Foundations plus one other class.', 139],
  ['Three a week', 'The point where strength moves steadily. Includes a monthly check-in with your coach.', 185],
  ['Four a week', 'Two lifting days and two conditioning days, planned around each other.', 219],
  ['Unlimited', 'Every class on the timetable, plus open gym whenever the lights are on.', 245]
];
let n = 3;
function drawBar(added) {
  $$('.stack').forEach(s => { s.innerHTML = PLATES.slice(0, n).map((c, i) => `<i class="pl${added && i === n - 1 ? ' in' : ''}" style="--c:${c};height:${SIZE[i]}%"></i>`).join(''); });
  const [name, desc, price] = PLANS[n - 1];
  $('#count').textContent = n === 5 ? '5 or more a week' : `${n} session${n > 1 ? 's' : ''} a week`;
  $('#pname').textContent = name; $('#pdesc').textContent = desc; $('#pprice').textContent = '$' + price;
  $('#pper').textContent = n < 5 ? `About $${Math.round(price / (n * 4.33))} a session` : 'Best value from five sessions up';
  $('#less').disabled = n === 1; $('#more').disabled = n === 5; $('#fs').selectedIndex = n - 1;
}
$('#more').onclick = () => { n++; drawBar(true); }; $('#less').onclick = () => { n--; drawBar(); };
drawBar();

// Timetable
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COL = { Foundations: '#1E8F4E', Engine: '#F2B705', 'Barbell Club': '#1B56C4' };
const A = [['6:00', 'Engine', 'Marcus'], ['7:15', 'Barbell Club', 'Dana'], ['12:15', 'Foundations', 'Iris'], ['17:30', 'Barbell Club', 'Dana'], ['18:45', 'Foundations', 'Iris']];
const B = [['6:00', 'Barbell Club', 'Dana'], ['7:15', 'Foundations', 'Iris'], ['12:15', 'Engine', 'Marcus'], ['18:00', 'Engine', 'Marcus'], ['19:00', 'Barbell Club', 'Dana']];
const WEEK = { Mon: A, Tue: B, Wed: A, Thu: B, Fri: A.slice(0, 4), Sat: [['9:00', 'Barbell Club', 'Dana'], ['10:30', 'Foundations', 'Iris'], ['12:00', 'Engine', 'Marcus']], Sun: [['10:00', 'Engine', 'Marcus']] };
let day = DAYS[(new Date().getDay() + 6) % 7], filter = 'all'; const held = new Set();
$('.days').innerHTML = DAYS.map(d => `<button role="tab" data-d="${d}">${d}</button>`).join('');
function drawSlots() {
  $$('.days button').forEach(b => b.setAttribute('aria-selected', b.dataset.d === day));
  const rows = WEEK[day].filter(r => filter === 'all' || r[1] === filter);
  $('#slots').innerHTML = rows.length ? rows.map(([t, c, who]) => { const id = day + t; return `<div class="slot"><time>${t}</time><i style="--c:${COL[c]}"></i><b>${c}</b><span>with ${who}</span><button data-id="${id}" class="${held.has(id) ? 'on' : ''}" aria-pressed="${held.has(id)}">${held.has(id) ? 'Held' : 'Hold a spot'}</button></div>`; }).join('') : `<p class="empty">No ${filter} on ${day}. Try another day.</p>`;
}
$('.days').onclick = e => { if (e.target.dataset.d) { day = e.target.dataset.d; drawSlots(); } };
$('.filters').onclick = e => { if (!e.target.dataset.f) return; filter = e.target.dataset.f; $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); drawSlots(); };
$('#slots').onclick = e => { const id = e.target.dataset.id; if (!id) return; held.has(id) ? held.delete(id) : held.add(id); drawSlots(); $(`[data-id="${id}"]`).focus(); };
drawSlots();

// Consultation form (front-end only in this concept)
$('#form').onsubmit = e => {
  e.preventDefault(); const f = e.target, bad = $$('input', f).filter(i => { const no = !i.checkValidity(); i.classList.toggle('bad', no); i.setAttribute('aria-invalid', no); return no; });
  if (bad.length) { $('.msg').textContent = 'Please add your name and a valid email so a coach can reply.'; bad[0].focus(); return; }
  $('.msg').textContent = `Thanks, ${f.name.value.trim().split(' ')[0]}. On a live site this request would reach the coaching team now. This is a concept, so nothing was sent.`; f.querySelector('button').disabled = true;
};

// Sticky mobile CTA appears after the hero and hides at the form
let past = false, atForm = false; const stick = $('.stick'), upd = () => stick.classList.toggle('show', past && !atForm);
new IntersectionObserver(([x]) => { past = !x.isIntersecting && x.boundingClientRect.top < 0; upd(); }).observe($('.hero'));
new IntersectionObserver(([x]) => { atForm = x.isIntersecting; upd(); }).observe($('#start'));
