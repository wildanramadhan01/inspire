/* Master › Master Pendukung PPL (SolDes fitur 24, Admin): tabs Matriks Approval (batas nilai IDR / USD and the method flags
   Terbuka, which enables Publikasi, and Price Agreement, which makes VP/SVP required), Mapping KBUP per Jenis Pembiayaan
   (ABI / ABO; the form's KBUP options) and Parameter Reminder (approval interval, H-X before Waktu Mulai Kontrak for DP3).
   Values are read by Buat PPL through pplSetting() (ppl-shared.js). Load after kit.js, app.js and ppl-shared.js. */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  let S = pplSetting();
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-accent';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
  const lab = (t, f) => `<label for="${f}" class="block mb-1.5 text-[12.5px] text-fg">${t}<span class="text-red-500" aria-hidden="true"> *</span></label>`;
  const box = (title, desc, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h3 class="text-[14px] font-semibold">${title}</h3><p class="mt-0.5 mb-3 text-[12.5px] text-mute">${desc}</p>${body}</section>`;
  const grid = (heads, rows) => `<div class="rounded-lg border border-line scroll-x"><table class="w-full text-[13px]"><thead class="bg-raise/60 text-mute"><tr>${heads.map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const cb = (attr, on, label) => `<input type="checkbox" class="cb" ${attr} ${on ? 'checked' : ''} aria-label="${e(label)}">`;
  const num = v => kitFmt(+v || 0);
  const ICO_TRASH = 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2';
  const TABS = ['Matriks Approval', 'Mapping KBUP', 'Parameter Reminder'];

  // Admin only (SolDes fitur 24): other roles opening the page by URL see a notice instead of the form
  document.querySelector('main').insertAdjacentHTML('beforeend', `<div id="msDeny" class="mx-auto max-w-[1100px] px-3 sm:px-4 lg:px-5 py-5" hidden>
    <h1 class="text-[17px] sm:text-[19px] font-medium mb-4">Master Pendukung PPL</h1>
    <div class="rounded-lg border border-line bg-card px-5 py-8 text-center"><p class="text-[14px] font-medium">Menu ini hanya untuk Procurement dan Admin</p>
      <p class="mt-1 text-[12.5px] text-mute">Ganti role ke Procurement atau Admin untuk mengatur matriks approval, mapping KBUP, dan parameter reminder.</p>
      <a href="index.html" class="${btn2} mt-4">Kembali ke Dashboard</a></div>
  </div>`);
  document.querySelector('main').insertAdjacentHTML('beforeend', `<div id="msBody" class="mx-auto max-w-[1100px] px-3 sm:px-4 lg:px-5 py-5">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="text-[17px] sm:text-[19px] font-medium">Master Pendukung PPL</h1>
      <div class="flex gap-2"><button id="msReset" type="button" class="${btn2}">${icon('M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5')}Reset to Default</button><button id="msSave" type="button" class="${btn1}">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save</button></div>
    </div>
    <div id="msTabs"><div role="tablist" aria-label="Master Pendukung PPL" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
      ${TABS.map((l, i) => `<button type="button" role="tab" id="msT${i}" aria-controls="msP${i}" aria-selected="${!i}" class="h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}</button>`).join('')}
    </div>${TABS.map((l, i) => `<div role="tabpanel" id="msP${i}" aria-labelledby="msT${i}" tabindex="0" class="space-y-3"${i ? ' hidden' : ''}></div>`).join('')}</div>
  </div>`);

  const paint = () => {
    $('msP0').innerHTML = box('Batas Nilai Approval', 'Sampai batas ini Approver Manager wajib; di atasnya Approver VP/SVP wajib (Manager opsional). Bila keduanya diisi, approval berurutan Manager lalu VP/SVP (BR-07, BR-08).',
      `<div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2"><div>${lab('Batas Nilai IDR (Rp)', 'msIdr')}<input id="msIdr" inputmode="numeric" class="${input} tabular-nums" value="${num(S.limitIdr)}"></div>
        <div>${lab('Batas Nilai USD ($)', 'msUsd')}<input id="msUsd" inputmode="numeric" class="${input} tabular-nums" value="${num(S.limitUsd)}"></div></div>`)
      + box('Metode Pemenuhan Kebutuhan', 'Terbuka memunculkan field Publikasi di form; Price Agreement mewajibkan Approver VP/SVP walau anggaran 0.',
        grid(['Usulan Metode', 'Terbuka', 'Price Agreement'], S.metode.map(([n, t, pa], i) => `<tr class="border-t border-line"><td class="py-2 px-3">${e(n)}</td><td class="py-2 px-3">${cb(`data-mt="${i}"`, t, `${n} terbuka`)}</td><td class="py-2 px-3">${cb(`data-mp="${i}"`, pa, `${n} Price Agreement`)}</td></tr>`).join('')));
    $('msP1').innerHTML = box('Mapping KBUP per Jenis Pembiayaan', 'Data awal. Mapping KBUP per Jenis Pembiayaan masih menunggu matriks resmi PGC SHD (O16).',
      grid(['KBUP (Kode Bidang Usaha Pertamina)', 'ABI', 'ABO', 'Action'], S.kbup.map(([n, j], i) => `<tr class="border-t border-line"><td class="py-2 px-3">${e(n)}</td>${['ABI', 'ABO'].map(x => `<td class="py-2 px-3">${cb(`data-kb="${i}" data-j="${x}"`, j.includes(x), `${n} ${x}`)}</td>`).join('')}<td class="py-1 px-3 w-px"><button type="button" data-kdel="${i}" aria-label="Delete ${e(n)}" title="Delete" class="grid place-items-center w-7 h-7 rounded-lg text-red-500 hover:bg-red-500/10">${icon(ICO_TRASH)}</button></td></tr>`).join(''))
      + `<div class="flex gap-2 mt-3"><input id="msKbupNew" class="${input}" placeholder="Contoh: P.09.01 - Jasa Konsultansi" aria-label="KBUP baru"><button id="msKbupAdd" type="button" class="${btn2} shrink-0">Tambah KBUP</button></div>`);
    $('msP2').innerHTML = box('Parameter Reminder', 'Email reminder dikirim scheduler (SolDes Path 6, TBC Holding H2).',
      `<div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2"><div>${lab('Interval Reminder Approval (hari)', 'msRa')}<input id="msRa" type="number" min="1" class="${input}" value="${S.remindApproval}"><p class="mt-1 text-[12px] text-mute">Approver yang belum memutuskan diingatkan setiap X hari.</p></div>
        <div>${lab('Reminder DP3 (H- hari)', 'msRd')}<input id="msRd" type="number" min="1" class="${input}" value="${S.remindDp3}"><p class="mt-1 text-[12px] text-mute">PIC diingatkan membuat DP3 X hari sebelum Waktu Mulai Kontrak.</p></div>
        <div>${lab('Interval Sinkronisasi Data HRIS (jam)', 'msHris')}<input id="msHris" type="number" min="1" class="${input}" value="${S.INTERVAL_SYNC_HRIS}"><p class="mt-1 text-[12px] text-mute">Data pekerja disalin dari HRIS ke staging oleh scheduler. Tidak ada tombol Refresh Approver.</p></div></div>`);
    dirty();
  };
  // the screen's values back into S (checkbox and number edits); returns an error text or ''
  const read = () => {
    const d = v => +String(v).replace(/\D/g, '');
    S.limitIdr = d($('msIdr').value); S.limitUsd = d($('msUsd').value);
    S.metode = S.metode.map(([n], i) => [n, document.querySelector(`[data-mt="${i}"]`).checked, document.querySelector(`[data-mp="${i}"]`).checked]);
    S.kbup = S.kbup.map(([n], i) => [n, ['ABI', 'ABO'].filter(x => document.querySelector(`[data-kb="${i}"][data-j="${x}"]`).checked)]);
    S.INTERVAL_SYNC_HRIS = +$('msHris').value;
    if (!Number.isInteger(S.INTERVAL_SYNC_HRIS) || S.INTERVAL_SYNC_HRIS < 1) return 'Interval sinkronisasi minimal 1 jam.';
    S.remindApproval = +$('msRa').value; S.remindDp3 = +$('msRd').value;
    return !S.limitIdr || !S.limitUsd ? 'Isi batas nilai IDR dan USD.' : S.remindApproval < 1 || S.remindDp3 < 1 ? 'Parameter reminder minimal 1 hari.'
      : S.kbup.some(k => !k[1].length) ? 'Setiap KBUP perlu minimal satu Jenis Pembiayaan.' : '';
  };
  // Save is disabled until the screen differs from the saved values (saved = the last Simpan, Reset, or the values on load)
  let saved = '';
  const cur = () => { read(); return JSON.stringify(S); };
  const dirty = () => { $('msSave').disabled = cur() === saved; };
  paint(); saved = cur(); dirty(); kitTabs($('msTabs'));
  document.addEventListener('input', dirty); document.addEventListener('change', dirty);
  ['msIdr', 'msUsd'].forEach(i => document.addEventListener('input', ev => { if (ev.target.id === i) { const v = ev.target.value.replace(/\D/g, ''); ev.target.value = v ? kitFmt(+v) : ''; } }));
  document.addEventListener('click', ev => {
    const del = ev.target.closest('[data-kdel]');
    if (del) { read(); S.kbup.splice(+del.dataset.kdel, 1); paint(); }
    if (ev.target.closest('#msKbupAdd')) {
      const v = $('msKbupNew').value.trim(); if (!v) return kitToast('Isi kode dan nama KBUP', 'error');
      if (S.kbup.some(k => k[0] === v)) return kitToast('KBUP sudah ada', 'error');
      read(); S.kbup.push([v, ['ABI', 'ABO']]); paint();
    }
  });
  $('msSave').addEventListener('click', () => { const er = read(); if (er) return kitToast(er, 'error'); sessionStorage.pplSetting = JSON.stringify(S); saved = cur(); dirty(); kitToast('Master pendukung PPL tersimpan'); });
  $('msReset').addEventListener('click', async () => {
    if (!(await kitConfirm({ tone: 'warning', title: 'Kembalikan default?', desc: 'Matriks approval, mapping KBUP, dan parameter reminder kembali ke nilai awal.', ok: 'Kembalikan' }))) return;
    sessionStorage.removeItem('pplSetting'); S = pplSetting(); paint(); saved = cur(); dirty(); kitToast('Master pendukung PPL kembali ke default');
  });
  const gate = () => { const ok = ['Procurement','Admin'].includes(CURRENT_USER.role); $('msBody').hidden = !ok; $('msDeny').hidden = ok; };
  gate(); addEventListener('rolechange', gate);
})();
