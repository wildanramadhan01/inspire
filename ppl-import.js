// Template and rejected rows share the same columns so corrections can be imported again.
const pplColumns = PPL_GROUPS.flatMap(g => g[1]).filter(k => !['file','auto'].includes(PPL_F[k][1]) && k !== 'refPpc')
  .flatMap(k => k === 'nilai' ? ['cur', k] : [k]);
const pplHeaders = pplColumns.map(k => ({rencana:'Jenis PPL', justKet:'Keterangan Justifikasi', cur:'Mata Uang (Rp/$)', picExtra:'PIC Tambahan', kbup:'KBUP'}[k] || PPL_F[k][0]));
const pplSplit = v => [...new Set((v || '').split(';').map(x => x.trim()).filter(Boolean))];
function importErrors(f, submit, checkOwner = true) {
  const errors = [];
  for (const k of pplColumns) {
    if (k === 'cur') continue;
    const [label,type,required,options] = PPL_F[k], v = f[k];
    if (!pplShown(k,f)) continue;
    if (!v && (k === 'rencana' || (submit && required))) errors.push(label + ' wajib diisi');
    if (!v) continue;
    const choices = k === 'metode' ? pplSetting().metode.map(m => m[0]) : k === 'lokasi' ? PPL_LOKASI[f.pelaksana] || [] : options;
    if (['dd','radio'].includes(type) && !choices.includes(v)) errors.push(label + ' tidak dikenal');
    if (type === 'month' && (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v) || v.slice(0,4) < f.tahun)) errors.push(label + ' harus YYYY-MM dan sesuai periode');
  }
  if (f.kondisional === 'Ubah PPL Periodic') errors.push('Gunakan form revisi untuk memilih PPC acuan');
  if (f.kbo && (!PPL_KBO.some(k => PPL_KBO_LABEL(k) === f.kbo) || (checkOwner && pplPooler() && !pplEligible(f.kbo)))) errors.push('KBO tidak tersedia');
  if (checkOwner && !pplPooler() && f.kbo !== PPL_LOGIN_KBO) errors.push('KBO harus sesuai data login');
  const pic = pplWorker(f.pic);
  if (f.pic && !pic) errors.push('PIC tidak ditemukan');
  if (checkOwner && !pplPooler() && f.pic !== CURRENT_USER.name) errors.push('PIC harus sesuai data login');
  if (pplSplit(f.picExtra).some(v => !pic || !pplWorker(v) || pplWorker(v) === pic || pplWorker(v).direktorat !== pic.direktorat)) errors.push('Periksa nama dan direktorat PIC Tambahan');
  if (f.cur && !['Rp','$'].includes(f.cur)) errors.push('Mata uang harus Rp atau $');
  if (f.nilai && !/^(\d+|\d{1,3}(\.\d{3})+)$/.test(f.nilai)) errors.push('Nilai anggaran tidak valid');
  if (f.tkdn && (!/^\d+(,\d+)?$/.test(f.tkdn) || Number(f.tkdn.replace(',','.')) > 100)) errors.push('TKDN harus 0–100');
  if (f.mulai && f.berakhir && f.berakhir < f.mulai) errors.push('Kontrak berakhir sebelum mulai');
  if (pplSplit(f.kbup).some(v => !pplSetting().kbup.some(([name,types]) => name === v && types.includes(f.pembiayaan)))) errors.push('KBUP tidak sesuai pembiayaan');
  const need = pplApprovalNeed(f);
  for (const key of ['mgr','vp']) {
    if (submit && need[key] && !f[key]) errors.push(PPL_F[key][0] + ' wajib diisi');
    if (f[key] && !pplOptions(f.pic,key).some(a => a[0] === f[key])) errors.push(PPL_F[key][0] + ' tidak sesuai organisasi');
  }
  if (submit && ['Periodic', 'Conditional'].includes(f.rencana)) {
    const error = pplPeriodError(f);
    if (error) errors.push(error);
  }
  return errors;
}
function pplImportForm(values) {
  const f = Object.fromEntries(pplColumns.map((k,i) => [k, String(values[i] ?? '').trim()]));
  const person = v => PEKERJA.find(w => w.email.toLowerCase() === v.toLowerCase())?.nama || pplWorkerName(v);
  f.pic = person(f.pic || (pplPooler() ? '' : CURRENT_USER.name));
  f.picExtra = [...new Set(pplSplit(f.picExtra).map(person))].join('; ');
  f.kbo ||= pplPooler() ? '' : PPL_LOGIN_KBO;
  const kbo = PPL_KBO.find(k => [k[0],PPL_KBO_LABEL(k),k[1]].includes(f.kbo));
  if (kbo) { f.kbo = PPL_KBO_LABEL(kbo); f.fungsi = kbo[2]; }
  f.picEmail = pplWorker(f.pic)?.email || '';
  Object.assign(f,pplOrg(pplWorker(f.pic)));
  f.tahun = String(PPL_Y + (f.rencana === 'Periodic' ? 1 : 0));
  f.cur ||= 'Rp';
  if (f.rencana === 'Conditional') f.kondisional ||= 'Tambah PPL Conditional';
  if (f.mulai && f.berakhir) {
    const a = f.mulai.slice(0,4), b = f.berakhir.slice(0,4);
    f.pembebanan = a === b ? 'Single Year' : 'Multi Year';
    f.tahunBeban = a === b ? a : a + ' - ' + b;
  }
  for (const key of ['mgr','vp']) {
    f[key] = PPL_APPROVERS.find(a => a[2].toLowerCase() === f[key].toLowerCase())?.[0] || f[key];
    const a = pplApprover(f[key]);
    f[key+'Info'] = a?.[1] || '';
    f[key+'Email'] = a?.[2] || '';
  }
  f.kbup = pplSplit(f.kbup).map(v => pplSetting().kbup.find(([n]) => n.split(' - ')[0] === v)?.[0] || v).join('; ');
  return f;
}
function pplWorkbook(failed) {
  const book = XLSX.utils.book_new();
  const rows = failed ? [[...pplHeaders,'Alasan gagal'],...failed.map(r => [...pplColumns.map((_,i) => r.values[i] ?? ''),r.errors.join(', ')])] : [pplHeaders];
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = rows[0].map(x => ({wch:Math.max(22,x.length+3)}));
  XLSX.utils.book_append_sheet(book,sheet,'PPL');
  const guide = [['Kolom','Panduan'],['PIC Tambahan','Pisahkan nama atau email dengan ;'],['KBUP','Pisahkan kode dengan ;'],['Waktu kontrak','YYYY-MM'],['Keterangan Justifikasi','Wajib saat Submit Conditional'],['KBO',PPL_KBO.map(k => k[0]).join(', ')]];
  for (const k of pplColumns) {
    const options = k === 'metode' ? pplSetting().metode.map(m => m[0]) : PPL_F[k]?.[3];
    if (Array.isArray(options) && options.length) guide.push([PPL_F[k][0],options.join(' / ')]);
  }
  const help = XLSX.utils.aoa_to_sheet(guide);
  help['!cols'] = [{wch:35},{wch:110}];
  XLSX.utils.book_append_sheet(book,help,'Panduan');
  XLSX.writeFile(book,failed ? 'PPL gagal.xlsx' : 'Template Import PPL.xlsx');
}
function pplImportPreview(records) {
  const d = document.createElement('dialog');
  d.className = 'w-[calc(100vw-24px)] max-w-[820px] rounded-lg border border-line bg-card text-fg backdrop:bg-black/60';
  d.setAttribute('aria-labelledby', 'pplImportTitle');
  document.body.append(d);
  const evaluate = submit => records.map(r => ({...r,errors:importErrors(r.form,submit)}));
  const draft = evaluate(false), send = evaluate(true);
  const count = rows => rows.filter(r => !r.errors.length).length;
  const cell = r => r.errors.length ? '<span class="text-red-600 dark:text-red-400">'+K.esc(r.errors.join('. '))+'</span>' : 'Valid';
  d.innerHTML = `<h3 id="pplImportTitle" class="px-5 py-4 border-b border-line font-medium text-[15px]">Import PPL</h3>
    <div class="p-5 max-h-[55vh] overflow-auto"><p class="mb-3">Hanya baris valid untuk tindakan yang dipilih akan diproses.</p>
    ${pplGrid(['Baris','Judul Pengadaan','Draft','Submit'],records.map((r,i) => [r.no,K.esc(r.form.judul || '-'),cell(draft[i]),cell(send[i])]),'')}</div>
    <div class="flex flex-wrap gap-2 border-t border-line px-5 py-3">
    <button data-close class="h-9 px-3 rounded-lg border border-line mr-auto">Kembali</button>
    ${[draft,send].map((rows,i) => `<button data-save="${i}" class="h-9 px-3 rounded-lg border border-line disabled:opacity-50 ${i?'bg-accent text-white':'bg-field'}" ${count(rows)?'':'disabled'}>${i?'Submit':'Simpan sebagai Draft'} (${count(rows)})</button>`).join('')}</div>`;
  for (const [i,rows] of [draft,send].entries()) {
    const button = d.querySelector('[data-save="'+i+'"]'), failed = rows.filter(r => r.errors.length);
    if (failed.length) {
      const dl = document.createElement('button');
      dl.className = 'text-accent text-[12px] px-2 hover:underline';
      dl.textContent = 'Unduh gagal ' + (i?'Submit':'Draft') + ' (' + failed.length + ')';
      dl.onclick = () => pplWorkbook(failed);
      button.before(dl);
    }
    button.onclick = async () => {
      if (i && !await kitConfirm({title:'Submit '+count(rows)+' PPL?',desc:'PPL valid akan dikirim ke approver.',ok:'Submit',extra:pplStmtExtra()})) return;
      const list = JSON.parse(sessionStorage.pplNew || '[]');
      for (const {form:f,errors} of rows) {
        if (errors.length) continue;
        if (i && pplPeriodError(f)) return kitToast('Masa berubah. Periksa ulang file.', 'error');
        list.unshift({ppc:String(26000201+list.length),imported:true,form:f,status:i?'Waiting':'Draft',kondisi:'New',oleh:CURRENT_USER.name,waktu:pplStamp(),
          lateDraft:!i && f.rencana === 'Conditional' && !pplMasaConditional(f),pernyataan:!!i,
          judul:f.judul || '-',pic:f.pic,pelaksana:f.pelaksana,fungsi:f.fungsi,jenis:f.jenis,rencana:f.rencana,tahun:f.tahun,kbo:f.kbo.split(' - ').reverse().join(' - '),
          approver:[f.mgr,f.vp].filter(Boolean).map(n => n+' - '+pplApprover(n)[2])});
      }
      try { sessionStorage.pplNew = JSON.stringify(list); } catch { return kitToast('Penyimpanan penuh. Kurangi jumlah baris.', 'error'); }
      sessionStorage.pplToast = count(rows)+' PPL berhasil '+(i?'dikirim':'disimpan sebagai Draft')+'. '+failed.length+' baris gagal.';
      location.href = i?'daftar-ppl.html':'ppl-belum-dikirim.html';
    };
  }
  d.addEventListener('close',()=>d.remove(),{once:true});
  kitDialog(d).open();
}
async function pplReadExcel(file) {
  if (!file) return;
  if (!/\.xlsx$/i.test(file.name) || file.size > 10485760) return kitToast('Gunakan file .xlsx maksimal 10 MB.', 'error');
  try {
    const book = XLSX.read(await file.arrayBuffer(),{sheets:0,cellDates:true});
    const sheet = book.Sheets[book.SheetNames[0]];
    const [header,...body] = XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false});
    if (!header || pplHeaders.some((h,i)=>header[i] !== h)) return kitToast('Kolom tidak sesuai. Unduh template terbaru.', 'error');
    const rows = body.map((values,i) => {
      for (const key of ['mulai','berakhir']) {
        const col = pplColumns.indexOf(key);
        const cell = sheet[XLSX.utils.encode_cell({r:i+1,c:col})];
        if (cell?.t === 'd') {
          const date = cell.v;
          values[col] = date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0');
        }
      }
      return {values,no:i+2};
    }).filter(r=>r.values.some(v=>String(v).trim()));
    if (!rows.length) return kitToast('File tidak memiliki data PPL.', 'error');
    pplImportPreview(rows.map(r=>({...r,form:pplImportForm(r.values)})));
  } catch (err) { console.error(err); kitToast('File tidak dapat dibaca. Periksa template Excel.', 'error'); }
}
