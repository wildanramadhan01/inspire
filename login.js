// Halaman login prototipe: hanya validasi field wajib lalu pindah ke index.html (tidak ada cek password).
(function () {
  const tabs = document.querySelectorAll('[role="tab"]');
  const forms = { internal: document.getElementById('fInternal'), vendor: document.getElementById('fVendor') };

  function setTab(name) {
    tabs.forEach(t => {
      const on = t.dataset.tab === name;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    Object.entries(forms).forEach(([k, f]) => f.classList.toggle('hidden', k !== name));
  }

  function showErr(input, on) {
    input.classList.toggle('is-err', on);
    const msg = document.querySelector(`[data-err="${input.id}"]`);
    if (msg) msg.classList.toggle('hidden', !on);
  }

  // Validasi satu form; true jika semua field wajib terisi (dan email valid bila ada).
  function validate(form) {
    let ok = true;
    form.querySelectorAll('[data-required]').forEach(input => {
      let bad = !input.value.trim();
      if (!bad && input.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      showErr(input, bad);
      if (bad && ok) input.focus();
      if (bad) ok = false;
    });
    return ok;
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setTab(t.dataset.tab));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      setTab(next.dataset.tab);
      next.focus();
    });
  });

  // Tombol X: muncul hanya saat field terisi, mengosongkan field dan fokus kembali ke field.
  function syncClear(input) {
    const btn = document.querySelector(`[data-clear="${input.id}"]`);
    if (btn) btn.classList.toggle('hidden', !input.value);
  }
  document.querySelectorAll('[data-clear]').forEach(btn => {
    const input = document.getElementById(btn.dataset.clear);
    btn.addEventListener('click', () => { input.value = ''; syncClear(input); showErr(input, false); input.focus(); });
  });

  // Tombol mata: tampilkan atau sembunyikan password.
  document.querySelectorAll('[data-toggle]').forEach(btn => {
    const input = document.getElementById(btn.dataset.toggle);
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      btn.querySelector('.eye-on').classList.toggle('hidden', show);
      btn.querySelector('.eye-off').classList.toggle('hidden', !show);
      input.focus();
    });
  });

  Object.values(forms).forEach(form => {
    form.querySelectorAll('[data-required]').forEach(input =>
      input.addEventListener('input', () => { showErr(input, false); syncClear(input); }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (validate(form)) location.href = 'index.html';
    });
  });

  document.getElementById('ssoBtn').addEventListener('click', () => { location.href = 'index.html'; });
})();
