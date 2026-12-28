const f = document.getElementById('bf'), m = f.querySelector('.msg');
f.onsubmit = e => {
  e.preventDefault(); const bad = [...f.querySelectorAll('[required]')].filter(i => { const no = !i.value.trim(); i.classList.toggle('bad', no); return no; });
  if (bad.length) { m.textContent = 'Please fill in your name, phone and when you would like to come.'; bad[0].focus(); return; }
  m.textContent = 'Thank you. On a live site this would reach the restaurant now. This is a concept, so nothing was sent.';
};
