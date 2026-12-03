function openJobs(k) { openAllJobs(k); }
function openUp(k) { $('#m-' + k).hidden = false; rUpload(k); }
function closeUp(k) { $('#m-' + k).hidden = true; }
let UP_ALL_TAB = 'fw', JOBS_TAB = 'all', JOBS_BACK = 'upload';
const UP_ALL_TABS = [
  { k: 'fw', l: 'Competency Framework', s: 'Competency Frameworks', sub: 'Competency Framework, Competency Library, Competency, PL1–PL5', pg: 'fw', h: ['Competency Framework', 'Competency Library', 'Competency', 'PL1', 'PL2', 'PL3', 'PL4', 'PL5'] },
  { k: 'catalog', l: 'Training Catalogue', s: 'Catalogs', sub: 'Programme Titles, Objectives, Duration, Type, Provider, URL', pg: 'catalog', h: ['Competency Framework', 'Competency', 'Proficiency Level', 'Programme Title', 'Programme Objective', 'Duration', 'Type', 'Training Provider', 'URL'] },
  { k: 'records', panelOnly: true, l: 'Learning Records', s: 'Records', sub: 'Staff ID, Programme Title, Training Start Date, Training End Date, Training Hours, Attendance', pg: 'records', h: ['Staff ID', 'Programme Title', 'Training Start Date', 'Training End Date', 'Training Hours', 'Attendance'] },
  { k: 'rec_wlt', hide: true, l: 'Workers Learning Transcripts', s: 'Learning Transcripts', sub: 'Includes IH and KSS data', pg: 'records', h: ['Staff ID', 'Programme Title', 'Training Start Date', 'Training End Date', 'Training Hours', 'Attendance'] },
  { k: 'rec_ext', hide: true, l: 'External Learning Requests', s: 'External Requests', sub: 'Includes PR data', pg: 'records', h: ['Staff ID', 'Programme Title', 'Training Start Date', 'Training End Date', 'Training Hours', 'Attendance'] },
  { k: 'rec_learn', hide: true, l: 'LEARN', s: 'LEARN', sub: 'Includes all LEARN e-learning data', pg: 'records', h: ['Staff ID', 'Programme Title', 'Training Start Date', 'Training End Date', 'Training Hours', 'Attendance'] },
  { k: 'assess', l: 'Competency Assessment Results', s: 'Competency Assessments', sub: 'Year, Staff ID, Competency, Rating, Required PL', pg: 'assess', h: ['Year', 'Staff ID', 'Competency', 'Rating', 'Required PL'] },
  { k: 'staff', hide: true, l: 'Staff Listing', s: 'Staff Listing', sub: 'Staff ID, Staff Name, LTE Grade, Designation, Management Indicator, Cluster, Group, Sub-Group, Division', pg: 'upload', h: ['Staff ID', 'Staff Name', 'LTE Grade', 'Designation', 'Management Indicator', 'Cluster', 'Group', 'Sub-Group', 'Division'] }
];
function rJobsPage() {
  const tabs = [{ k: 'all', l: 'All' }, ...upTabs()];
  const cur = tabs.find(t => t.k === JOBS_TAB) || tabs[0];
  const jobs = cur.k === 'all' ? JOBS : JOBS.filter(j => j.type === UPT[cur.k]?.t || (cur.k.startsWith('rec_') && j.type === 'Learning records'));
  const crumbEl = $('#jobsCrumb');
  if (crumbEl) crumbEl.innerHTML = renderTrailHtml('Recent uploads');
  const tabsEl = $('#jobsAllTabs');
  if (tabsEl) tabsEl.innerHTML = tabs.map(t => `<button type="button" class="btn sm ${cur.k === t.k ? 'pri' : 'out'}" onclick="libState('jobs').page=1;openAllJobs('${t.k}')">${t.l}</button>`).join('');
  const n = (j, f) => j.chg ? `<span class="num mono">${j.chg[f].length ? j.chg[f].length : '<span class="dim">0</span>'}</span>` : '<span class="dim">—</span>';
  libTable('jobs', '#jobs-all-tbl', [
    { key: 'ref', label: 'Ref', type: 'search', get: j => j.ref },
    { key: 'type', label: 'Type', type: 'filter', get: j => j.type },
    { key: 'file', label: 'File', type: 'search', get: j => j.file },
    { key: 'rows', label: 'Rows', type: 'sort', num: true, get: j => Number(j.rows || 0) },
    { key: 'added', label: 'Added', type: 'sort', num: true, get: j => j.chg ? j.chg.added.length : -1 },
    { key: 'changed', label: 'Changed', type: 'sort', num: true, get: j => j.chg ? j.chg.changed.length : -1 },
    { key: 'inactive', label: 'Inactive', type: 'sort', num: true, get: j => j.chg ? j.chg.inactive.length : -1 },
    { key: 'rejected', label: 'Rejected', type: 'sort', num: true, get: j => j.chg ? j.chg.rejected.length : -1 },
    { key: 'attn', label: 'Need Attention', type: 'sort', num: true, get: j => jobAttnCount(j) },
    { key: 'st', label: 'Status', type: 'filter', get: j => j.st },
    { key: 'by', label: 'Uploaded by', type: 'filter', get: j => j.by || 'Nurul Hassan' },
    { key: 'when', label: 'When', type: 'sort', get: j => auditISO(j.when) }
  ], jobs, j => {
    const k = Object.keys(UPT).find(x => UPT[x].t === j.type) || 'fw';
    return `<tr><td class="mono dim" style="white-space:nowrap">${j.ref}</td><td style="white-space:nowrap">${esc(j.type)}</td><td>${esc(j.file)}</td><td class="num mono">${j.rows || '<span class="dim">—</span>'}</td><td class="num">${n(j, 'added')}</td><td class="num">${n(j, 'changed')}</td><td class="num">${n(j, 'inactive')}</td><td class="num">${j.chg ? `<span class="mono" style="color:${j.chg.rejected.length ? 'var(--bad)' : 'inherit'}">${j.chg.rejected.length || '<span class="dim">0</span>'}</span>` : '<span class="dim">—</span>'}</td><td class="num">${j.chg ? (jobAttnCount(j) ? `<button type="button" class="attn-cnt" title="View items that need attention" onclick="openChg('${j.ref}')">${jobAttnCount(j)}</button>` : '<span class="dim mono">0</span>') : '<span class="dim">—</span>'}</td><td style="white-space:nowrap">${j.pct != null && j.pct < 100 ? `<span class="conf"><b style="--w:${j.pct}%"></b>${j.pct}%</span> <span class="dim">${j.st}</span>` : pill(j.st)}</td><td style="white-space:nowrap">${j.by || 'Nurul Hassan'}</td><td class="dim" style="white-space:nowrap">${j.when}</td><td class="actc" style="white-space:nowrap">${j.chg ? `<button class="btn sm" onclick="exportJobSummary('${j.ref}')">Export summary</button>` : ''}${j.st.startsWith('Failed') ? `<button class="btn sm" onclick="openUploadAll('${k}');upload('${k}',JOBS.find(x=>x.ref==='${j.ref}'))">Retry</button>` : ''}</td></tr>`;
  }, { empty: 'No uploads yet.' });
}
function openAllJobs(tab = 'all') {
  JOBS_TAB = tab || 'all';
  if (CUR_PAGE !== 'upload') go('upload'); else rJobsPage();
}
function openUploadAll(tab = 'fw') {
  UP_ALL_TAB = upTabs().some(t => t.k === tab) ? tab : 'fw';
  if (CUR_PAGE !== 'upload') go('upload');
  rUploadAll();
  $('#m-upload').hidden = false;
}
function rUploadPage() { rJobsPage(); rUploadAll(); }
const UP_PICKED = {}, UP_FILE = {}, UP_Q = {};
const upTabs = () => UP_ALL_TABS.filter(t => !t.hide);
const UP_MAX_MB = 10, UP_EXT = /\.(xlsx|xls|csv)$/i;
const UP_CLOUD = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18 9.5 4 4 0 0 1 17.5 18"/><path d="M12 12v8"/><path d="m9 14.5 3-3 3 3"/></svg>`;
function upTab() { return upTabs().find(t => t.k === UP_ALL_TAB) || upTabs()[0]; }
function upBusy(k) { return !!(PROG[k] && PROG[k].pct < 100 && !PROG[k].fail); }
const upQ = k => UP_Q[k] || (UP_Q[k] = []);
const upValid = k => upQ(k).filter(f => !f.err);
function setUpTab(k) { UP_ALL_TAB = k; rUploadAll(); }
function syncUploadAllBtn() {
  const btn = $('#upAllBtn'), k = UP_ALL_TAB;
  if (btn) btn.disabled = upBusy(k) || !(upValid(k).length || PROG[k]?.fail);
}
function pickFiles(k, files) {
  [...(files || [])].forEach(f => {
    const err = !UP_EXT.test(f.name) ? 'Unsupported file format. Use .xlsx, .xls or .csv.' : f.size > UP_MAX_MB * 1024 * 1024 ? `File exceeds the ${UP_MAX_MB} MB size limit.` : '';
    upQ(k).push({ name: f.name, err });
  });
  if (CUR_PAGE === 'upload') rUploadAll();
}
function removeUpFile(k, i) { upQ(k).splice(i, 1); rUploadAll(); }
function runUpQueue(k, names) {
  const next = () => {
    const n = names.shift(); if (!n) return;
    UP_FILE[k] = n; UP_PICKED[k] = true; upload(k);
    const w = setInterval(() => {
      const pr = PROG[k];
      if (pr && pr.pct < 100 && !pr.fail) return;
      clearInterval(w);
      if (pr && pr.fail) { names.forEach(x => upQ(k).push({ name: x, err: '' })); names.length = 0; rUploadAll(); return; }
      next();
    }, 300);
  };
  next();
}
function uploadAllPicked() {
  const k = UP_ALL_TAB;
  if (upBusy(k)) return;
  if (PROG[k]?.fail) { upload(k, PROG[k].job); return; }
  const valid = upValid(k);
  if (!valid.length) { toast('Select a file to upload'); return; }
  UP_Q[k] = upQ(k).filter(f => f.err);
  runUpQueue(k, valid.map(f => f.name));
}
function upTemplate() {
  const t = upTab(), q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const fname = t.s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-template.csv';
  dlBlob('﻿' + t.h.map(q).join(',') + '\r\n', 'text/csv;charset=utf-8;', fname);
  toast('Downloaded ' + fname);
}
function upDrop(e) {
  e.preventDefault(); e.currentTarget.classList.remove('over');
  pickFiles(UP_ALL_TAB, e.dataTransfer && e.dataTransfer.files);
}
function rUploadCard(k) { if (k === UP_ALL_TAB && CUR_PAGE === 'upload') rUploadAll(); }
function rUploadAll() {
  const bodyEl = $('#upAllBody');
  if (!bodyEl) return;
  UP_ALL_TABS.forEach(t => { const el = $('#up-' + t.k); if (el) el.innerHTML = ''; });
  const t = upTab(), k = t.k, pr = PROG[k], files = upQ(k);
  const badge = x => { const n = upQ(x.k).filter(f => f.err).length; return n ? `<span class="upx-badge">${n}</span>` : ''; };
  bodyEl.innerHTML = `<div class="card upx">
    <div class="upx-tabs" role="tablist">${upTabs().map(x => `<button type="button" role="tab" class="upx-tab${x.k === k ? ' on' : ''}" aria-selected="${x.k === k}" onclick="setUpTab('${x.k}')">${esc(x.s)}${badge(x)}</button>`).join('')}</div>
    <label class="upx-drop" id="updrop" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="upDrop(event)">
      <input type="file" hidden multiple accept=".xlsx,.xls,.csv" onchange="pickFiles('${k}',this.files);this.value=''">
      ${UP_CLOUD}
      <b>Drop files here or <span class="upx-browse">Browse</span></b><span class="upx-hint">Support formats: .xlsx, .xls, .csv, Max ${UP_MAX_MB} MB per file</span>
    </label>
    ${files.length ? `<div class="upx-files">${files.map((f, i) => `<div><div class="upx-frow${f.err ? ' err' : ''}"><span>${esc(f.name)}</span><button type="button" class="upx-del" title="Remove" aria-label="Remove ${esc(f.name)}" onclick="removeUpFile('${k}',${i})">${SVG.del}</button></div>${f.err ? `<div class="upx-ferr">${esc(f.err)}</div>` : ''}</div>`).join('')}</div>` : ''}
    <div class="prog${pr ? ' on' : ''}${pr && pr.pct >= 100 ? ' done' : ''}${pr && pr.fail ? ' fail' : ''}" id="prog-${k}"><div class="lbl"><span class="stage">${pr ? pr.label : ''}</span><span class="mono pct">${pr ? pr.pct + '%' : ''}</span></div><div class="bar"><i style="width:${pr ? pr.pct : 0}%"></i></div></div>
    <div class="upx-foot">
      <button type="button" class="btn out lg" onclick="upTemplate()">${UP_ICO} ${esc(t.s)} Template</button>
      <button type="button" class="btn pri lg" id="upAllBtn" onclick="uploadAllPicked()">${pr && pr.fail ? 'Retry upload' : 'Upload File'}</button>
    </div>
  </div>`;
  syncUploadAllBtn();
}

function rUpload(k) {
  const u = UPT[k], pr = PROG[k];
  const upEl = $('#up-' + k), mEl = $('#m-' + k);
  const keep = $('#drop-' + k)?.textContent.trim();
  if (upEl && (!mEl || !mEl.hidden)) {
    upEl.innerHTML = `<div class="up"><small>${u.f}</small><small class="dim">${u.cols}</small>
    <small class="dim">Demo: a file name containing “fail” fails mid-upload.</small>
    <label class="drop${keep && keep !== 'Drop file or click' ? ' ok' : ''}" id="drop-${k}">${keep || 'Drop file or click'}<input type="file" hidden onchange="picked('${k}',this)"></label>
    <div class="prog${pr ? ' on' : ''}${pr && pr.pct >= 100 ? ' done' : ''}${pr && pr.fail ? ' fail' : ''}" id="prog-${k}"><div class="lbl"><span class="stage">${pr ? pr.label : ''}</span><span class="mono pct">${pr ? pr.pct + '%' : ''}</span></div><div class="bar"><i style="width:${pr ? pr.pct : 0}%"></i></div></div>
    <div class="row" style="justify-content:flex-end"><span>${pr && pr.fail ? `<button class="btn sm pri" onclick="upload('${k}',PROG['${k}'].job)">Retry</button>` : `<button class="btn sm pri" id="upbtn-${k}" ${pr && pr.pct < 100 ? 'disabled' : ''} onclick="upload('${k}')">Upload</button>`}</span></div></div>`;
  }
  rJobs(k);
  if (CUR_PAGE === 'upload') { rUploadCard(k); rJobsPage(); }
}
function rJobs(k) {
  const u = UPT[k], jobs = JOBS.filter(j => j.type === u.t);
  const jc = $('#jc-' + k); if (jc) jc.textContent = jobs.length;
  const n = (j, k) => j.chg ? `<span class="num mono">${j.chg[k].length ? j.chg[k].length : '<span class="dim">0</span>'}</span>` : '<span class="dim">—</span>';
  const jobRows = jobs.map(j => `<tr><td class="mono dim">${j.ref}</td><td>${esc(j.file)}</td><td class="num mono">${j.rows || '<span class="dim">—</span>'}</td><td class="num">${n(j, 'added')}</td><td class="num">${n(j, 'changed')}</td><td class="num">${n(j, 'inactive')}</td><td class="num">${j.chg ? `<span class="mono" style="color:${j.chg.rejected.length ? 'var(--bad)' : 'inherit'}">${j.chg.rejected.length || '<span class="dim">0</span>'}</span>` : '<span class="dim">—</span>'}</td><td>${j.pct != null && j.pct < 100 ? `<span class="conf"><b style="--w:${j.pct}%"></b>${j.pct}%</span> <span class="dim">${j.st}</span>` : pill(j.st)}</td><td>${j.by || 'Nurul Hassan'}</td><td class="dim">${j.when}</td><td class="actc">${j.chg ? `<button class="btn sm" onclick="exportJobSummary('${j.ref}')">Export summary</button>` : ''}${j.st.startsWith('Failed') ? `<button class="btn sm" onclick="openUploadAll('${k}');upload('${k}',JOBS.find(x=>x.ref==='${j.ref}'))">Retry</button>` : ''}</td></tr>`);
  const el = $('#jobs-' + k);
  if (el) tbl(el, ['Ref', 'File', '#Rows', '#Added', '#Changed', '#Inactive', '#Rejected', 'Status', 'Uploaded by', 'When', 'Action'], jobRows, 'No uploads yet.');
}
const DEMO_CHG = {
  fw: { added: [{ c: 'Smart Mobility Systems Operations', n: 'LTA Rail & Road · PL1–PL4' }, { c: 'Data-Driven Enforcement Planning', n: 'WOG Compliance & Enforcement · PL2–PL4' }], changed: [{ c: 'IFD Contract Administration', f: 'PL3 required knowledge', b: '4 items', a: '6 items' }, { c: 'Total Safety Management System', f: 'Proficiency Levels', b: 'PL2–PL4', a: 'PL1–PL4' }, { c: 'Enforcement Investigation & Case Management', f: 'PL4 description', b: 'Lead complex cases', a: 'Lead complex and cross-agency cases' }, { c: 'Smart Mobility Systems Operations', f: 'Competency Library', b: '', a: 'Rail & Road Systems' }], inactive: [{ c: 'Construction Environmental Engineering and Sustainability', n: 'Not in file · last version 2026-05' }], rejected: [{ row: 88, c: '(blank competency)', r: 'Competency name missing' }, { row: 143, c: 'IFD Quality Mgmt', r: 'Competency Framework column empty' }] },
  assess: { added: [{ c: '238 assessment rows for 2025', n: '236 matched exactly, 2 by cleaned name' }], changed: [], inactive: [], rejected: [{ row: 12, c: '10175519 · Mediation', r: 'Rating value "N/A" not allowed' }, { row: 201, c: '10188104 · (blank)', r: 'Competency name missing' }] },
  catalog: { added: [{ c: 'Incident Command for Rail Operations', n: 'LTA Academy · in-house' }, { c: 'Negotiation Skills for Regulators', n: 'CSC · tag suggested, in My Tasks' }], changed: [{ c: 'Primavera P6 Fundamentals', f: 'Duration', b: '2 days', a: '3 days' }, { c: 'Advanced Mediation Skills', f: 'Training Provider', b: '', a: 'NTUC Learning Hub' }], inactive: [{ c: 'Basic Mediation Course', n: 'Not in file · set inactive' }], rejected: [{ row: 9, c: 'Toolbox talk (SharePoint)', r: 'URL is a SharePoint link; manual entry needed' }, { row: 63, c: '(blank title)', r: 'Programme title missing' }] },
  records: { added: [{ c: '236 learning records', n: '231 mapped, 5 sent to My Tasks' }], changed: [], inactive: [], rejected: [{ row: 31, c: '10170662 · Vendor demo', r: 'Provider missing' }, { row: 190, c: '10193355 · MS Project Essentials', r: 'Duration not a number' }] }
};
function demoChg(k) { return JSON.parse(JSON.stringify(DEMO_CHG[k] || DEMO_CHG.records)); }
const BLANK = '<Blank>';
const blankOr = v => (v == null || String(v).trim() === '') ? BLANK : String(v);
function chgAttn(cat, x) {
  if (cat === 'rejected') return x.r || 'Row rejected';
  const n = String(x.n || '');
  if (/my tasks|tag suggested|needs|sharepoint/i.test(n)) return n;
  return '';
}
function jobAttnCount(j) {
  if (!j.chg) return -1;
  const c = j.chg; return ['added', 'changed', 'inactive', 'rejected'].reduce((t, k) => t + (c[k] || []).filter(x => chgAttn(k, x)).length, 0);
}
function jobSummaryRows(j) {
  const c = j.chg, base = [j.ref, j.type, j.file, j.rows || '', j.st, j.by || 'Nurul Hassan', j.when];
  const yn = (cat, x) => chgAttn(cat, x) ? 'Yes' : 'No';
  return [
    ...(c.added || []).map(x => [...base, 'Added', x.c, '', BLANK, x.n || '', yn('added', x)]),
    ...(c.changed || []).map(x => [...base, 'Changed', x.c, x.f || '', blankOr(x.b), blankOr(x.a), yn('changed', x)]),
    ...(c.inactive || []).map(x => [...base, 'Made inactive', x.c, 'Status', 'Active', 'Inactive' + (x.n ? ` (${x.n})` : ''), yn('inactive', x)]),
    ...(c.rejected || []).map(x => [...base, 'Rejected', `Row ${x.row}: ${x.c}`, '', '', x.r || '', yn('rejected', x)])
  ];
}
function exportJobSummary(ref) {
  const j = JOBS.find(x => x.ref === ref);
  if (!j || !j.chg) return;
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['Ref', 'Type', 'File', 'Rows', 'Status', 'Uploaded by', 'When', 'Category', 'Item', 'Field', 'Before', 'After / Details', 'Need Attention'], ...jobSummaryRows(j)];
  const fname = `${j.ref.toLowerCase()}-summary.csv`;
  dlBlob('﻿' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', fname);
  toast(`Exported ${fname}`);
}
let CHG_REF = null;
function openChg(ref) {
  const j = JOBS.find(x => x.ref === ref); if (!j || !j.chg) return; const c = j.chg; CHG_REF = ref;
  const attn = (cat, x) => chgAttn(cat, x) ? `<span class="pill p-bad" title="${esc(chgAttn(cat, x))}">Need attention</span>` : '';
  const sec = (title, head, rows, fn, empty) => `<div class="chs"><h3>${title} <span class="cnt">${rows.length}</span></h3>${rows.length ? `<table><tr class="chh">${head.map(h => `<td>${h}</td>`).join('')}</tr>${rows.map(fn).join('')}</table>` : `<div class="dim" style="padding:4px 0 8px">${empty}</div>`}</div>`;
  $('#chgTitle').textContent = `${j.ref} · ${j.file}`; $('#chgSub').textContent = `${j.type} · uploaded ${j.when} by ${j.by || 'Nurul Hassan'} · ${j.rows} rows in file`;
  $('#chgBody').innerHTML = sec('Added', ['Item', 'Details', 'Need Attention'], c.added, x => `<tr><td><b>${esc(x.c)}</b></td><td class="dim">${esc(x.n || '')}</td><td>${attn('added', x)}</td></tr>`, 'Nothing added.')
    + sec('Changed', ['Item', 'Field', 'Before', 'After', 'Need Attention'], c.changed, x => `<tr><td><b>${esc(x.c)}</b></td><td>${esc(x.f || '—')}</td><td class="${blankOr(x.b) === BLANK ? 'dim' : ''}">${esc(blankOr(x.b))}</td><td>${esc(blankOr(x.a))}</td><td>${attn('changed', x)}</td></tr>`, 'Nothing changed.')
    + sec('Made inactive', ['Item', 'Details', 'Need Attention'], c.inactive, x => `<tr><td><b>${esc(x.c)}</b></td><td class="dim">${esc(x.n || '')}</td><td>${attn('inactive', x)}</td></tr>`, 'Nothing made inactive.')
    + sec('Rejected', ['Row', 'Item', 'Reason', 'Need Attention'], c.rejected, x => `<tr><td class="mono dim">Row ${x.row}</td><td><b>${esc(x.c)}</b></td><td style="color:var(--bad)">${esc(x.r)}</td><td>${attn('rejected', x)}</td></tr>`, 'No rows rejected.');
  $('#m-chg').hidden = false;
}
function picked(k, inp) {
  const f = inp.files[0]; UP_PICKED[k] = !!f; UP_FILE[k] = f ? f.name : '';
  const d = $('#drop-' + k); if (!d) { if (CUR_PAGE === 'upload') rUploadAll(); return; }
  d.textContent = f ? f.name : 'Drop file or click'; d.classList.toggle('ok', !!f); d.appendChild(inp);
}
function upload(k, retry) {
  const u = UPT[k]; let job = retry;
  if (!job) {
    const n = String(JOBS.length + 3).padStart(2, '0'), name = UP_FILE[k] || ($('#drop-' + k)?.textContent.trim().replace('Drop file or click', '') || 'file'); UP_FILE[k] = ''; UP_PICKED[k] = false;
    job = { ref: 'JOB-2611-' + n, type: u.t, file: name, rows: 0, ok: 0, bad: 0, st: 'In Progress', when: 'Just now', pct: 0, tries: 0 }; JOBS.unshift(job);
  }
  job.tries = (job.tries || 0) + 1; job.rows = 0; job.ok = 0; job.bad = 0; job.pct = 0; job.st = 'In Progress'; job.when = 'Just now';
  const willFail = job.tries === 1 && /fail/i.test(job.file);
  PROG[k] = { pct: 0, label: retry ? 'Retrying…' : 'Uploading file', job }; rUpload(k);
  const stages = [[0, 'Uploading file'], [45, 'Scanning for malware'], [70, 'Validating rows'], [90, 'Processing']];
  const t0 = Date.now(), dur = 3200;
  const tick = setInterval(() => {
    const pct = Math.min(100, Math.round((Date.now() - t0) / dur * 100));
    const stage = stages.filter(x => pct >= x[0]).pop()[1];
    PROG[k] = { pct, label: stage, job }; job.pct = pct; job.st = 'In Progress';
    const el = $('#prog-' + k); if (el) { el.querySelector('i').style.width = pct + '%'; el.querySelector('.stage').textContent = stage; el.querySelector('.pct').textContent = pct + '%'; }
    const row = [...($('#jobs-' + k)?.querySelectorAll('tr') || [])].find(r => r.textContent.includes(job.ref)); const cell = row?.children[7];
    if (cell) cell.innerHTML = `<span class="conf"><b style="--w:${pct}%"></b>${pct}%</span> <span class="dim">${job.st}</span>`;
    if (willFail && pct >= 62) { clearInterval(tick); job.pct = null; job.st = 'Failed - malware'; PROG[k] = { pct: 62, label: 'Failed - malware. Retry to resume.', fail: true, job }; rUpload(k); toast(job.ref + ' failed. Retry available.'); return; }
    if (pct >= 100) { clearInterval(tick); job.pct = null; job.rows = 240; job.ok = 238; job.bad = 2; job.st = 'Pending'; job.chg = demoChg(k); PROG[k] = { pct: 100, label: 'Done · 238 loaded, 2 rejected', job }; rUpload(k); toast(job.ref + ' processed: 2 rows rejected'); setTimeout(() => { if (PROG[k] && PROG[k].job === job) { delete PROG[k]; if ($('#prop-' + k) || $('#prog-' + k)) rUpload(k); } }, 4000); }
  }, 120);
}


let ASS_ATTN_ONLY = false;
function rAssess() {
  renderCrumbAndFlow('assess');
  rJobs('assess');
  const assBase = (NAV_TRAIL.length && FLOW_CTX.courseTitle)
    ? (() => {
        const fc = CAT.find(c => norm(c.t) === norm(FLOW_CTX.courseTitle));
        return fc ? courseCompletedAss(fc) : [];
      })()
    : ((NAV_TRAIL.length && FLOW_CTX.compList && FLOW_CTX.compList.length)
        ? ASSESS.filter(a => FLOW_CTX.compList.includes(norm(a.c)))
        : ASSESS);
  const assBarEl = $('#assessBar');
  if (assBarEl) assBarEl.innerHTML = renderAttnBarHtml('assess', assBase.length, 'assessment', assBase.filter(isAssFlagged).length, ASS_ATTN_ONLY, "ASS_ATTN_ONLY=!ASS_ATTN_ONLY;libState('assess').page=1;rAssess()");
  const assRows = ASS_ATTN_ONLY ? assBase.filter(isAssFlagged) : assBase;
  libTable('assess', '#tAssess', [
    { key: 'y', label: 'Year', type: 'filter', get: x => x.y }, { key: 'id', label: 'Staff', type: 'search', get: x => x.id }, { key: 'dept', label: 'Dept', type: 'filter', get: x => x.dept },
    { key: 'c', label: 'Competency', type: 'semantic', get: x => x.c, kw: x => { const f = FW.find(f => norm(f.c) === norm(x.c)); return f ? f.kw : ''; } }, { key: 'req', label: 'Required', type: 'filter', get: x => PLNAME[x.req] }, { key: 'rating', label: 'Rating', type: 'filter', get: x => x.rating }],
    assRows, x => `<tr class="${isAssFlagged(x) ? 'flag-row' : ''}"><td class="mono">${x.y}</td><td class="mono"><button type="button" class="clink" style="background:none;border:0;font:inherit;padding:0;cursor:pointer;font-weight:600" onclick="openStaffGapPage('${escArg(x.id)}')">${esc(x.id)}</button></td><td class="dim">${x.dept}</td><td class="wrap">${esc(x.c)}${scoreTag('assess', x._id)}</td><td>${PLNAME[x.req]}</td><td>${pill(x.rating)}</td></tr>`, { noAct: true });
}
function courseHref(u) {
  if (!u || u === '—') return ''; let m = u.match(/^learn\.gov\.sg · ([A-Z0-9-]+)/i); if (m) return 'https://www.learn.gov.sg/Learning/BrowseDetails?ProgCode=' + m[1];
  if (/sharepoint/i.test(u)) return ''; m = u.match(/^([a-z0-9.-]+\.[a-z]{2,})/i); return m ? 'https://www.' + m[1].replace(/^www\./, '') : '';
}
const CAT_DESCS = [
  'Covers foundational mediation principles, active listening, and de-escalation techniques for handling public disputes.',
  'Introduces statutory enforcement duties, rules of engagement, and compliance procedures for field officers.',
  'Hands-on scenario training on field deployment, public interaction, and operational compliance.',
  'Covers evidence collection, statement taking, chain of custody, and investigation case file preparation.',
  'Advanced cognitive interviewing methods, witness questioning, and structured investigative interviews.',
  'Explains statutory powers of inspection, seizure, arrest, and legal boundaries during enforcement operations.',
  'Strategies and protocols for handling public recording and body-worn camera interactions during field duties.',
  'Mandatory workplace safety, health, and environmental management induction for rail construction sites.',
  'Practical guide to EIA frameworks, pollution mitigation, and environmental monitoring on infrastructure projects.',
  'Project scheduling, critical path analysis, resource allocation, and baseline tracking in Oracle Primavera P6.',
  'Planning, conducting, and reporting internal quality management system audits in accordance with ISO 9001:2015.',
  'Missing programme title details — SharePoint link could not be fetched automatically. Click to enter programme title details manually.',
  'Comprehensive WSH regulatory compliance, site hazard identification, and safety management system auditing.',
  'Methodology for hazard identification, risk evaluation matrices, and Total Safety Management implementation.',
  'Administering civil engineering contracts, variation orders, progress claims, and contractor compliance.',
  'Complex multi-party negotiation, deadlock resolution, and stakeholder dispute settlement techniques.',
  'Structured incident investigation using 5-Whys, Fault Tree Analysis, and corrective action reporting.',
  'Creating work breakdown structures, Gantt charts, milestones, and schedule tracking in Microsoft Project.'
];
const CAT_RATINGS = [[4.7, 134], [4.8, 186], [4.6, 92], [4.5, 118], [4.7, 76], [4.8, 164], [4.1, 38], [4.9, 245], [4.7, 89], [4.6, 112], [4.3, 54], [0, 0], [4.8, 141], [4.5, 67], [4.9, 103], [4.7, 58], [4.8, 129], [4.6, 95]];
CAT.forEach((x, i) => {
  if (!x.desc) {
    const comp = x.tags?.[0]?.[0];
    x.desc = CAT_DESCS[i] || (comp ? `Equips learners with practical knowledge and applied skills in ${comp} (${x.type}, ${x.dur}).` : 'Programme title objectives and syllabus details.');
  }
  if (x.rating == null) { const r = CAT_RATINGS[i] || [4.6, 40]; x.rating = r[0]; x.reviews = r[1]; }
});
const CAT_EDIT = {};
const CAT_OBJ_EDIT = {};
let CATROWVER = {};
let CAT_EDIT_SEQ = 0;
const CONF_POOL = [96, 84, 74, 91, 88, 77, 95, 82, 69, 93, 86, 72, 98, 85, 79, 90, 81, 66, 94, 87, 75, 89, 83, 92, 71, 97];
const CAT_HIST_SEED = {
  'Basic Mediation Course': [
    { v: '2025-03', from: '2025-03-03', to: '2025-11-11', by: 'Wei Ling Tan · Upload', type: 'Self-Sourced/Public Run', dur: 'half day', desc: 'Introductory classroom session on resolving public feedback and front-counter disputes.', tags: [['Mediation & Dispute Resolution', 1]], conf: 86, st: 'Active', chg: 'First version in training catalogue' },
    { v: '2026-11', from: '2025-11-12', to: null, by: 'Daniel Koh · JOB-2611-06', type: 'e-Learning', dur: '30 mins', desc: CAT_DESCS[0], tags: [['Mediation & Dispute Resolution', 1], ['Mediation & Dispute Resolution', 2]], conf: 94, st: 'Active', chg: 'Converted from half-day workshop to 30 mins self-paced e-Learning; expanded to PL1 & PL2 (confidence 86% → 94%)' }],
  'Core Enforcement Principles': [
    { v: '2025-03', from: '2025-03-03', to: '2026-11-13', by: 'Wei Ling Tan · Upload', type: 'e-Learning', dur: '25 mins', desc: 'Overview of statutory enforcement duties for new officers.', tags: [['Regulatory Operations Management & Delivery', 1]], conf: 89, st: 'Active', chg: 'First version in training catalogue' },
    { v: '2026-11', from: '2026-11-14', to: null, by: 'Daniel Koh · JOB-2611-06', type: 'e-Learning', dur: '35 mins', desc: CAT_DESCS[1], tags: [['Regulatory Operations Management & Delivery', 1], ['Regulatory Operations Management & Delivery', 2]], conf: 96, st: 'Active', chg: 'Duration 25 mins → 35 mins; compliance module added covering PL1 & PL2 (confidence 89% → 96%)' }],
  'Fundamentals Of Investigation': [
    { v: '2025-03', from: '2025-03-03', to: '2025-11-11', by: 'Wei Ling Tan · Upload', type: 'Self-Sourced/Public Run', dur: '2 days', desc: 'Introductory statement taking and basic investigation procedures.', tags: [['Enforcement Investigation & Case Management', 1]], conf: 82, st: 'Active', chg: 'First version in training catalogue' },
    { v: '2025-11', from: '2025-11-12', to: '2026-11-13', by: 'Nurul Hassan · Upload', type: 'Self-Sourced/Public Run', dur: '2 days', desc: 'Covers evidence collection, statement taking, and case file basics.', tags: [['Enforcement Investigation & Case Management', 2]], conf: 86, st: 'Active', chg: 'Syllabus expanded with case-file exercises · mapping upgraded PL1 → PL2 (confidence 82% → 86%)' },
    { v: '2026-11', from: '2026-11-14', to: null, by: 'Daniel Koh · JOB-2611-06', type: 'Self-Sourced/Public Run', dur: '3 days', desc: CAT_DESCS[3], tags: [['Enforcement Investigation & Case Management', 2]], conf: 90, st: 'Active', chg: 'Duration 2 days → 3 days; chain of custody module added in JOB-2611-06 (confidence 86% → 90%)' }],
  'Legal Rights & Powers for Enforcement Officers': [
    { v: '2025-03', from: '2025-03-03', to: '2026-11-13', by: 'Wei Ling Tan · Upload', type: 'e-Learning', dur: '30 mins', desc: 'Overview of officer inspection powers under public transport acts.', tags: [['Regulatory Operations Management & Delivery', 1]], conf: 85, st: 'Active', chg: 'First version (2-line objective)' },
    { v: '2026-11', from: '2026-11-14', to: null, by: 'Daniel Koh · JOB-2611-06', type: 'e-Learning', dur: '40 mins', desc: CAT_DESCS[5], tags: [['Regulatory Operations Management & Delivery', 1]], conf: 93, st: 'Active', chg: 'Objective expanded from 2 to 4 lines with seizure & arrest boundaries; duration 30 → 40 mins (confidence 85% → 93%)' }],
  'WSH Induction for Rail Projects': [
    { v: '2025-03', from: '2025-03-03', to: '2026-10-01', by: 'Wei Ling Tan · Upload', type: 'In-house', dur: '3 hrs', desc: 'Site safety briefing for rail project personnel.', tags: [['Workplace Safety & Health Risk Assessment', 1]], conf: 88, st: 'Active', chg: 'First version (mapped to Workplace Safety & Health Risk Assessment)' },
    { v: '2026-10', from: '2026-10-02', to: null, by: 'Nurul Hassan · Upload', type: 'In-house', dur: '4 hrs', desc: CAT_DESCS[7], tags: [['LTA Safety, Health & Environmental Management System and Processes', 1]], conf: 97, st: 'Active', chg: 'Re-mapped after Workplace Safety & Health Risk Assessment became inactive in framework 2026-05; duration 3 hrs → 4 hrs (88% → 97%)' }],
  'Primavera P6 Fundamentals': [
    { v: '2025-03', from: '2025-03-03', to: '2026-09-17', by: 'Wei Ling Tan · Upload', type: 'e-Learning', dur: '1 day', desc: 'Basic project schedule creation in Oracle Primavera P6.', tags: [['IFD Project Management Tools and Software', 1]], conf: 81, st: 'Active', chg: 'First version in training catalogue' },
    { v: '2026-09', from: '2026-09-18', to: null, by: 'Priya Nair · Upload', type: 'Self-Sourced/Public Run', dur: '2 days', desc: CAT_DESCS[9], tags: [['IFD Project Management Tools and Software', 2]], conf: 89, st: 'Active', chg: 'Format changed e-Learning (1 day) → Workshop (2 days) with resource & baseline labs · mapping PL1 → PL2 (81% → 89%)' }],
  'Root Cause Analysis Workshop': [
    { v: '2025-03', from: '2025-03-03', to: '2026-10-01', by: 'Wei Ling Tan · Upload', type: 'In-house', dur: 'half day', desc: 'Incident review techniques for rail safety officers.', tags: [['LTA Safety, Health & Environmental Management System and Processes', 2]], conf: 79, st: 'Pending review', chg: 'First version (mapped to general WSH competency before 2026-05 framework)' },
    { v: '2026-10', from: '2026-10-02', to: null, by: 'Nurul Hassan · Upload', type: 'In-house', dur: 'half day', desc: CAT_DESCS[16], tags: [['Incident Investigation & Reporting', 2]], conf: 94, st: 'Active', chg: 'Re-mapped to new competency "Incident Investigation & Reporting" added in framework 2026-05 (confidence 79% → 94%)' }]
};
CAT.forEach((x, i) => {
  if (CAT_HIST_SEED[x.t]) { x.hist = CAT_HIST_SEED[x.t]; return; }
  const curV = x.upd ? x.upd.slice(0, 7) : '2026-11';
  const prevComp = x.tags[0]?.[0] || 'Regulatory Operations Management & Delivery';
  const prevPl = Math.max(1, (x.tags[0]?.[1] || 1) - (i % 2 === 0 ? 1 : 0));
  const prevConf = x.conf ? Math.max(64, x.conf - 6) : 0;
  x.hist = [];
  if (x.conf > 0) {
    x.hist.push({ v: '2025-03', from: '2025-03-03', to: x.upd || '2026-11-13', by: 'Wei Ling Tan · Upload', type: x.type, dur: x.dur, desc: 'Earlier syllabus version prior to 2026 training catalogue refresh.', tags: [[prevComp, prevPl]], conf: prevConf, st: prevConf >= 80 ? 'Active' : 'Pending review', chg: 'First version in training catalogue' });
  }
  x.hist.push({ v: curV, from: x.upd || '2026-11-14', to: null, by: 'Daniel Koh · JOB-2611-06', type: x.type, dur: x.dur, desc: x.desc, tags: JSON.parse(JSON.stringify(x.tags)), conf: x.conf, st: x.st, chg: x.conf > 0 ? `Programme title details refreshed in ${curV} training catalogue upload${prevPl !== (x.tags[0]?.[1] || 1) ? `; proficiency level PL${prevPl} → PL${x.tags[0]?.[1]}` : ''} (confidence ${prevConf}% → ${x.conf}%)` : 'Added in JOB-2611-06; SharePoint URL requires manual entry' });
});
function catAt(x) {
  if (!x.hist || !x.hist.length) return x;
  const selV = CATROWVER[x._id];
  return (selV && x.hist.find(h => h.v === selV)) || x.hist[x.hist.length - 1];
}
function openCatHist(id) {
  const x = CAT.find(r => r._id === id); if (!x) return;
  $('#histTitle').textContent = x.t;
  $('#histSub').textContent = `${x.p} · ${x.type} · ${x.src} · ${x.hist.length} version${x.hist.length === 1 ? '' : 's'}`;
  const recs = h => REC.filter(r => norm(r.course) === norm(x.t) && r.date >= h.from && (!h.to || r.date <= h.to));
  $('#histBody').innerHTML = `<div class="tw"><table>
  <tr><th>Version</th><th>In effect</th><th>Programme title details</th><th>Competency · proficiency level</th><th>Confidence</th><th>Status</th><th>What changed</th><th class="num">Records</th></tr>
  ${[...x.hist].reverse().map(h => {
    const n = recs(h);
    const tagHtml = h.tags && h.tags.length ? h.tags.map(t => `<span class="tag">${esc(t[0])}<span class="pl">PL${t[1]}</span></span>`).join('') : '<span class="dim">Unmapped</span>';
    const range = h.to ? `${fmtR(h.from)} – ${fmtR(h.to)}` : `${fmtR(h.from)} – today`;
    return `<tr>
      <td class="mono" style="white-space:nowrap"><b>${esc(h.v)}</b>${!h.to ? ' <span class="pill p-acc">Current</span>' : ''}<div class="dim" style="font-size:11px">${esc(h.by || '')}</div></td>
      <td class="dim" style="white-space:nowrap">${range}</td>
      <td class="wrap"><div style="font-weight:500">${esc(h.type)} · ${esc(h.dur)}</div><div class="dim" style="font-size:11.5px;margin-top:2px">${esc(h.desc || '')}</div></td>
      <td class="wrap">${tagHtml}</td>
      <td>${conf(h.conf)}</td>
      <td>${pill(h.st)}</td>
      <td class="wrap">${esc(h.chg)}</td>
      <td class="num mono">${n.length}</td>
    </tr>`;
  }).join('')}
</table></div>
<p class="hint" style="margin:12px 0 0">Each training catalogue upload or manual edit creates a new version snapshot so you can trace why a programme title's details, competency mapping, or confidence score changed over time.</p>`;
  $('#m-hist').hidden = false;
}
function nextCatConf(x, comp, pl, desc = '') {
  x._usedConfs = x._usedConfs || new Set([x.conf]);
  CAT_EDIT_SEQ++;
  const str = (comp || '') + '|' + desc;
  let h = CAT_EDIT_SEQ * 7 + (+pl || 1) * 13;
  for (let i = 0; i < str.length; i++)h = (h * 31 + str.charCodeAt(i)) % 997;
  let c = CONF_POOL[(h + CAT_EDIT_SEQ) % CONF_POOL.length];
  let g = 0;
  while ((x._usedConfs.has(c) || c === x.conf) && g < 40) { c = 65 + ((c - 65 + 7) % 34); g++; }
  if (x._usedConfs.size > 12) x._usedConfs = new Set([x.conf]);
  x._usedConfs.add(c);
  return c;
}
function startCatEdit(id) {
  const x = CAT.find(r => r._id === id); if (!x) return;
  const curC = x.tags[0]?.[0] || FW[0].c;
  const curPls = catPlsFor(x, curC);
  const inFw = FW.some(f => f.c === curC);
  CAT_EDIT[id] = { comp: curC, origComp: curC, pls: curPls.length ? curPls : [1], desc: x.desc || '', custom: !inFw && !!x.tags.length, previewConf: x.conf, changed: false };
  rCat();
}
function onCatCompSel(id, val) {
  const ed = CAT_EDIT[id], x = CAT.find(r => r._id === id); if (!ed || !x) return;
  if (val === '__custom__') { ed.custom = true; rCat(); setTimeout(() => $('#ced-inp-' + id)?.focus(), 0); return; }
  ed.custom = false; ed.comp = val; ed.previewConf = nextCatConf(x, ed.comp, ed.pls[0] || 1, ed.desc + '|' + ed.pls.join(',')); ed.changed = true;
  syncCatPreview(id, x, ed);
}
function onCatCustomInp(id, val) {
  const ed = CAT_EDIT[id], x = CAT.find(r => r._id === id); if (!ed || !x) return;
  ed.comp = val.trim() || ed.comp; ed.previewConf = nextCatConf(x, ed.comp, ed.pls[0] || 1, ed.desc + '|' + ed.pls.join(',')); ed.changed = true;
  syncCatPreview(id, x, ed);
}
function onCatPlChk(id, val, checked) {
  const ed = CAT_EDIT[id], x = CAT.find(r => r._id === id); if (!ed || !x) return;
  const p = Number(val);
  let next = checked ? [...new Set([...ed.pls, p])].sort((a, b) => a - b) : ed.pls.filter(n => n !== p);
  if (!next.length) { toast('Select at least one proficiency level'); rCat(); return; }
  ed.pls = next; ed.previewConf = nextCatConf(x, ed.comp, ed.pls[0] || 1, ed.desc + '|' + ed.pls.join(',')); ed.changed = true;
  syncCatPreview(id, x, ed);
}
function onCatDescInCompInp(id, val) {
  const ed = CAT_EDIT[id], x = CAT.find(r => r._id === id); if (!ed || !x) return;
  ed.desc = val; ed.previewConf = nextCatConf(x, ed.comp, ed.pls[0] || 1, ed.desc + '|' + ed.pls.join(',')); ed.changed = true;
  syncCatPreview(id, x, ed);
}
function syncCatPreview(id, x, ed) {
  const pc = $('#ced-pconf-' + id); if (pc) pc.textContent = ed.previewConf + '%';
  const plEl = $('#cat-pl-' + id); if (plEl) plEl.innerHTML = `<span style="display:inline-flex;gap:4px;align-items:center;white-space:nowrap">${ed.pls.map(n => plTag(n)).join('')}</span>`;
  const cc = $('#cat-conf-' + id); if (cc) cc.innerHTML = conf(ed.previewConf);
  const sc = $('#cat-st-' + id); if (sc) sc.innerHTML = pill(ed.previewConf >= thr() ? 'Active' : 'Pending review');
}
function cancelCatEdit(id) { delete CAT_EDIT[id]; rCat(); }
function saveCatEdit(id) {
  const ed = CAT_EDIT[id], x = CAT.find(r => r._id === id); if (!ed || !x) return;
  const comp = (ed.comp || '').trim();
  if (!comp) { toast('Please select or enter a competency'); return; }
  const newPls = (ed.pls && ed.pls.length) ? [...ed.pls].sort((a, b) => a - b) : [1];
  if (!ed.changed) ed.previewConf = nextCatConf(x, comp, newPls[0], ed.desc + '|' + newPls.join(','));
  const oldComp = x.tags[0]?.[0] || 'Unmapped', oldPls = catPlsFor(x, oldComp), oldConf = x.conf, oldDesc = x.desc || '';
  const oldPlsTxt = oldPls.map(n => 'P' + n).join(', ');
  const newPlsTxt = newPls.map(n => 'P' + n).join(', ');
  const old = x.tags[0] ? `${oldComp} ${oldPlsTxt} (${oldConf}%)` : `Unmapped (${oldConf}%)`;
  const newDesc = (ed.desc != null && ed.desc.trim()) ? ed.desc.trim() : oldDesc;
  const today = new Date().toISOString().slice(0, 10);
  const parts = [];
  if (oldComp !== comp || oldPlsTxt !== newPlsTxt) parts.push(`Mapping ${oldComp}${oldPlsTxt ? ' ' + oldPlsTxt : ''} → ${comp} ${newPlsTxt}`);
  if (oldDesc !== newDesc) parts.push('Programme title details updated');
  parts.push(`Confidence ${oldConf}% → ${ed.previewConf}%`);
  const otherTags = (x.tags || []).filter(t => norm(t[0]) !== norm(ed.origComp) && norm(t[0]) !== norm(comp));
  x.tags = [...newPls.map(pl => [comp, pl]), ...otherTags];
  x.desc = newDesc;
  x.conf = ed.previewConf;
  x.st = x.conf >= thr() ? 'Active' : 'Pending review';
  x.upd = today;
  _CAT_IDX = null;
  if (x.hist && x.hist.length) {
    const prev = x.hist[x.hist.length - 1];
    prev.to = today;
    const revN = x.hist.filter(h => h.v.startsWith(today.slice(0, 7))).length + 1;
    const vLbl = revN > 1 ? `${today.slice(0, 7)}·r${revN}` : today.slice(0, 7);
    x.hist.push({ v: vLbl, from: today, to: null, by: 'Nurul Hassan · Manual edit', type: x.type, dur: x.dur, desc: x.desc, tags: JSON.parse(JSON.stringify(x.tags)), conf: x.conf, st: x.st, chg: parts.join('; ') });
  }
  delete CATROWVER[id];
  delete CAT_EDIT[id];
  AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Edit competency', tg: 'CAT ' + x.t, d: `${old} → ${comp} ${newPlsTxt} (${x.conf}%)` });
  toast(`Saved competency & programme title details · Confidence ${x.conf}%`);
  rCat(); rFw(); rFwCards(); rDash();
}
function catCompCell(x, h) {
  const ed = CAT_EDIT[x._id];
  const curH = h || catAt(x);
  const isOld = curH && curH.to != null;
  if (!ed) {
    const tags = curH.tags || x.tags;
    const compNames = [...new Set(tags.map(t => t[0]))];
    const tagsHtml = compNames.length ? compNames.map(cn => `<span class="tag cat-tag" onclick="startCatEdit('${x._id}')" title="Click to edit competency manually">${esc(cn)}</span>`).join('') : '<span class="dim">Needs manual entry</span>';
    const chgHint = isOld ? `<div class="dim" style="font-size:11px;margin-top:2px" title="${esc(curH.chg)}">${esc(curH.chg)}</div>` : '';
    return `<div>${tagsHtml}${chgHint}</div>`;
  }
  const comps = [...new Set(FW.map(f => f.c))];
  if (ed.comp && !comps.includes(ed.comp) && !ed.custom) comps.unshift(ed.comp);
  const opts = comps.map(c => `<option value="${esc(c)}" ${!ed.custom && c === ed.comp ? 'selected' : ''}>${esc(c)}</option>`).join('') + `<option value="__custom__" ${ed.custom ? 'selected' : ''}>+ Custom competency…</option>`;
  return `<div class="cat-editor">
  <div class="celbl">Competency</div>
  <div class="cerow">
    <select class="cesel" onchange="onCatCompSel('${x._id}',this.value)" aria-label="Competency">${opts}</select>
  </div>
  ${ed.custom ? `<input type="text" id="ced-inp-${x._id}" value="${esc(ed.comp)}" placeholder="Enter competency name…" oninput="onCatCustomInp('${x._id}',this.value)">` : ''}
  <div class="celbl">Proficiency level(s)</div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px">
    ${[1, 2, 3, 4, 5].map(n => `<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer"><input type="checkbox" ${ed.pls.includes(n) ? 'checked' : ''} onchange="onCatPlChk('${x._id}',${n},this.checked)"><span>P${n}</span></label>`).join('')}
  </div>
  <div class="celbl">Programme Title Details (Description)</div>
  <textarea rows="2" oninput="onCatDescInCompInp('${x._id}',this.value)" placeholder="Edit programme title details / description…">${esc(ed.desc || '')}</textarea>
  <div class="cefoot">
    <span class="hint">Confidence: <b class="mono" id="ced-pconf-${x._id}">${ed.previewConf}%</b></span>
    <span class="acts">
      <button class="btn sm" onclick="cancelCatEdit('${x._id}')">Cancel</button>
      <button class="btn sm pri" onclick="saveCatEdit('${x._id}')">Save</button>
    </span>
  </div>
</div>`;
}
let EC_MODAL = null;
function openCourseModal(id) {
  const x = CAT.find(r => r._id === id); if (!x) return;
  const curC = x.tags[0]?.[0] || FW[0].c;
  const curPls = catPlsFor(x, curC);
  const initPls = curPls.length ? curPls : [1];
  const comps = [...new Set(FW.map(f => f.c))];
  if (curC && !comps.includes(curC)) comps.unshift(curC);
  EC_MODAL = { id, origComp: curC, previewConf: x.conf, changed: false };
  $('#ecModalTitle').textContent = 'Edit programme title';
  $('#ecModalSub').textContent = `${x.t} · Version ${x.hist?.[x.hist.length - 1]?.v || x.upd}`;
  const types = ['e-Learning', 'Self-Sourced/Public Run', 'In-house'];
  if (x.type && !types.includes(x.type)) types.push(x.type);
  const srcs = ['Public', 'In-house', 'External'];
  if (x.src && !srcs.includes(x.src)) srcs.push(x.src);
  const reqStar = '<span style="color:var(--bad)"> *</span>';
  const urlOpt = (x.src === 'In-house' || x.type === 'In-house');
  $('#ecModalBody').innerHTML = `
  <label class="fld"><span>Programme title${reqStar}</span><input type="text" id="ecTitle" value="${esc(x.t)}" required oninput="onEcModalChange()"></label>
  <label class="fld"><span>Programme title details (description &amp; learning objectives)${reqStar}</span><textarea id="ecDesc" rows="3" required style="font:inherit;font-size:13px;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink);resize:vertical" oninput="onEcModalChange()">${esc(x.desc || '')}</textarea></label>
  <div class="grid g2" style="gap:10px">
    <label class="fld"><span>Provider${reqStar}</span><input type="text" id="ecProv" value="${esc(x.p === '—' || x.p === 'missing' ? '' : x.p)}" required placeholder="e.g. CSC, LTA Academy" oninput="onEcModalChange()"></label>
    <label class="fld"><span>Type / Format${reqStar}</span><select id="ecType" required onchange="onEcModalChange()">${types.map(t => `<option ${t === x.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label class="fld"><span>Duration${reqStar}</span><input type="text" id="ecDur" value="${esc(x.dur === '—' ? '' : x.dur)}" required placeholder="e.g. 30 mins, 4 hrs, 2 days" oninput="onEcModalChange()"></label>
    <label class="fld"><span>Source${reqStar}</span><select id="ecSrc" required onchange="onEcModalChange()">${srcs.map(s => `<option ${s === x.src ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
  </div>
  <label class="fld"><span>Programme title URL / Reference code<span id="ecUrlReq">${urlOpt ? ' <span class="dim" style="font-weight:400">(optional for In-house)</span>' : reqStar}</span></span><input type="text" id="ecUrl" value="${esc(x.url === '—' ? '' : x.url)}" ${urlOpt ? '' : 'required'} placeholder="e.g. learn.gov.sg · DLC-MED01"></label>
  <div class="mfoot">
    <button class="btn lg" onclick="$('#m-course').hidden=true">Cancel</button>
    <button class="btn pri lg" onclick="saveCourseModal()">Save changes</button>
  </div>`;
  $('#m-course').hidden = false;
  setTimeout(() => $('#ecTitle')?.focus(), 0);
}
function onEcCompChange() {}
function onEcModalChange() {
  const src = $('#ecSrc')?.value || '', type = $('#ecType')?.value || '';
  const urlOpt = (src === 'In-house' || type === 'In-house');
  const reqEl = $('#ecUrlReq'), urlEl = $('#ecUrl');
  if (reqEl) reqEl.innerHTML = urlOpt ? ' <span class="dim" style="font-weight:400">(optional for In-house)</span>' : '<span style="color:var(--bad)"> *</span>';
  if (urlEl) urlEl.required = !urlOpt;
}
function saveCourseModal() {
  if (!EC_MODAL) return;
  const x = CAT.find(r => r._id === EC_MODAL.id); if (!x) return;
  const t = $('#ecTitle').value.trim();
  const desc = $('#ecDesc').value.trim();
  const p = $('#ecProv').value.trim();
  const type = $('#ecType').value;
  const dur = $('#ecDur').value.trim();
  const src = $('#ecSrc').value;
  const urlRaw = $('#ecUrl').value.trim();
  const urlOpt = (src === 'In-house' || type === 'In-house');
  if (!t) { toast('Programme title is required'); $('#ecTitle').focus(); return; }
  if (!desc) { toast('Programme title details are required'); $('#ecDesc').focus(); return; }
  if (!p) { toast('Provider is required'); $('#ecProv').focus(); return; }
  if (!type) { toast('Type / Format is required'); $('#ecType').focus(); return; }
  if (!dur) { toast('Duration is required'); $('#ecDur').focus(); return; }
  if (!src) { toast('Source is required'); $('#ecSrc').focus(); return; }
  if (!urlOpt && !urlRaw) { toast('Programme title URL / Reference code is required'); $('#ecUrl').focus(); return; }
  const url = urlRaw || '—';
  const parts = [];
  if (x.t !== t) parts.push(`Name “${x.t}” → “${t}”`);
  if (x.p !== p) parts.push(`Provider ${x.p} → ${p}`);
  if (x.type !== type) parts.push(`Type ${x.type} → ${type}`);
  if (x.dur !== dur) parts.push(`Duration ${x.dur} → ${dur}`);
  if (x.src !== src) parts.push(`Source ${x.src} → ${src}`);
  if (x.url !== url) parts.push('URL updated');
  if ((x.desc || '') !== desc) parts.push('Programme title details updated');
  const today = new Date().toISOString().slice(0, 10);
  x.t = t; x.desc = desc; x.p = p; x.type = type; x.dur = dur; x.src = src; x.url = url;
  x.upd = today;
  _CAT_IDX = null;
  if (x.hist && x.hist.length) {
    const prev = x.hist[x.hist.length - 1];
    prev.to = today;
    const revN = x.hist.filter(h => h.v.startsWith(today.slice(0, 7))).length + 1;
    const vLbl = revN > 1 ? `${today.slice(0, 7)}·r${revN}` : today.slice(0, 7);
    x.hist.push({ v: vLbl, from: today, to: null, by: 'Nurul Hassan · Edit programme title', type: x.type, dur: x.dur, desc: x.desc, tags: JSON.parse(JSON.stringify(x.tags || [])), conf: x.conf, st: x.st, chg: parts.join('; ') || 'Programme details updated' });
  }
  delete CATROWVER[x._id];
  AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Edit programme title', tg: 'CAT ' + x.t, d: parts.join('; ') || 'Programme details updated' });
  $('#m-course').hidden = true;
  EC_MODAL = null;
  toast('Programme title saved');
  rCat(); rFw(); rFwCards(); rDash();
}
let CAT_DETAIL = null, CAT_DET_Q = '', CAT_DET_TAB = 'rec', CAT_ATTN_ONLY = false;
const CAT_DET_F = { fw: [], lib: [], pl: [], st: [], attn: [] };
let CAT_DET_FILT_OPEN = false, CAT_DET_FILT_CAT = 'all', CAT_DET_FILT_GROUPS = [];
function setCatDetQuery(val) { CAT_DET_Q = val; rCat(); }
function toggleCatDetMs(key, val) {
  const arr = CAT_DET_F[key], s = String(val), i = arr.indexOf(s);
  if (i >= 0) arr.splice(i, 1); else arr.push(s);
  if (key === 'pl') arr.sort((a, b) => Number(a) - Number(b));
  rCat();
}
function toggleSelectAllCatDetFilt() {
  const groups = CAT_DET_FILT_CAT === 'all' ? CAT_DET_FILT_GROUPS : CAT_DET_FILT_GROUPS.filter(g => g.key === CAT_DET_FILT_CAT);
  const allSel = groups.length && groups.every(g => g.opts.every(o => (CAT_DET_F[g.key] || []).includes(String(o.v))));
  groups.forEach(g => {
    CAT_DET_F[g.key] = allSel ? [] : g.opts.map(o => String(o.v));
    if (g.key === 'pl' && !allSel) CAT_DET_F[g.key].sort((a, b) => Number(a) - Number(b));
  });
  rCat();
}
function clearCatDetFilter() {
  CAT_DET_Q = ''; CAT_DET_F.fw = []; CAT_DET_F.lib = []; CAT_DET_F.pl = []; CAT_DET_F.st = []; CAT_DET_F.attn = [];
  rCat();
}
function linkedFrameworksForCourse(c) {
  const h = catAt(c);
  const tagNames = new Set((h.tags || c.tags || []).map(t => norm(t[0])));
  if (!tagNames.size) return [];
  return FW.filter(f => tagNames.has(norm(f.c)) || (f.hist || []).some(o => tagNames.has(norm(o.c || f.c))));
}
let _ASS_CACHE_REV = 0, _ASS_CACHE_KEY = '', _ASS_CACHE = null;
function bumpAssCache() { _ASS_CACHE_REV++; }
function _getCourseAssIdx() {
  const key = `${REC.length}|${ASSESS.length}|${_ASS_CACHE_REV}`;
  if (_ASS_CACHE && _ASS_CACHE_KEY === key) return _ASS_CACHE;
  const compRecsByCourse = new Map();
  const compStaffByCourse = new Map();
  visRec().forEach(r => {
    if (r.st !== 'Completed') return;
    const ck = norm(r.course);
    if (!compRecsByCourse.has(ck)) {
      compRecsByCourse.set(ck, []);
      compStaffByCourse.set(ck, new Set());
    }
    compRecsByCourse.get(ck).push(r);
    compStaffByCourse.get(ck).add(r.id);
  });
  const assByCourse = new Map();
  const assByComp = new Map();
  ASSESS.forEach(a => {
    if (a.course) {
      const ck = norm(a.course);
      if (!assByCourse.has(ck)) assByCourse.set(ck, []);
      assByCourse.get(ck).push(a);
    } else {
      const k = norm(a.c);
      if (!assByComp.has(k)) assByComp.set(k, []);
      assByComp.get(k).push(a);
    }
  });
  _ASS_CACHE = { compRecsByCourse, compStaffByCourse, assByCourse, assByComp };
  _ASS_CACHE_KEY = key;
  return _ASS_CACHE;
}
function courseCompletedAss(c, h = catAt(c)) {
  if (!c) return [];
  const idx = _getCourseAssIdx();
  const ck = norm(c.t);
  const compRecs = idx.compRecsByCourse.get(ck);
  if (!compRecs || !compRecs.length) return [];
  const compStaff = idx.compStaffByCourse.get(ck);
  const compSet = new Set((h.tags || c.tags || []).map(t => norm(t[0])));
  const seen = new Set();
  const out = [];
  const tryPush = a => {
    if (!compStaff.has(a.id)) return;
    const k = `${a.id}|${norm(a.c)}|${a.req}|${a.y}`;
    if (seen.has(k)) return;
    seen.add(k);
    out.push(a);
  };
  (idx.assByCourse.get(ck) || []).forEach(tryPush);
  compSet.forEach(cn => (idx.assByComp.get(cn) || []).forEach(tryPush));
  return out.slice(0, compRecs.length);
}

function openCatDetail(id, keepTrail = false, tab = 'rec') {
  CAT_DETAIL = id || null;
  Object.keys(CAT_OBJ_EDIT).forEach(k => delete CAT_OBJ_EDIT[k]);
  CAT_DET_Q = '';
  CAT_DET_F.fw = []; CAT_DET_F.lib = []; CAT_DET_F.pl = []; CAT_DET_F.st = []; CAT_DET_F.attn = [];
  CAT_DET_FILT_OPEN = false; CAT_DET_FILT_CAT = 'all';
  CAT_DET_TAB = tab === 'ass' ? 'ass' : 'rec';
  if (!keepTrail) NAV_TRAIL = id ? [{ label: 'Training Catalogues', fn: () => openCatDetail(null) }] : [];
  if (CUR_PAGE !== 'catalog') { go('catalog', true); return; }
  rCat();
  resetPageScroll();
  pushNavHistory();
}
const PL_OBJ_VERBS = {
  1: 'Demonstrate foundational awareness and follow standard procedures for',
  2: 'Apply core practices and execute routine operational tasks in',
  3: 'Analyse situations independently, resolve non-routine cases, and guide peers in',
  4: 'Lead cross-team initiatives, evaluate controls, and refine standards for',
  5: 'Set organisational strategy, govern agency-wide frameworks, and mentor leaders in'
};
function fwLevelObjectiveDesc(fw, pl) {
  const n = Number(pl) || 1;
  const full = fw && fw.c ? fw.c : 'this competency';
  const parts = full.split(' — ');
  const topic = parts[0];
  const focus = parts[1] ? ` (${parts[1]})` : '';
  const verb = PL_OBJ_VERBS[n] || PL_OBJ_VERBS[2];
  return `${verb} ${topic}${focus}.`;
}
function fwLinkConf(c, h, fw) {
  const k = norm(fw.c);
  const rev = c && c.fwReviews && c.fwReviews[k];
  if (rev && rev.conf != null) return rev.conf;
  const tags = (h && h.tags) || c.tags || [];
  return norm(tags[0]?.[0]) === k ? (h.conf ?? c.conf ?? 0) : pairConf(fw, c);
}
function fwLinkRevStatus(c, fw) {
  return (c && c.fwReviews && c.fwReviews[norm(fw.c)]?.st) || '';
}
function reviewCatFwLink(catId, fwId, decision) {
  const c = CAT.find(r => r._id === catId), fw = FW.find(f => f._id === fwId);
  if (!c || !fw) return;
  const h = catAt(c), k = norm(fw.c), thrVal = thr();
  c.fwReviews = c.fwReviews || {};
  const plsTxt = catPlsFor(c, fw.c).map(n => 'PL' + n).join(', ') || 'Linked proficiency levels';
  if (decision === 'approve') {
    c.fwReviews[k] = { st: 'Approved', conf: 100, by: 'Nurul Hassan', at: 'Just now' };
    const fws = linkedFrameworksForCourse(c);
    const allOk = fws.every(f => fwLinkConf(c, h, f) >= thrVal && fwLinkRevStatus(c, f) !== 'Rejected');
    if (norm((h.tags || c.tags || [])[0]?.[0]) === k || allOk) {
      h.conf = 100;
      if (!h.to) c.conf = 100;
      if (allOk) {
        h.st = 'Active'; h.appr = true;
        if (!h.to) { c.st = 'Active'; c.appr = true; }
      }
    }
    AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Approve mapping', tg: 'CAT ' + c.t, d: `${fw.c} (${plsTxt}) approved → Confidence 100%` });
    toast(`Approved “${fw.c}” · Confidence 100%`);
  } else {
    const prevConf = fwLinkConf(c, h, fw);
    const nextConf = prevConf < thrVal ? prevConf : 65;
    c.fwReviews[k] = { st: 'Rejected', conf: nextConf, by: 'Nurul Hassan', at: 'Just now' };
    if (norm((h.tags || c.tags || [])[0]?.[0]) === k || h.conf >= thrVal) {
      h.conf = Math.min(h.conf ?? nextConf, nextConf);
      if (!h.to) c.conf = h.conf;
    }
    h.st = 'Pending review'; h.appr = false;
    if (!h.to) { c.st = 'Pending review'; c.appr = false; }
    AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Reject mapping', tg: 'CAT ' + c.t, d: `${fw.c} (${plsTxt}) rejected — needs review again (${nextConf}%)` });
    toast(`Rejected “${fw.c}” — still needs review`);
  }
  _CAT_IDX = null; bumpAssCache();
  rCat(); rFw(); rFwCards(); rDash();
}
function catDetFwCardHtml(c, h, fw) {
  const coursePls = catPlsFor(c, fw.c), fwActivePls = activePlsOf(fw.pl), compArg = escArg(fw.c), courseArg = escArg(c.t);
  const shownPls = coursePls.length ? coursePls : fwActivePls;
  const fwConf = fwLinkConf(c, h, fw), revSt = fwLinkRevStatus(c, fw);
  const needsReview = fwConf < thr() || revSt === 'Rejected';
  return `<div class="fw-vbox${needsReview ? ' flag' : ''}" style="cursor:pointer" onclick="openFwFromCat('${c._id}','${courseArg}','${fw._id}')">
    ${needsReview ? `<span class="fw-vb-dot" title="${revSt === 'Rejected' ? 'Rejected · needs review again' : 'Needs review · confidence below ' + thr() + '%'}"></span>` : ''}
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
      <div style="min-width:0">
        <b style="color:var(--accent)">${esc(fw.c)}</b>
        <div class="dim" style="font-size:12px;margin-top:3px;margin-bottom:6px">${esc(fw.fw)} · ${esc(fw.lib)}</div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${pill(fwDisplayStatus(fw, fw))}${revSt === 'Approved' ? `<span class="pill p-good">Approved</span>` : revSt === 'Rejected' ? `<span class="pill p-bad">Rejected · Needs review</span>` : ''}</div>
      </div>
      <div class="actc" style="flex:none;display:flex;gap:6px;align-items:center">
        ${CAT_DET_EDIT[c._id]
          ? `<button class="ib del" type="button" title="Move out" aria-label="Move out" onclick="event.stopPropagation();unlinkCourseFromFw('${fw._id}','${c._id}')">${SVG.moveOut}</button>`
          : `<span class="clink" style="font-size:15px;line-height:1.2;flex:none" title="View competency details">→</span>`}
      </div>
    </div>
    ${CAT_DET_EDIT[c._id] ? `<div style="margin:6px 0"><div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap" onclick="event.stopPropagation()"><span class="dim" style="font-size:11px;margin-right:2px">Proficiency Levels:</span>${fwActivePls.map(n => `<button type="button" class="btn sm ${coursePls.includes(n) ? 'pri' : 'out'}" style="padding:2px 7px;min-height:22px;font-size:11px" onclick="event.stopPropagation();toggleCoursePl('${c._id}','${compArg}',${n})">PL${n}</button>`).join('')}</div></div>` : ''}
    <div style="margin:4px 0 8px;display:flex;flex-direction:column;gap:4px;padding:7px 9px;border-radius:7px;background:rgba(255,255,255,.7);border:1px solid var(--line2)">
      <div class="dim" style="font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:.04em">Proficiency level objective${shownPls.length > 1 ? 's' : ''}</div>
      ${shownPls.map(n => `<div style="display:flex;align-items:flex-start;gap:6px;font-size:11.5px;line-height:1.4;color:var(--ink2)"><b class="mono" style="color:var(--ink);flex:none">PL${n}</b><span>${esc(fwLevelObjectiveDesc(fw, n))}</span></div>`).join('')}
    </div>
    <div style="margin-top:auto;padding-top:8px;border-top:1px solid var(--line2);display:flex;flex-direction:column;gap:8px;font-size:12px">
      <div style="display:flex;flex-direction:column;gap:5px">
        <div class="dim" style="font-size:11px">Confidence</div>
        ${shownPls.map(n => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">${plTag(n)}<span>${conf(catPlConf(c, fw.c, n, fwConf))}</span></div>`).join('')}
      </div>
      ${needsReview ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px dashed var(--line)" onclick="event.stopPropagation()">
        <span class="dim" style="font-size:11px">${revSt === 'Rejected' ? 'Review required again' : 'Needs review'}</span>
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="btn sm out" style="color:var(--bad);border-color:rgba(185,28,28,.35);background:var(--panel)" onclick="event.stopPropagation();reviewCatFwLink('${c._id}','${fw._id}','reject')">Reject</button>
          <button type="button" class="btn sm pri" onclick="event.stopPropagation();reviewCatFwLink('${c._id}','${fw._id}','approve')">Approve</button>
        </div>
      </div>` : ''}
    </div>
  </div>`;
}
function startCatObjEdit(id) {
  CAT_OBJ_EDIT[id] = true;
  rCat();
  setTimeout(() => {
    const el = $('#cat-edit-title-' + id) || $('#cat-obj-inp-' + id);
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }, 0);
}
function cancelCatObjEdit(id) {
  delete CAT_OBJ_EDIT[id];
  rCat();
}
function saveCatObjEdit(id) {
  const c = CAT.find(r => r._id === id), inp = $('#cat-obj-inp-' + id);
  if (!c || !inp) return;
  const titleVal = ($('#cat-edit-title-' + id)?.value || c.t || '').trim();
  const stVal = $('#cat-edit-st-' + id)?.value || '';
  const pVal = ($('#cat-edit-p-' + id)?.value || '').trim();
  const srcVal = $('#cat-edit-src-' + id)?.value || '';
  const typeVal = $('#cat-edit-type-' + id)?.value || '';
  const durVal = ($('#cat-edit-dur-' + id)?.value || '').trim();
  const urlVal = ($('#cat-edit-url-' + id)?.value || '').trim();
  const descVal = inp.value.trim();
  if (!titleVal) { toast('Programme title cannot be empty'); return; }
  if (!descVal) { toast('Learning objective cannot be empty'); return; }
  const h = catAt(c);
  const isOldVer = !!h.to;
  confirmSaveModal(isOldVer, () => {
    const latestH = c.hist && c.hist.length ? c.hist[c.hist.length - 1] : null;
    c.t = titleVal;
    c.p = pVal || '—';
    if (srcVal) c.src = srcVal;
    c.url = urlVal;
    c.desc = descVal;
    h.desc = descVal;
    if (stVal) h.st = stVal;
    if (typeVal) h.type = typeVal;
    h.dur = durVal || '—';
    if (latestH && latestH !== h) {
      latestH.desc = descVal;
      if (stVal) latestH.st = stVal;
      if (typeVal) latestH.type = typeVal;
      latestH.dur = durVal || '—';
    }
    if (stVal) c.st = stVal;
    if (typeVal) c.type = typeVal;
    c.dur = durVal || '—';
    delete CAT_OBJ_EDIT[id];
    delete CATROWVER[c._id];
    _CAT_IDX = null;
    AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Edit programme details', tg: 'CAT ' + c.t, d: 'Programme title details updated' });
    toast('Programme details saved');
    rCat(); rDash();
  });
}
function toggleCatStatus(id, on) {
  const c = CAT.find(r => r._id === id);
  if (!c) return;
  const h = catAt(c);
  const prevSt = (h && h.st) || c.st || 'Active';
  const nextSt = on ? 'Active' : 'Inactive';
  if (h) h.st = nextSt;
  const latestH = c.hist && c.hist.length ? c.hist[c.hist.length - 1] : null;
  if (!h || h === latestH) c.st = nextSt;
  _CAT_IDX = null;
  AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Edit programme title', tg: 'CAT ' + c.t, d: `${prevSt} → ${nextSt}` });
  toast(`${c.t}: ${nextSt}`);
  rCat();
  if (typeof rFw === 'function') rFw();
  if (typeof rFwCards === 'function') rFwCards();
  if (typeof rDash === 'function') rDash();
}
function openCatReviewPopup(id) {
  const c = CAT.find(r => r._id === id);
  if (!c) return;
  const h = catAt(c);
  const modEl = $('#m-confirm'), okEl = $('#cfOk');
  if (!modEl || !okEl) return;
  const foot = okEl.parentElement;
  const cancelBtn = foot.querySelector('button:not(#cfOk):not(.cf-rej)');
  if (cancelBtn) cancelBtn.style.display = 'none';
  const prevRej = foot.querySelector('.cf-rej');
  if (prevRej) prevRej.remove();
  const cleanup = () => {
    modEl.hidden = true;
    if (cancelBtn) cancelBtn.style.display = '';
    const rj = foot.querySelector('.cf-rej');
    if (rj) rj.remove();
    okEl.textContent = 'Delete';
    okEl.style.background = 'var(--bad)';
    okEl.style.borderColor = 'var(--bad)';
  };
  const applyDecision = (nextSt, label) => {
    cleanup();
    if (h) {
      h.st = nextSt; h.appr = nextSt === 'Active';
      if (nextSt === 'Active') h.conf = Math.max(Number(h.conf || 0), 100);
    }
    const latestH = c.hist && c.hist.length ? c.hist[c.hist.length - 1] : null;
    if (!h || h === latestH) {
      c.st = nextSt; c.appr = nextSt === 'Active';
      if (nextSt === 'Active') c.conf = Math.max(Number(c.conf || 0), 100);
    }
    _CAT_IDX = null;
    AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: `${label} programme review`, tg: 'CAT ' + c.t, d: `Pending review → ${nextSt}` });
    toast(`${label} “${c.t}” · Status: ${nextSt}`);
    rCat();
    if (typeof rFw === 'function') rFw();
    if (typeof rFwCards === 'function') rFwCards();
    if (typeof rDash === 'function') rDash();
  };
  const confVal = h.conf ?? c.conf ?? 0;
  $('#cfTitle').textContent = 'Review programme title';
  $('#cfText').textContent = `“${c.t}” is currently Pending review (confidence ${confVal}%).`;
  const rejBtn = document.createElement('button');
  rejBtn.type = 'button';
  rejBtn.className = 'btn lg out cf-rej';
  rejBtn.style.color = 'var(--bad)';
  rejBtn.style.borderColor = 'rgba(185,28,28,.35)';
  rejBtn.textContent = 'Reject';
  rejBtn.onclick = () => applyDecision('Inactive', 'Rejected');
  foot.insertBefore(rejBtn, okEl);
  okEl.textContent = 'Approve';
  okEl.style.background = 'var(--good)';
  okEl.style.borderColor = 'var(--good)';
  okEl.onclick = () => applyDecision('Active', 'Approved');
  const closeX = modEl.querySelector('.x');
  if (closeX) closeX.onclick = cleanup;
  modEl.onclick = e => { if (e.target === modEl) cleanup(); };
  modEl.hidden = false;
}
let CAT_DET_VIEW = 'cards';
function rCatDetail(c) {
  const tblWrap = $('#catTableWrap'), barEl = $('#catBar'), cardsEl = $('#catCards'), pgEl = $('#pg-catalog'), topActsEl = $('#topActions'), titleEl = $('#title');
  if (topActsEl && CUR_PAGE === 'catalog') topActsEl.innerHTML = '';
  if (titleEl && CUR_PAGE === 'catalog') titleEl.textContent = 'Programme title details';
  if (tblWrap) tblWrap.hidden = true;
  if (pgEl) pgEl.hidden = true;
  const h = catAt(c), fws = linkedFrameworksForCourse(c), recs = visRec().filter(r => norm(r.course) === norm(c.t)), u = courseHref(c.url), ql = (CAT_DET_Q || '').trim().toLowerCase();
  const filteredFws = fws.filter(fw => {
    const coursePls = catPlsFor(c, fw.c), fwAttn = (fwLinkConf(c, h, fw) < thr() || fwLinkRevStatus(c, fw) === 'Rejected') ? 'Needs attention' : 'Healthy';
    return (!ql || (fw.c + ' ' + fw.fw + ' ' + fw.lib).toLowerCase().includes(ql)) && (!CAT_DET_F.fw.length || CAT_DET_F.fw.includes(fw.fw)) && (!CAT_DET_F.lib.length || CAT_DET_F.lib.includes(fw.lib)) && (!CAT_DET_F.pl.length || coursePls.some(n => CAT_DET_F.pl.includes(String(n)))) && (!CAT_DET_F.st.length || CAT_DET_F.st.includes(fw.st || 'Active')) && (!CAT_DET_F.attn.length || CAT_DET_F.attn.includes(fwAttn));
  });
  const catFiltGroups = [
    { key: 'fw', label: 'Competency Framework', opts: [...new Set(fws.map(fw => fw.fw))].filter(Boolean).sort().map(v => ({ v, l: v })) },
    { key: 'lib', label: 'Competency Library', opts: [...new Set(fws.map(fw => fw.lib))].filter(Boolean).sort().map(v => ({ v, l: v })) },
    { key: 'pl', label: 'Proficiency level', opts: [1, 2, 3, 4, 5].map(n => ({ v: String(n), l: 'PL' + n })) },
    { key: 'st', label: 'Status', opts: [...new Set(['Active', 'Inactive', ...fws.map(fw => fw.st || 'Active')])].filter(Boolean).map(s => ({ v: s, l: s })) },
    { key: 'attn', label: 'Review status', opts: [{ v: 'Healthy', l: 'Healthy' }, { v: 'Needs attention', l: 'Needs attention' }] }
  ].filter(g => g.opts.length);
  CAT_DET_FILT_GROUPS = catFiltGroups;
  const catChips = [
    CAT_DET_Q ? `<button class="fc-chip" type="button" onclick="setCatDetQuery('')">Search: ${esc(CAT_DET_Q)} ×</button>` : '',
    ...CAT_DET_F.fw.map(v => `<button class="fc-chip" type="button" onclick="toggleCatDetMs('fw','${escArg(v)}')">Competency Framework: ${esc(v)} ×</button>`),
    ...CAT_DET_F.lib.map(v => `<button class="fc-chip" type="button" onclick="toggleCatDetMs('lib','${escArg(v)}')">Competency Library: ${esc(v)} ×</button>`),
    ...CAT_DET_F.pl.map(n => `<button class="fc-chip" type="button" onclick="toggleCatDetMs('pl','${n}')">Proficiency Level: PL${n} ×</button>`),
    ...CAT_DET_F.st.map(v => `<button class="fc-chip" type="button" onclick="toggleCatDetMs('st','${escArg(v)}')">Status: ${esc(v)} ×</button>`),
    ...CAT_DET_F.attn.map(v => `<button class="fc-chip" type="button" onclick="toggleCatDetMs('attn','${escArg(v)}')">Health: ${esc(v)} ×</button>`)
  ].filter(Boolean);
  const keepCatFwFocus = document.activeElement && document.activeElement.id === 'catDetFwQ';
  const catFwSelStart = keepCatFwFocus ? document.activeElement.selectionStart : null;
  const isCurrentVer = !h.to;
  const verLblDT = fmtVerDT(h.from || h.v, isCurrentVer ? '16:10' : '09:00');
  const verPicker = renderVerPickHtml(`${verLblDT}${isCurrentVer ? ' · Current' : ' · Previous'}`, esc(h.chg || ''), 'Select programme title version', `CATROWVER['${c._id}']=this.value;rCat()`, [...(c.hist || [])].reverse().map(o => `<option value="${esc(o.v)}" ${o.v === h.v ? 'selected' : ''}>${esc(fmtVerDT(o.from || o.v, !o.to ? '16:10' : '09:00'))}${!o.to ? ' · Current' : ''}</option>`).join(''));
  if (!NAV_TRAIL.length) NAV_TRAIL = [{ label: 'Training Catalogues', fn: () => openCatDetail(null) }];
  if (barEl) barEl.innerHTML = renderTrailHtml(c.t);
  if (!cardsEl) return;
  cardsEl.hidden = false;
  const linkedFwSet = new Set(fws.map(f => f._id)), aq = (CAT_ADD_Q[c._id] || '').trim().toLowerCase();
  const unlinkedFws = CAT_ADD_OPEN[c._id] ? FW.filter(f => !linkedFwSet.has(f._id) && (!aq || (f.c + ' ' + f.fw + ' ' + f.lib).toLowerCase().includes(aq))).map(fw => ({ fw, lConf: pairConf(fw, c) })).sort((a, b) => b.lConf - a.lConf).slice(0, 20) : [];
  const catMissing = (!c.p || c.p === '—' || c.p === 'missing' || !h.dur || h.dur === '—' || /sharepoint/i.test(c.url || ''));
  const catUntagged = fws.length === 0;
  const catNeedsAct = catMissing || catUntagged || isCourseFlagged(c, h);
  cardsEl.innerHTML = `<div class="fc-det-card">
    ${!isCurrentVer ? oldVerBannerHtml(verLblDT, `delete CATROWVER['${c._id}'];rCat()`) : ''}
    <div class="fc-det-head">
      <div><div class="fc-dir-title" style="font-size:17px"><span>${u ? `<a class="clink" href="${u}" target="_blank" rel="noopener">${esc(c.t)}</a>` : esc(c.t)}</span></div></div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${(c.hist && c.hist.length) ? verPicker : ''}<button class="btn sm out" type="button" style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap" title="View Audit Log for this version" onclick="openAuditForVersion('${escArg(c.t)}','${escArg(verLblDT)}','${escArg(h.from || '')}','${escArg(h.to || '')}')"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Audit log</span></button><button class="btn sm out" type="button" style="position:relative;display:inline-flex;align-items:center;gap:5px;white-space:nowrap" onclick="openCourseModal('${c._id}')">${EDIT_PEN_ICO}<span>Edit</span>${catMissing ? `<span class="fw-vb-dot" title="Missing fields"></span>` : ''}</button></div>
    </div>
    <div style="padding:14px 20px;border-bottom:1px solid var(--line2);background:var(--panel2)">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px 16px;font-size:12.5px">
        <div><div class="dim" style="font-size:12px;margin-bottom:3px">Status</div>${(h.st || 'Active') === 'Pending review'
          ? `<button type="button" class="pill p-rev" style="cursor:pointer;border:1px solid rgba(124,58,237,.35);font:inherit" onclick="openCatReviewPopup('${c._id}')" title="Click to review and accept">Pending review</button>`
          : `<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer;padding:2px 9px 2px 5px;border-radius:999px;border:1px solid var(--line);background:var(--panel)" title="Toggle Active / Inactive"><input type="checkbox" class="sw g" ${(h.st || 'Active') === 'Active' ? 'checked' : ''} onchange="toggleCatStatus('${c._id}',this.checked)" aria-label="Toggle status for ${esc(c.t)}"><span style="font-size:12px;font-weight:600;color:${(h.st || 'Active') === 'Active' ? 'var(--good)' : 'var(--ink3)'}">${esc(h.st || 'Active')}</span></label>`}</div>
        <div><div class="dim" style="font-size:12px;margin-bottom:3px">Provider</div><b>${esc(c.p || '—')}</b></div>
        <div><div class="dim" style="font-size:12px;margin-bottom:3px">Source</div><span class="pill p-dim">${esc(c.src || '—')}</span></div>
        <div><div class="dim" style="font-size:12px;margin-bottom:3px">Type</div><b>${esc(h.type || '—')}</b></div>
        <div><div class="dim" style="font-size:12px;margin-bottom:3px">Duration</div><b>${esc(h.dur || '—')}</b></div>
      </div>
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line2)">
        <div class="dim" style="font-size:12px;margin-bottom:5px">Learning objective</div>
        <div style="font-size:13px;line-height:1.5;color:var(--ink)">${esc(h.desc || c.desc || '—')}</div>
      </div>
    </div>
    <div style="padding:14px 20px;border-bottom:1px solid var(--line2);display:flex;align-items:center;gap:18px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
        <div class="fc-det-stat" style="padding:0"><b>${fws.length}</b><span>Linked competenc${fws.length === 1 ? 'y' : 'ies'}</span></div>
        <div class="fc-det-stat" style="padding:0"><b>${recs.length}</b><span>Training record${recs.length === 1 ? '' : 's'}</span></div>
      </div>
      <div style="margin-left:auto;display:flex;align-items:center;gap:8px">
        <button class="btn sm" type="button" style="display:inline-flex;align-items:center;justify-content:space-between;gap:8px" onclick="openCourseRecords('${c._id}')"><span>View records (${recs.length})</span><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></button>
      </div>
    </div>
    <div class="fc-det-body">
      <div class="fc-det-bar">
        <div style="display:flex;align-items:center;gap:10px"><b style="font-size:14px">Linked competencies (${fws.length})</b></div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="btn sm ${CAT_ADD_OPEN[c._id] ? 'out' : 'pri'}" style="position:relative" type="button" onclick="CAT_ADD_OPEN['${c._id}']=!CAT_ADD_OPEN['${c._id}'];rCat();if(CAT_ADD_OPEN['${c._id}'])setTimeout(()=>$('#cat-add-q-${c._id}')?.focus(),0)">${CAT_ADD_OPEN[c._id] ? 'Close' : '+ Add competency'}${catUntagged ? `<span class="fw-vb-dot" title="No competencies tagged"></span>` : ''}</button>
        </div>
      </div>
      ${CAT_ADD_OPEN[c._id] ? `<div class="fw-add-wrap" style="border-top:0;padding-top:0;margin-bottom:14px">
        <div class="fw-add-inp">${SVG.search}<input type="text" id="cat-add-q-${c._id}" value="${esc(CAT_ADD_Q[c._id] || '')}" placeholder="Search competencies to move in…" oninput="CAT_ADD_Q['${c._id}']=this.value;rCat();setTimeout(()=>{const el=$('#cat-add-q-${c._id}');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}},0)"></div>
        <div class="fw-add-drop" id="cat-add-drop-${c._id}">${unlinkedFws.length ? unlinkedFws.map(({ fw, lConf }) => {
    const fwActivePls = activePlsOf(fw.pl);
    const availPls = fwActivePls.length ? fwActivePls : [1, 2, 3, 4, 5];
    return `<div class="fw-add-item"><div style="flex:1;min-width:220px"><b>${esc(fw.c)}</b> <span class="dim">· ${esc(fw.fw)} · ${esc(fw.lib)}</span></div><div style="display:flex;align-items:center;gap:14px;flex:none;flex-wrap:wrap"><span class="dim" style="font-size:12px;white-space:nowrap">Proficiency Level: ${availPls.map(n => 'PL' + n).join(', ')}</span>${conf(lConf)}<button class="btn sm pri" type="button" onclick="openPlPicker('${fw._id}','cat','${c._id}')">+ Add</button></div></div>`;
  }).join('') : `<div class="dim" style="padding:10px;text-align:center">No matching unlinked competencies.</div>`}</div>
      </div>` : ''}
      ${fws.length ? renderDetFilterSearchBarHtml({
        searchId: 'catDetFwQ', searchVal: CAT_DET_Q, searchPlaceholder: 'Search linked competencies…', onSearchInput: 'setCatDetQuery(this.value)',
        wrapId: 'catDetFiltWrap', open: CAT_DET_FILT_OPEN, onToggleOpen: 'CAT_DET_FILT_OPEN=!CAT_DET_FILT_OPEN;rCat()', onDone: 'CAT_DET_FILT_OPEN=false;rCat()',
        catKey: CAT_DET_FILT_CAT, onCatChange: 'CAT_DET_FILT_CAT=this.value;rCat()', groups: catFiltGroups, filters: CAT_DET_F,
        onToggleOpt: (k, v) => `toggleCatDetMs('${k}','${escArg(v)}')`, onSelectAll: 'toggleSelectAllCatDetFilt()', onClearAll: 'clearCatDetFilter()',
        shownCount: filteredFws.length, totalCount: fws.length, noun: 'competency', appliedChips: catChips
      }) : ''}
      ${filteredFws.length ? `<div class="tw" style="background:var(--panel);border:1px solid var(--line2);border-radius:8px"><table>
            <tr><th>Competency</th><th>Competency Framework</th><th>Competency Library</th><th>Status</th><th>Proficiency Levels &amp; Confidence</th><th>Action</th></tr>
            ${filteredFws.map(fw => {
              const coursePls = catPlsFor(c, fw.c), fwActivePls = activePlsOf(fw.pl), shownPls = coursePls.length ? coursePls : fwActivePls, fwConf = fwLinkConf(c, h, fw);
              const isAttn = fwConf < thr() || shownPls.some(n => catPlConf(c, fw.c, n, fwConf) < thr()) || fwLinkRevStatus(c, fw) === 'Rejected' || (fw.st || 'Active') !== 'Active';
              return `<tr class="${isAttn ? 'flag-row' : ''}" style="cursor:pointer" onclick="openFwFromCat('${c._id}','${escArg(c.t)}','${fw._id}')">
                <td class="wrap"><b>${esc(fw.c)}</b></td>
                <td>${esc(fw.fw)}</td>
                <td class="dim">${esc(fw.lib)}</td>
                <td>${pill(fw.st || 'Active')}</td>
                <td><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${shownPls.map(n => plConfTipHtml(n, catPlConf(c, fw.c, n, fwConf), fwLevelObjectiveDesc(fw, n))).join('')}</div></td>
                <td class="actc" style="white-space:nowrap"><button class="ib" style="color:var(--ink3)" type="button" title="Edit proficiency levels" aria-label="Edit proficiency levels" onclick="event.stopPropagation();openPlPicker('${fw._id}','cat','${c._id}',true)">${SVG.edit}</button><button class="ib" style="color:var(--ink3)" type="button" title="Delete" aria-label="Delete" onclick="event.stopPropagation();confirmUnlinkCourse('${fw._id}','${c._id}',true)">${SVG.del}</button><button class="ib" type="button" title="View competency details" onclick="event.stopPropagation();openFwFromCat('${c._id}','${escArg(c.t)}','${fw._id}')">→</button></td>
              </tr>`;
            }).join('')}
          </table></div>` : `<div class="empty">${fws.length ? 'No linked competencies match these filters.' : 'No competencies linked to this programme title yet.'}</div>`}
    </div>
  </div>`;
  if (keepCatFwFocus) { const inp = $('#catDetFwQ'); if (inp) { inp.focus(); if (catFwSelStart != null) inp.setSelectionRange(catFwSelStart, catFwSelStart); } }
}
let CAT_TBL_FILT = [];
let CAT_TBL_FILT_OPEN = false;
function toggleCatTblFilt(k) {
  const i = CAT_TBL_FILT.indexOf(k);
  if (i >= 0) CAT_TBL_FILT.splice(i, 1); else CAT_TBL_FILT.push(k);
  libState('catalog').page = 1;
  rCat();
}
function rCatTable() {
  const tblWrap = $('#catTableWrap'), barEl = $('#catBar'), cardsEl = $('#catCards'), pgEl = $('#pg-catalog'), topActsEl = $('#topActions'), titleEl = $('#title');
  if (topActsEl && CUR_PAGE === 'catalog') topActsEl.innerHTML = TOPACT.catalog || '';
  if (titleEl && CUR_PAGE === 'catalog') titleEl.textContent = TITLES.catalog;
  const cats = visCat(), catAttnTotal = cats.filter(x => isCourseFlagged(x, catAt(x))).length;
  const hasMissing = x => { const ch = catAt(x); return !x.p || x.p === '—' || x.p === 'missing' || !ch.dur || ch.dur === '—' || /sharepoint/i.test(x.url || ''); };
  const isUntagged = x => !(catAt(x).tags || x.tags || []).some(t => t && t[0]);
  const untaggedN = cats.filter(isUntagged).length;
  const missingN = cats.filter(hasMissing).length;
  const inactiveN = cats.filter(x => catAt(x).st === 'Inactive').length;
  let shownCats = CAT_ATTN_ONLY ? cats.filter(x => isCourseFlagged(x, catAt(x))) : cats;
  if (CAT_TBL_FILT.length) {
    shownCats = shownCats.filter(x =>
      (CAT_TBL_FILT.includes('untagged') && isUntagged(x))
      || (CAT_TBL_FILT.includes('attn') && isCourseFlagged(x, catAt(x)))
      || (CAT_TBL_FILT.includes('missing') && hasMissing(x))
      || (CAT_TBL_FILT.includes('inactive') && catAt(x).st === 'Inactive')
    );
  }
  const catQOpts = [
    { k: 'untagged', l: 'Untagged', cnt: untaggedN },
    { k: 'attn', l: 'Needs attention', cnt: catAttnTotal },
    { k: 'missing', l: 'Missing fields', cnt: missingN },
    { k: 'inactive', l: 'Inactive', cnt: inactiveN }
  ];
  const catFiltHtml = `<div id="catTblFiltWrap" style="position:relative">
    <button class="btn sm ${CAT_TBL_FILT_OPEN || CAT_TBL_FILT.length ? 'pri' : 'out'}" type="button" style="display:inline-flex;align-items:center;gap:5px" onclick="event.stopPropagation();CAT_TBL_FILT_OPEN=!CAT_TBL_FILT_OPEN;rCat()"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/></svg><span>Filter${CAT_TBL_FILT.length ? ` (${CAT_TBL_FILT.length})` : ''}</span></button>
    <div id="catTblFiltPop" class="pop" ${CAT_TBL_FILT_OPEN ? '' : 'hidden'} style="right:0;left:auto;min-width:220px" onclick="event.stopPropagation()">
      <div class="list">${catQOpts.map(o => `<label><input type="checkbox" ${CAT_TBL_FILT.includes(o.k) ? 'checked' : ''} onchange="toggleCatTblFilt('${o.k}')"><span>${o.l} <span class="dim mono">(${o.cnt})</span></span></label>`).join('')}</div>
      <div class="pf"><button class="btn sm" type="button" onclick="CAT_TBL_FILT=[];libState('catalog').page=1;rCat()">Clear</button><button class="btn sm pri" type="button" onclick="CAT_TBL_FILT_OPEN=false;rCat()">Done</button></div>
    </div>
  </div>`;
  if (barEl) barEl.innerHTML = `<div class="fc-panel"><div class="fc-toolbar"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">${renderFwCatToggleHtml('catalog', shownCats.length)}</div><div class="fc-toolbar-r" style="display:flex;align-items:center;gap:8px">${catFiltHtml}<button class="btn sm out" type="button" onclick="exportCurrentList('catalog')">${DL_ICO} Export</button></div></div></div>`;
  if (tblWrap) tblWrap.hidden = false;
  if (cardsEl) cardsEl.hidden = true;
  if (pgEl) pgEl.hidden = false;
  const fwByComp = new Map();
  FW.forEach(f => {
    fwByComp.set(norm(f.c), f.fw);
    (f.hist || []).forEach(o => { if (o.c) fwByComp.set(norm(o.c), o.fw || f.fw); });
  });
  const catFws = x => [...new Set((catAt(x).tags || x.tags || []).map(t => fwByComp.get(norm(t[0]))).filter(Boolean))];
  const catComps = x => [...new Set((catAt(x).tags || x.tags || []).map(t => t[0]).filter(Boolean))];
  const catPls = x => [...new Set((catAt(x).tags || x.tags || []).map(t => Number(t[1])).filter(n => n >= 1 && n <= 5))].sort((a, b) => a - b);
  libTable('catalog', '#tCat', [
    { key: 'fw', label: 'Competency Framework', type: 'filter', get: x => catFws(x) },
    { key: 'comp', label: 'Competency', type: 'search', get: x => catComps(x).join(', ') },
    { key: 'pl', label: 'Proficiency Level', type: 'filter', get: x => catPls(x).map(n => 'PL' + n) },
    { key: 't', label: 'Programme Title', type: 'search', get: x => x.t, csv: x => x.t },
    { key: 'desc', label: 'Programme Objective', type: 'search', get: x => catAt(x).desc || x.desc || '' },
    { key: 'dur', label: 'Duration', type: 'filter', get: x => catAt(x).dur || '—' },
    { key: 'type', label: 'Type', type: 'filter', get: x => catAt(x).type },
    { key: 'p', label: 'Training Provider', type: 'filter', get: x => x.p },
    { key: 'st', label: 'Status', type: 'filter', get: x => catAt(x).st },
    { key: 'upd', label: 'Last Updated', type: 'sort', get: x => catAt(x).from || x.upd }],
    shownCats, x => {
      const h = catAt(x), ed = CAT_EDIT[x._id], cVal = ed ? ed.previewConf : h.conf, stVal = ed ? (cVal >= thr() ? 'Active' : 'Pending review') : h.st;
      const catFlag = (ed ? (cVal < thr() || stVal !== 'Active' || (x.rating > 0 && x.rating < 4.5)) : isCourseFlagged(x, h)) || isUntagged(x) || hasMissing(x);
      const u = courseHref(x.url);
      const fws = catFws(x), comps = catComps(x), plsArr = catPls(x), obj = h.desc || x.desc || '—';
      return `<tr class="${catFlag ? 'flag-row' : ''}"><td class="wrap">${fws.length ? esc(fws.join(', ')) : '<span class="dim">—</span>'}</td><td class="wrap">${comps.length ? esc(comps.join(', ')) : '<span class="dim">—</span>'}</td><td style="white-space:nowrap">${plsArr.length ? `<span style="display:inline-flex;gap:4px;flex-wrap:wrap">${plsArr.map(n => plTag(n)).join('')}</span>` : '<span class="dim">—</span>'}</td><td class="wrap">${u ? `<a class="clink" href="${u}" target="_blank" rel="noopener" title="${esc(x.url || '')}"><b>${esc(x.t)}</b></a>` : `<b>${esc(x.t)}</b>`}</td><td class="wrap dim" style="min-width:220px;max-width:340px;font-size:12px">${esc(obj)}</td><td style="white-space:nowrap">${esc(h.dur || '—')}</td><td style="white-space:nowrap;min-width:90px">${esc(h.type)}</td><td>${esc(x.p)}</td><td id="cat-st-${x._id}">${stVal === 'Pending review' ? `<button type="button" class="pill p-rev" style="cursor:pointer;border:1px solid rgba(124,58,237,.35);font:inherit" onclick="event.stopPropagation();openCatReviewPopup('${x._id}')" title="Click to approve or reject">Pending review</button>` : pill(stVal)}</td><td class="mono dim" style="white-space:nowrap">${h.from || x.upd}</td><td class="actc"><button class="ib" type="button" title="View programme title details" aria-label="View programme title details" onclick="openCatDetail('${x._id}')">→</button></td></tr>`;
    });
}
function rCat() {
  renderCrumbAndFlow('catalog');
  rJobs('catalog');
  if (CAT_DETAIL) {
    const c = CAT.find(r => r._id === CAT_DETAIL);
    if (c) return rCatDetail(c);
    CAT_DETAIL = null;
  }
  rCatTable();
}
let REC_ATTN_ONLY = false;
let REC_GAP_CTX = null;
const REC_ALL_COL_KEYS = ['id', 'sname', 'grade', 'desig', 'mgmt', 'cluster', 'group', 'subGroup', 'division', 'course', 'sdate', 'edate', 'h', 'att', 'fw', 'lib', 'c', 'pl', 'gap'];
let REC_COLS_SEL = [...REC_ALL_COL_KEYS];
let REC_COL_OPEN = false;
function toggleRecCol(key) {
  const i = REC_COLS_SEL.indexOf(key);
  if (i >= 0) {
    if (REC_COLS_SEL.length <= 1) { toast('Keep at least 1 column selected'); return; }
    REC_COLS_SEL.splice(i, 1);
  } else {
    REC_COLS_SEL.push(key);
    REC_COLS_SEL = REC_ALL_COL_KEYS.filter(k => REC_COLS_SEL.includes(k));
  }
  rRec();
}
function resetRecCols() {
  REC_COLS_SEL = [...REC_ALL_COL_KEYS];
  rRec();
}
document.addEventListener('click', e => {
  if (REC_COL_OPEN && !e.target.closest('#recColWrap')) {
    REC_COL_OPEN = false;
    const pop = $('#recColPop');
    if (pop) pop.hidden = true;
  }
  if (CAT_TBL_FILT_OPEN && !e.target.closest('#catTblFiltWrap')) {
    CAT_TBL_FILT_OPEN = false;
    const pop = $('#catTblFiltPop');
    if (pop) pop.hidden = true;
  }
});
let REC_TBL_FILT = [], REC_TBL_FILT_OPEN = false;
function toggleRecTblFilt(k) {
  const i = REC_TBL_FILT.indexOf(k);
  if (i >= 0) REC_TBL_FILT.splice(i, 1); else REC_TBL_FILT.push(k);
  libState('records').page = 1;
  rRec();
}
function rRec() {
  renderCrumbAndFlow('records');
  rJobs('records');
  const isRecFlagged = x => x.conf < thr() || (x.st !== 'Completed' && x.st !== 'In progress');
  const recBase = (REC_GAP_CTX && REC_GAP_CTX.rows)
    ? [...REC_GAP_CTX.rows, ...visRec()]
    : ((NAV_TRAIL.length && FLOW_CTX.courseTitle)
      ? visRec().filter(r => norm(r.course) === norm(FLOW_CTX.courseTitle))
      : visRec());
  const recBase1 = REC_ATTN_ONLY ? recBase.filter(isRecFlagged) : recBase;
  const fwByComp = new Map();
  FW.forEach(f => {
    fwByComp.set(norm(f.c), { fw: f.fw, lib: f.lib });
    (f.hist || []).forEach(o => { if (o.c) fwByComp.set(norm(o.c), { fw: o.fw || f.fw, lib: o.lib || f.lib }); });
  });
  const assGapByStaffComp = new Map();
  ASSESS.forEach(a => {
    const k = `${a.id}|${norm(a.c)}`;
    if (!assGapByStaffComp.has(k)) {
      const g = Number(a.gap || 0);
      assGapByStaffComp.set(k, g < 0 ? `Gap (${g})` : (g > 0 ? `Exceeding (+${g})` : 'No gap (0)'));
    }
  });
  const firstN = ['Aaron', 'Brenda', 'Calvin', 'Denise', 'Ethan', 'Farah', 'Gabriel', 'Hana', 'Ivan', 'Jasmine', 'Kenneth', 'Lydia', 'Marcus', 'Nadia', 'Owen', 'Priya'];
  const lastN = ['Tan', 'Lim', 'Lee', 'Ng', 'Wong', 'Goh', 'Chua', 'Ong', 'Koh', 'Teo', 'Yeo', 'Ho', 'Chia', 'Rahman', 'Nair', 'Hassan'];
  const desigByGrade = { 'LTE 1': 'Officer', 'LTE 2': 'Senior Officer', 'LTE 3': 'Executive', 'LTE 4': 'Senior Executive', 'LTE 5': 'Assistant Manager', 'LTE 6': 'Deputy Director' };
  const recMeta = x => {
    const org = typeof dashOrgFor === 'function' ? dashOrgFor(x.dept, x.id) : { cluster: 'Corporate & Operations', group: x.dept || 'General', subGroup: x.dept || 'General', division: x.dept || 'General', grade: 'LTE 3' };
    const sidNum = parseInt(String(x.id || '0').replace(/\D/g, ''), 10) || 0;
    const staffName = `${firstN[sidNum % firstN.length]} ${lastN[(sidNum >> 2) % lastN.length]}`;
    const mgmt = (org.grade === 'LTE 5' || org.grade === 'LTE 6') ? 'Yes' : 'No';
    const desig = `${desigByGrade[org.grade] || 'Executive'} (${org.division})`;
    const fwInfo = x.c ? (fwByComp.get(norm(x.c)) || { fw: '—', lib: '—' }) : { fw: '—', lib: '—' };
    const att = x._gapText ? (x.st === 'Completed' ? 'Attended' : 'Did not attend') : (x.st === 'Completed' ? 'Attended' : (['Did not attend', 'Not entered', 'Blank'][sidNum % 3]));
    const gap = x._gapText || (x.c ? (assGapByStaffComp.get(`${x.id}|${norm(x.c)}`) || 'No gap (0)') : '—');
    return { org, staffName, mgmt, desig, fw: fwInfo.fw, lib: fwInfo.lib, att, gap, startDate: x.startDate || x.date, endDate: x.date };
  };
  const allCols = [
    { key: 'id', label: 'Staff ID', type: 'search', get: x => x.id, td: x => `<td class="mono"><button type="button" class="clink" style="background:none;border:0;font:inherit;padding:0;cursor:pointer;font-weight:600" onclick="openStaffGapPage('${escArg(x.id)}')">${esc(x.id)}</button></td>` },
    { key: 'sname', label: 'Staff Name', type: 'search', get: x => recMeta(x).staffName, td: (x, m) => `<td style="white-space:nowrap">${esc(m.staffName)}</td>` },
    { key: 'grade', label: 'LTE Grade', type: 'filter', get: x => recMeta(x).org.grade, td: (x, m) => `<td class="mono" style="white-space:nowrap">${esc(m.org.grade)}</td>` },
    { key: 'desig', label: 'Designation', type: 'search', get: x => recMeta(x).desig, td: (x, m) => `<td style="white-space:nowrap">${esc(m.desig)}</td>` },
    { key: 'mgmt', label: 'Management Indicator', type: 'filter', get: x => recMeta(x).mgmt, td: (x, m) => `<td>${esc(m.mgmt)}</td>` },
    { key: 'cluster', label: 'Cluster', type: 'filter', get: x => recMeta(x).org.cluster, td: (x, m) => `<td style="white-space:nowrap">${esc(m.org.cluster)}</td>` },
    { key: 'group', label: 'Group', type: 'filter', get: x => recMeta(x).org.group, td: (x, m) => `<td style="white-space:nowrap">${esc(m.org.group)}</td>` },
    { key: 'subGroup', label: 'Sub-Group', type: 'filter', get: x => recMeta(x).org.subGroup, td: (x, m) => `<td style="white-space:nowrap">${esc(m.org.subGroup)}</td>` },
    { key: 'division', label: 'Division', type: 'filter', get: x => recMeta(x).org.division, td: (x, m) => `<td style="white-space:nowrap">${esc(m.org.division)}</td>` },
    { key: 'course', label: 'Programme Title', type: 'search', get: x => x.course, td: x => `<td class="wrap">${esc(x.course)}</td>` },
    { key: 'sdate', label: 'Training Start Date', type: 'sort', get: x => recMeta(x).startDate, td: (x, m) => `<td class="mono dim" style="white-space:nowrap">${m.startDate}</td>` },
    { key: 'edate', label: 'Training End Date', type: 'sort', get: x => recMeta(x).endDate, td: (x, m) => `<td class="mono dim" style="white-space:nowrap">${m.endDate}</td>` },
    { key: 'h', label: 'Training Hours', type: 'sort', num: true, get: x => x.h, td: x => `<td class="num mono">${x.h}</td>` },
    { key: 'att', label: 'Attendance', type: 'filter', get: x => recMeta(x).att, td: (x, m) => `<td>${pill(m.att)}</td>` },
    { key: 'fw', label: 'Competency Framework', type: 'filter', get: x => recMeta(x).fw, td: (x, m) => `<td style="white-space:nowrap">${esc(m.fw)}</td>` },
    { key: 'lib', label: 'Competency Library', type: 'filter', get: x => recMeta(x).lib, td: (x, m) => `<td style="white-space:nowrap">${esc(m.lib)}</td>` },
    { key: 'c', label: 'Competency', type: 'search', get: x => x.c || '—', td: x => `<td class="wrap">${x.c ? esc(x.c) : '<span class="dim">—</span>'}</td>` },
    { key: 'pl', label: 'Proficiency Level', type: 'filter', get: x => x.pl ? 'PL' + x.pl : '—', td: x => `<td>${x.pl ? plTag(x.pl) : '<span class="dim">—</span>'}</td>` },
    { key: 'gap', label: 'Competency Gap', type: 'filter', get: x => recMeta(x).gap, td: (x, m) => `<td style="white-space:nowrap">${m.gap.startsWith('Gap') ? `<span class="pill p-bad">${esc(m.gap)}</span>` : esc(m.gap)}</td>` }
  ];
  const hasGap = x => !!(x._gapText || (x.c && (assGapByStaffComp.get(`${x.id}|${norm(x.c)}`) || '').startsWith('Gap')));
  const isRecAttn = x => isRecFlagged(x) || hasGap(x);
  const isNotAtt = x => x.st !== 'Completed';
  const recAttnN = recBase1.filter(isRecAttn).length;
  const recGapN = recBase1.filter(hasGap).length;
  const recNotAttN = recBase1.filter(isNotAtt).length;
  const recRows = REC_TBL_FILT.length
    ? recBase1.filter(x =>
      (REC_TBL_FILT.includes('attn') && isRecAttn(x))
      || (REC_TBL_FILT.includes('gap') && hasGap(x))
      || (REC_TBL_FILT.includes('notatt') && isNotAtt(x))
    )
    : recBase1;
  const cols = allCols.filter(c => REC_COLS_SEL.includes(c.key));
  const gapStaffSet = (REC_GAP_CTX && REC_GAP_CTX.staffIds.length) ? new Set(REC_GAP_CTX.staffIds) : null;
  libTable('records', '#tRec', cols,
    recRows, x => {
      const m = recMeta(x);
      const hi = isRecFlagged(x) || m.gap.startsWith('Gap') || (gapStaffSet && gapStaffSet.has(x.id) && (!REC_GAP_CTX.comp || norm(x.c) === norm(REC_GAP_CTX.comp)));
      return `<tr class="${hi ? 'flag-row' : ''}">${cols.map(c => c.td(x, m)).join('')}</tr>`;
    }, { noAct: true });
  const shownCount = (LIB.records && LIB.records.out) ? LIB.records.out.length : recRows.length;
  const recBarEl = $('#recordsBar');
  if (recBarEl) {
    const recQOpts = [
      { k: 'attn', l: 'Needs attention', cnt: recAttnN },
      { k: 'gap', l: 'Has competency gap', cnt: recGapN },
      { k: 'notatt', l: 'Did not attend', cnt: recNotAttN }
    ];
    const recFiltHtml = `<div id="recTblFiltWrap" style="position:relative">
      <button class="btn sm ${REC_TBL_FILT_OPEN || REC_TBL_FILT.length ? 'pri' : 'out'}" type="button" style="display:inline-flex;align-items:center;gap:5px" onclick="event.stopPropagation();REC_TBL_FILT_OPEN=!REC_TBL_FILT_OPEN;REC_COL_OPEN=false;rRec()"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/></svg><span>Filter${REC_TBL_FILT.length ? ` (${REC_TBL_FILT.length})` : ''}</span></button>
      <div id="recTblFiltPop" class="pop" ${REC_TBL_FILT_OPEN ? '' : 'hidden'} style="right:0;left:auto;min-width:220px" onclick="event.stopPropagation()">
        <div class="list">${recQOpts.map(o => `<label><input type="checkbox" ${REC_TBL_FILT.includes(o.k) ? 'checked' : ''} onchange="toggleRecTblFilt('${o.k}')"><span>${o.l} <span class="dim mono">(${o.cnt})</span></span></label>`).join('')}</div>
        <div class="pf"><button class="btn sm" type="button" onclick="REC_TBL_FILT=[];libState('records').page=1;rRec()">Clear</button><button class="btn sm pri" type="button" onclick="REC_TBL_FILT_OPEN=false;rRec()">Done</button></div>
      </div>
    </div>`;
    const colBtnHtml = `<div id="recColWrap" style="position:relative">
      <button type="button" class="btn sm ${REC_COL_OPEN || cols.length < allCols.length ? 'pri' : 'out'}" onclick="event.stopPropagation();REC_COL_OPEN=!REC_COL_OPEN;REC_TBL_FILT_OPEN=false;rRec()">Columns (${cols.length}/${allCols.length})</button>
      <div id="recColPop" class="pop" ${REC_COL_OPEN ? '' : 'hidden'} style="right:0;left:auto;min-width:240px" onclick="event.stopPropagation()">
        <div class="mh" style="display:flex;justify-content:space-between;align-items:center"><span>Select columns</span><button type="button" class="btn sm out" style="padding:2px 7px;min-height:22px;font-size:11px" onclick="resetRecCols()">Select all</button></div>
        <div class="list" style="max-height:260px">${allCols.map(c => `<label><input type="checkbox" ${REC_COLS_SEL.includes(c.key) ? 'checked' : ''} onchange="toggleRecCol('${c.key}')"> ${esc(c.label)}</label>`).join('')}</div>
        <div class="pf"><span class="dim" style="font-size:11px">Export uses selected columns</span><button type="button" class="btn sm pri" onclick="REC_COL_OPEN=false;rRec()">Done</button></div>
      </div>
    </div>`;
    recBarEl.innerHTML = `<div class="fc-panel"><div class="fc-toolbar">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><b>${shownCount} record${shownCount === 1 ? '' : 's'}</b></div>
      <div class="fc-toolbar-r" style="display:flex;align-items:center;gap:8px">${recFiltHtml}${colBtnHtml}<button class="btn sm out" type="button" onclick="exportCurrentList('records')">${DL_ICO} Export</button></div>
    </div></div>`;
  }
}
