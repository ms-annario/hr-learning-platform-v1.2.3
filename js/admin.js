function fmtDT(d) { const [a, b] = d.split(' '); const [y, m, dd] = a.split('-'); return `${dd}/${m}/${y} ${b}`; }
function avatar(n, i) { const ini = n.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase(); return `<span class="av a${(i % 5) + 1}">${ini}</span>`; }
function rUsers() {
  libTable('users', '#tUsers', [
    { key: 'n', label: 'Member', type: 'search', get: u => u.n + ' ' + u.e },
    { key: 'r', label: 'Role', type: 'filter', get: u => u.r },
    { key: 'last', label: 'Last Activity', type: 'sort', get: u => lastAt(u) }, { key: 'rupd', label: 'Role Updated', type: 'sort', get: u => u.rupd || '' },
    { key: 'on', label: 'Status', type: 'filter', get: u => u.on ? 'Active' : 'Inactive' }],
    USERS, u => {
      const i = USERS.indexOf(u), opts = ROLES.map(x => `<option ${x.n === u.r ? 'selected' : ''}>${esc(x.n)}</option>`).join(''), info = idleInfo(u); return `<tr class="${info.flag ? 'flag-row' : ''}">
  <td><div class="member ${u.on ? '' : 'off'}">${avatar(u.n, i)}<div><b>${esc(u.n)}</b><small>${esc(u.e)}</small></div></div></td>
  <td><select class="rolesel" ${u.n === 'Nurul Hassan' ? 'disabled' : ''} onchange="setUserRole(${i},this.value)">${opts}</select></td>
  <td class="${info.flag ? '' : 'dim'}" style="font-variant-numeric:tabular-nums${info.flag ? ';color:var(--bad);font-weight:600' : ''}"${info.tip ? ` title="${esc(info.tip)}"` : ''}>${fmtDT(lastAt(u))}</td>
  <td class="dim" style="font-variant-numeric:tabular-nums">${u.rupd ? fmtDT(u.rupd) : '—'}</td>
  <td><input type="checkbox" class="sw g" ${u.on ? 'checked' : ''} ${u.n === 'Nurul Hassan' ? 'disabled' : ''} onchange="setUserOn(${i},this.checked)" aria-label="Active"></td>
  <td class="actc">${u.n === 'Nurul Hassan' ? '' : `<button class="ib del" title="Delete user" onclick="confirmDel(${i})">${SVG.del}</button>`}</td></tr>`;
    });
}
function lastAt(u) { return u.last + ' ' + (u.lastT || '09:00'); }
function exportUsersCsv() {
  const rows = (LIB.users && LIB.users.out) || USERS, q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const data = [['Member', 'Email', 'Role', 'Last Activity', 'Role Updated', 'Status'], ...rows.map(u => [u.n, u.e, u.r, fmtDT(lastAt(u)), u.rupd ? fmtDT(u.rupd) : '', u.on ? 'Active' : 'Inactive'])];
  dlBlob('\uFEFF' + data.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', 'users.csv');
  toast(`Exported ${rows.length} user${rows.length === 1 ? '' : 's'} to users.csv`);
}
function now() { const d = new Date(); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; }
function setUserRole(i, r) { const u = USERS[i]; u.rupd = now(); AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Role change', tg: u.n, d: `${u.r} → ${r}` }); u.r = r; u.upd = now(); toast('Role saved'); rUsers(); }
function setUserOn(i, on) { const u = USERS[i]; u.on = on; u.upd = now(); if (on) { u.lapsed = null; u.last = now().slice(0, 10); u.lastT = now().slice(11); } AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: on ? 'Reactivate' : 'Deactivate', tg: u.n, d: on ? 'Inactive → Active' : 'Active → Inactive' }); toast(on ? 'User activated' : 'User deactivated'); rUsers(); }
function confirmDel(i) { const u = USERS[i]; if (!u || u.n === 'Nurul Hassan') { toast('You cannot delete your own account'); return; } $('#cfTitle').textContent = 'Delete ' + u.n + '?'; $('#cfText').textContent = 'They lose access immediately. Their audit history is kept.'; $('#cfOk').onclick = () => { USERS.splice(i, 1); AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Delete', tg: u.n, d: 'User removed' }); $('#m-confirm').hidden = true; toast(u.n + ' deleted'); rUsers(); }; $('#m-confirm').hidden = false; }
let INV = [];
const INV_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
function openInvite() {
  INV = []; $('#invEmail').value = '';
  $('#invRole').innerHTML = ROLES.map(r => `<option>${esc(r.n)}</option>`).join('');
  $('#invRole').value = ROLES.some(r => r.n === 'HR User') ? 'HR User' : ROLES[0].n;
  rInvChips(); $('#m-invite').hidden = false; setTimeout(() => $('#invEmail').focus(), 0);
}
function rInvChips() {
  const box = $('#invChips'), inp = $('#invEmail');
  box.querySelectorAll('.chip').forEach(c => c.remove());
  INV.forEach((e, i) => {
    const c = document.createElement('span');
    c.className = 'chip' + (e.bad ? ' bad' : '');
    c.title = e.bad || '';
    c.innerHTML = `${esc(e.v)}<button type="button" aria-label="Remove ${esc(e.v)}" onclick="event.stopPropagation();INV.splice(${i},1);rInvChips()">×</button>`;
    box.insertBefore(c, inp);
  });
  const bad = INV.filter(e => e.bad);
  $('#invHint').textContent = bad.length ? bad[0].bad : 'Press Enter or comma to add each email. Paste several at once.';
  $('#invHint').classList.toggle('err', !!bad.length);
  $('#invSave').disabled = !INV.length || !!bad.length;
}
function invCommit() {
  const inp = $('#invEmail'), parts = inp.value.split(/[\s,;]+/).map(x => x.trim()).filter(Boolean);
  if (!parts.length) return;
  parts.forEach(v => {
    const lv = v.toLowerCase();
    if (INV.some(e => e.v.toLowerCase() === lv)) return;
    const bad = !INV_RE.test(v) ? `“${v}” is not a valid email.` : USERS.some(u => u.e.toLowerCase() === lv) ? `${v} is already a user.` : '';
    INV.push({ v, bad });
  });
  inp.value = ''; rInvChips();
}
function invKey(e) {
  if (e.key === 'Enter' || e.key === ',' || e.key === ';' || e.key === 'Tab' && e.target.value.trim()) { e.preventDefault(); invCommit(); }
  else if (e.key === 'Backspace' && !e.target.value && INV.length) { INV.pop(); rInvChips(); }
}
function sendInvite() {
  invCommit();
  if (!INV.length || INV.some(e => e.bad)) { toast(INV.length ? 'Fix the highlighted emails first' : 'Add at least one email'); return; }
  const role = $('#invRole').value;
  INV.forEach(({ v: e }) => {
    const n = e.split('@')[0].split(/[._-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ') || e;
    USERS.push({ n, e, r: role, on: true, upd: now(), last: now().slice(0, 10), lastT: now().slice(11), rupd: now() });
    AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Add user', tg: n, d: '— → ' + role });
  });
  const c = INV.length; INV = [];
  $('#m-invite').hidden = true; toast(`${c} user${c === 1 ? '' : 's'} created`); rUsers();
}

/* roles */
let EDIT = null;
function openRoles() { $('#rQ').value = ''; go('roles', true); }
function rRoles() {
  const q = ($('#rQ').value || '').toLowerCase(); const rows = ROLES.filter(r => r.n.toLowerCase().includes(q));
  $('#tRoles').innerHTML = '<tr><th>Role</th><th class="num">Members</th><th style="text-align:right">Actions</th></tr>' + rows.map(r => {
    const m = USERS.filter(u => u.r === r.n && u.on).length, i = ROLES.indexOf(r);
    return `<tr><td class="rolename">${esc(r.n)}${r.locked ? ' <span class="pill p-dim">Default</span>' : ''}</td><td class="num mono">${m}</td><td class="actc" style="text-align:right"><button class="ib" title="Edit" onclick="openRoleForm(${i})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>${!r.locked ? `<button class="ib" style="color:var(--ink3)" title="Delete" onclick="confirmDelRole(${i})">${SVG.del}</button>` : ''}</td></tr>`;
  }).join('');
  $('#rRange').textContent = `1–${rows.length} of ${rows.length}`;
}
function openRoleForm(i) {
  EDIT = i == null ? null : ROLES[i]; const r = EDIT || { n: '' };
  $('#roleFormTitle').textContent = EDIT ? 'Edit role' : 'Create role'; $('#roleName').value = r.n; $('#roleName').disabled = false;
  $('#m-role').hidden = false; if (!EDIT) setTimeout(() => $('#roleName').focus(), 0);
}
function saveRole() {
  const n = $('#roleName').value.trim(); if (!n) { toast('Role name is required'); return; }
  if (EDIT) { if (ROLES.some(x => x !== EDIT && x.n.toLowerCase() === n.toLowerCase())) { toast('A role with that name exists'); return; } USERS.forEach(u => { if (u.r === EDIT.n) u.r = n; }); EDIT.n = n; AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Role change', tg: 'Role ' + n, d: 'Renamed' }); toast('Role saved'); }
  else { if (ROLES.some(r => r.n.toLowerCase() === n.toLowerCase())) { toast('A role with that name exists'); return; } ROLES.push({ n }); AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Role change', tg: 'Role ' + n, d: '— → Created' }); toast('Role created'); }
  $('#m-role').hidden = true; rRoles(); rUsers(); applyRole();
}
function confirmDelRole(i) {
  const r = ROLES[i]; if (!r || r.locked) return;
  const m = USERS.filter(u => u.r === r.n && u.on).length;
  const modEl = $('#m-confirm'), okEl = $('#cfOk');
  if (!modEl || !okEl) { delRole(i); return; }
  $('#cfTitle').textContent = 'Delete role?';
  $('#cfText').textContent = m ? `Delete “${r.n}” (${m} member${m === 1 ? '' : 's'})?` : `Delete “${r.n}”?`;
  okEl.textContent = 'Delete';
  okEl.style.background = 'var(--bad)';
  okEl.style.borderColor = 'var(--bad)';
  okEl.onclick = () => { modEl.hidden = true; delRole(i); };
  modEl.hidden = false;
}
function delRole(i) {
  const r = ROLES.splice(i, 1)[0]; if (!r) return;
  const fallback = (ROLES[0] && ROLES[0].n) || 'HR Administrator';
  USERS.forEach(u => { if (u.r === r.n) u.r = fallback; });
  AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Role change', tg: 'Role ' + r.n, d: 'Deleted' });
  toast('Role deleted');
  rRoles(); rUsers(); applyRole();
}
function auditDate(t) {
  if (t === 'Just now') return new Date(); let m = t.match(/^(\d{2})\/(\d{2})\/(\d{4})/); if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  m = t.match(/^(\d{1,2}) (\w{3})(?: (\d{2}):(\d{2}))?/); if (m) { const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m[2]); return new Date(2026, mo, +m[1], +(m[3] || 0), +(m[4] || 0)); } return new Date();
}
function auditISO(t) { const d = auditDate(t); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; }
function auditType(x) {
  const tg = x.tg || ''; if (x.a === 'Sign-in') return 'Account'; if (x.a === 'Setting') return 'Settings';
  if (['Role change', 'Invite', 'Add user', 'Deactivate', 'Reactivate', 'Reopen'].includes(x.a) && !tg.startsWith('RV-')) return 'Users & roles';
  if (tg.startsWith('JOB-')) { const j = JOBS.find(j => tg.startsWith(j.ref)); return j ? { 'Competency framework': 'Competencies', 'Competency assessment': 'Assessments', 'Training catalogue': 'Training Catalogues', 'Training catalog': 'Training Catalogues', 'Learning records': 'Records' }[j.type] : 'Records'; }
  if (tg.startsWith('RV-')) { if (tg.includes('Catalog tag') || tg.includes('Training Catalogue tag')) return 'Training Catalogues'; if (tg.includes('Assessment')) return 'Assessments'; return 'Records'; }
  if (/^FW /.test(tg)) return 'Competencies'; if (/^ASSESS /.test(tg) || /^Assessment /.test(tg)) return 'Assessments'; if (/^CAT /.test(tg)) return 'Training Catalogues'; if (/^REC /.test(tg)) return 'Records';
  if (x.a === 'Delete') return 'Users & roles'; return 'Records';
}
function ensureAuditMockFor(targetName, fromDate = '', toDate = '') {
  if (!targetName) return;
  const ql = targetName.toLowerCase();
  const existing = AUDIT.filter(x => {
    if (!((x.tg || '') + ' ' + (x.d || '')).toLowerCase().includes(ql)) return false;
    const iso = auditISO(x.t).slice(0, 10);
    if (fromDate && iso < fromDate) return false;
    if (toDate && iso > toDate) return false;
    return true;
  });
  if (existing.length >= 2) return;
  const isCat = CAT.some(c => c.t.toLowerCase() === ql);
  const prefix = isCat ? 'CAT ' : 'FW ';
  const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(fromDate) ? new Date(fromDate + 'T10:00:00') : new Date(2026, 4, 7, 10, 0);
  const mos = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtT = (dayOff, hh, mm) => {
    const d = new Date(baseDate.getTime() + dayOff * 86400000);
    const yr = d.getFullYear();
    if (yr !== 2026) return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${yr}`;
    return `${d.getDate()} ${mos[d.getMonth()]} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };
  const samples = isCat ? [
    { t: fmtT(0, 14, 30), u: 'Daniel Koh', a: 'Approve', tg: `${prefix}${targetName}`, d: 'Pending review → Active' },
    { t: fmtT(2, 11, 15), u: 'Nurul Hassan', a: 'Update course levels', tg: `${prefix}${targetName}`, d: 'Tagged proficiency levels verified' },
    { t: fmtT(5, 16, 40), u: 'Priya Nair', a: 'Edit programme', tg: `${prefix}${targetName}`, d: 'Duration & objective updated' }
  ] : [
    { t: fmtT(0, 14, 30), u: 'Nurul Hassan', a: 'Upload', tg: `${prefix}${targetName}`, d: 'Version published · PL1–PL4 active' },
    { t: fmtT(3, 10, 20), u: 'Daniel Koh', a: 'Map programme', tg: `${prefix}${targetName}`, d: 'Linked programme titles verified' },
    { t: fmtT(7, 15, 45), u: 'Siti Farhana', a: 'Edit competency', tg: `${prefix}${targetName}`, d: 'Proficiency level descriptors reviewed' }
  ];
  const need = 3 - existing.length;
  samples.slice(0, need).forEach(s => AUDIT.unshift(s));
}
function openAuditForVersion(targetName, verLabel, fromDate = '', toDate = '') {
  ensureAuditMockFor(targetName, fromDate, toDate);
  const st = libState('audit');
  st.f = {}; st.fq = {}; st.sort = { col: 't', dir: -1 }; st.page = 1;
  if (targetName) st.fq.tg = targetName;
  if (fromDate) st.f.t = { from: fromDate, to: toDate || '' };
  go('audit', true);
  toast(`Audit log filtered for ${targetName} (${verLabel})`);
}
function rAudit() {
  if (!LIB.audit) LIB.audit = { f: {}, sort: { col: 't', dir: -1 }, page: 1 };
  libTable('audit', '#tAudit', [
    { key: 't', label: 'When', type: 'date', get: x => auditISO(x.t) }, { key: 'u', label: 'User', type: 'filter', get: x => x.u }, { key: 'a', label: 'Action', type: 'filter', get: x => x.a },
    { key: 'ty', label: 'Data type', type: 'filter', get: x => auditType(x) }, { key: 'tg', label: 'Target', type: 'search', get: x => x.tg + ' ' + x.d }, { key: 'd', label: 'Before → after', type: '', get: x => x.d }],
    AUDIT, x => `<tr><td class="dim" style="white-space:nowrap">${x.t}</td><td>${x.u}</td><td>${x.a}</td><td><span class="pill p-dim">${auditType(x)}</span></td><td>${esc(x.tg)}</td><td class="dim">${esc(x.d)}</td></tr>`, { noAct: true, empty: 'No events match.' });
}

/* ---------- NAV / ROLE ---------- */
const TITLES = { dash: 'Dashboard', fw: 'Competencies', fwcards: 'Competencies', assess: 'Assessments', catalog: 'Training Catalogues', records: 'Records', upload: 'Upload', jobs: 'Recent uploads', users: 'Users', roles: 'Role settings', audit: 'Audit log', settings: 'Settings' };
const RENDER = { dash: rDash, dashattn: rDash, dashreccomps: rDash, dashrecprogs: rDash, fw: rFw, fwcards: rFwCards, assess: rAssess, catalog: rCat, records: rRec, upload: rUploadPage, jobs: () => go('upload', true), users: rUsers, roles: rRoles, audit: rAudit, settings: rSettings };
function dlBlob(content, mime, filename) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
function exportDashSummaryCsv() {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const { fwMeta, scopedCats, scopedRecs, scopedAss } = getDashFilteredData();
  const fwWithProg = fwMeta.filter(m => m.cs.length > 0).length;
  const fwWithoutProg = fwMeta.length - fwWithProg;
  const catFlag = scopedCats.filter(c => isCourseFlagged(c, catAt(c))).length;
  const avgConf = scopedCats.length ? Math.round(scopedCats.reduce((s, c) => s + (catAt(c).conf || 0), 0) / scopedCats.length) : 0;
  const recDone = scopedRecs.filter(r => r.st === 'Completed').length, recInProg = scopedRecs.filter(r => r.st === 'In progress').length;
  const totHrs = Math.round(scopedRecs.reduce((s, r) => s + r.h, 0) * 10) / 10;
  const assExc = scopedAss.filter(a => a.rating === 'Exceeding').length, assMeet = scopedAss.filter(a => a.rating === 'Meeting').length, assBelow = scopedAss.filter(a => a.rating === 'Below').length;
  const rows = [
    ['Section', 'Metric', 'Value'],
    ['Competencies', 'Total Competencies', fwMeta.length],
    ['Competencies', 'With Programmes Tagged', fwWithProg],
    ['Competencies', 'Without Programmes Tagged', fwWithoutProg],
    ['Linked Programme Titles', 'Total Linked Programme Titles', scopedCats.length],
    ['Linked Programme Titles', 'Healthy Programme Titles', scopedCats.length - catFlag],
    ['Linked Programme Titles', 'Flagged Programme Titles', catFlag],
    ['Linked Programme Titles', 'Average AI Confidence', avgConf + '%'],
    ['Learning Records', 'Total Records', scopedRecs.length],
    ['Learning Records', 'Completed', recDone],
    ['Learning Records', 'In progress', recInProg],
    ['Learning Records', 'Total Training Hours', totHrs],
    ['Staff Assessments', 'Total Assessments', scopedAss.length],
    ['Staff Assessments', 'Exceeding', assExc],
    ['Staff Assessments', 'Meeting', assMeet],
    ['Staff Assessments', 'Below', assBelow]
  ];
  dlBlob('\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', 'dashboard-summary.csv');
  toast('Exported dashboard-summary.csv');
}
function getNeedsAttentionSheets() {
  const ver = verOn(FWDATE), fwRows = ver ? FW.filter(x => x.hist.some(h => h.v === ver.v)) : [];
  const atFw = x => x.hist.find(h => h.v === (ROWVER[x._id] || ver.v)) || x.hist.find(h => h.v === ver.v);
  return {
    fw: [
      ['Competency Framework', 'Competency Library', 'Competency', 'Linked Programme Titles', 'Status', 'Issue'],
      ...fwRows.map(x => {
        const h = atFw(x), compTitle = h.c || x.c, cs = fwCourses(x, h), st = fwDisplayStatus(x, h);
        return cs.length === 0 ? [h.fw || x.fw, h.lib || x.lib, compTitle, cs.length, st, 'No training programmes tagged'] : null;
      }).filter(Boolean)
    ],
    catalog: [
      ['Programme Title', 'Provider', 'Type', 'Duration', 'Confidence', 'Rating', 'Status', 'Issue'],
      ...CAT.map(c => {
        const ch = catAt(c), iss = [];
        if (ch.conf < thr()) iss.push(`Confidence < ${thr()}%`);
        if (ch.st !== 'Active') iss.push('Status: ' + ch.st);
        if (c.rating > 0 && c.rating < 4.5) iss.push('Rating Below (<4.5)');
        return iss.length ? [c.t, c.p, ch.type, ch.dur, ch.conf + '%', c.rating || '—', ch.st, iss.join('; ')] : null;
      }).filter(Boolean)
    ],
    records: [
      ['Staff ID', 'Department', 'Programme Title', 'Provider', 'Date', 'Hours', 'Confidence', 'Status', 'Issue'],
      ...REC.map(r => {
        const iss = [];
        if (r.conf < thr()) iss.push(`Confidence < ${thr()}%`);
        if (r.st !== 'Completed' && r.st !== 'In progress') iss.push('Status: ' + r.st);
        return iss.length ? [r.id, r.dept || '', r.course, r.p || 'missing', r.date, r.h, r.conf + '%', r.st, iss.join('; ')] : null;
      }).filter(Boolean)
    ],
    assess: [
      ['Year', 'Staff ID', 'Department', 'Competency', 'Required Proficiency Level', 'Rating', 'Gap', 'Match', 'Issue'],
      ...ASSESS.map(a => {
        if (!isAssFlagged(a)) return null;
        const iss = [];
        if (a.gap <= -2) iss.push('Critical gap (2+ levels below)');
        if (a.match === 'Unmatched') iss.push('Unmatched competency');
        return [a.y, a.id, a.dept, a.c, PLNAME[a.req] || ('PL' + a.req), a.rating, a.gap, a.match, iss.join('; ')];
      }).filter(Boolean)
    ]
  };
}
function exportCurrentList(k) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const src = k === 'fw' ? LIB.fwcards_out : LIB[k];
  const cols = src?.cols || [];
  const rows = src?.out || src?.rows || [];
  const csvRows = [
    cols.map(c => c.label),
    ...rows.map(r => cols.map(c => {
      const v = c.csv ? c.csv(r) : c.get(r);
      return Array.isArray(v) ? v.join(', ') : v;
    }))
  ];
  const names = { fw: 'competencies', catalog: 'training-catalogues', records: 'records', assess: 'assessments' };
  const fname = `${names[k] || k}-list.csv`;
  dlBlob('\uFEFF' + csvRows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', fname);
  toast(`Exported ${fname} (${rows.length} items)`);
}
function exportPageNeedsAttention(k) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = getNeedsAttentionSheets()[k] || [];
  const fname = `${k === 'fw' ? 'competencies' : k === 'catalog' ? 'training-catalogues' : k === 'assess' ? 'assessments' : k}-needs-attention.csv`;
  dlBlob('\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', fname);
  toast(`Exported ${fname} (${Math.max(0, rows.length - 1)} items)`);
}
function exportNeedsAttentionXls() {
  const xe = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const s = getNeedsAttentionSheets();
  const mkSheet = (name, rows) => `<Worksheet ss:Name="${xe(name)}"><Table>${rows.map((r, ri) => `<Row>${r.map(cell => `<Cell${ri === 0 ? ' ss:StyleID="hdr"' : ''}><Data ss:Type="String">${xe(cell)}</Data></Cell>`).join('')}</Row>`).join('')}</Table></Worksheet>`;
  const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="hdr"><Font ss:Bold="1"/></Style></Styles>${mkSheet('Competencies', s.fw)}${mkSheet('Training Catalogues', s.catalog)}${mkSheet('Records', s.records)}${mkSheet('Assessment', s.assess)}</Workbook>`;
  dlBlob(xml, 'application/vnd.ms-excel;charset=utf-8;', 'needs-attention-report.xls');
  toast('Exported needs-attention-report.xls (4 tabs)');
}
const DL_ICO = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
const UP_ICO = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="M6 10l6-6 6 6"/><path d="M4 20h16"/></svg>`;
const attnBtn = k => `<button class="btn out" style="color:var(--bad);border-color:var(--bad)" onclick="exportPageNeedsAttention('${k}')">${DL_ICO} Download Needs Attention</button>`;
const JOBS_ICO = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>`;
const jobsBtn = (tab = 'all') => `<button class="btn out" onclick="openAllJobs('${tab}')">${JOBS_ICO} Recent uploads</button>`;
const TOPACT = {
  dash: `<button class="btn out" onclick="exportDashSummaryCsv()">${DL_ICO} Export CSV</button>`,
  fw: `${attnBtn('fw')} ${jobsBtn('fw')} <button class="btn pri" onclick="openUp('fw')">${UP_ICO} Upload competency framework</button>`,
  upload: `<button class="btn pri" onclick="openUploadAll(UP_ALL_TAB)">${UP_ICO} Upload</button>`,
  users: `<button class="btn out" onclick="exportUsersCsv()">${DL_ICO} Export</button> <button class="btn out" style="display:inline-flex;align-items:center;gap:6px" onclick="openRoles()"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span>Role Settings</span></button> <button class="btn pri" onclick="openInvite()">+ Create User</button>`
};
function toggleNavGroup(k, forceOpen) {
  const btn = $('#' + k + 'Group'), box = $('#nav-grp-' + k);
  if (!btn || !box) return;
  const open = forceOpen !== undefined ? forceOpen : btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  box.hidden = !open;
}
let IS_POPSTATE = false, LAST_HIST_KEY = '';
function captureNavState() {
  return {
    p: CUR_PAGE,
    fwDet: FW_CARDS_DETAIL || null,
    catDet: CAT_DETAIL || null,
    jobsTab: JOBS_TAB || 'all',
    jobsBack: JOBS_BACK || 'upload',
    flowCtx: {
      fwId: FLOW_CTX.fwId || null,
      fwTitle: FLOW_CTX.fwTitle || '',
      courseTitle: FLOW_CTX.courseTitle || '',
      compList: Array.isArray(FLOW_CTX.compList) ? [...FLOW_CTX.compList] : []
    }
  };
}
function navStateKey(s) {
  return `${s.p}|${s.fwDet || ''}|${s.catDet || ''}|${s.jobsTab}|${s.jobsBack}|${s.flowCtx.fwId || ''}|${s.flowCtx.courseTitle || ''}`;
}
function navHashFor(s) {
  if (s.p === 'fwcards' && s.fwDet) return `#fwcards/${s.fwDet}`;
  if (s.p === 'catalog' && s.catDet) return `#catalog/${s.catDet}`;
  return `#${s.p}`;
}
function pushNavHistory(replace = false) {
  if (IS_POPSTATE || !window.history || !history.pushState) return;
  const st = captureNavState();
  const key = navStateKey(st);
  if (!replace && key === LAST_HIST_KEY) return;
  LAST_HIST_KEY = key;
  const hash = navHashFor(st);
  if (replace) history.replaceState(st, '', hash);
  else history.pushState(st, '', hash);
}
window.addEventListener('popstate', e => {
  const st = e.state;
  if (!st || !st.p) return;
  IS_POPSTATE = true;
  try {
    FW_CARDS_DETAIL = st.fwDet || null;
    CAT_DETAIL = st.catDet || null;
    JOBS_TAB = st.jobsTab || 'all';
    JOBS_BACK = st.jobsBack || 'upload';
    FLOW_CTX.fwId = st.flowCtx?.fwId || null;
    FLOW_CTX.fwTitle = st.flowCtx?.fwTitle || '';
    FLOW_CTX.courseTitle = st.flowCtx?.courseTitle || '';
    FLOW_CTX.compList = Array.isArray(st.flowCtx?.compList) ? [...st.flowCtx.compList] : [];
    NAV_TRAIL = [];
    LAST_HIST_KEY = navStateKey(st);
    go(st.p, true);
  } finally {
    IS_POPSTATE = false;
  }
});
function go(p, keepTrail = false) {
  const navKey = p;
  if (!keepTrail) {
    NAV_TRAIL = [];
    FLOW_CTX.fwId = null; FLOW_CTX.fwTitle = ''; FLOW_CTX.courseTitle = '';
    if (p === 'dash') {
      if (typeof DASH_ATTN_PAGE !== 'undefined') DASH_ATTN_PAGE = false;
      if (typeof DASH_REC_COMP_KEY !== 'undefined') DASH_REC_COMP_KEY = null;
      if (typeof DASH_REC_STAFF_ID !== 'undefined') DASH_REC_STAFF_ID = null;
      if (typeof DASH_REC_ALL_COMPS !== 'undefined') DASH_REC_ALL_COMPS = false;
      if (typeof DASH_REC_ALL_PROGS !== 'undefined') DASH_REC_ALL_PROGS = false;
    }
    if (p === 'catalog') CAT_DETAIL = null;
    if (p === 'records') {
      if (typeof REC_GAP_CTX !== 'undefined') REC_GAP_CTX = null;
      if (typeof REC_TBL_FILT !== 'undefined') REC_TBL_FILT = [];
    }
    if (p === 'fw' || p === 'fwcards') { FW_CARDS_DETAIL = null; FW_CARDS_F.q = ''; }
  }
  if (p === 'fw') { p = 'fwcards'; FW_CARDS_DETAIL = null; }
  CUR_PAGE = p;
  $('#topActions').innerHTML = TOPACT[p] || '';
  document.querySelectorAll('.page').forEach(e => e.classList.toggle('on', e.id === 'p-' + p));
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('on', b.dataset.p === navKey || (p === 'roles' && b.dataset.p === 'users') || (p === 'fwcards' && (b.dataset.p === 'fw' || b.dataset.p === 'fwcards')) || (p === 'jobs' && b.dataset.p === (JOBS_BACK === 'fwcards' ? 'fwcards' : JOBS_BACK))));
  $('#title').textContent = navKey === 'fw' ? 'Competencies' : TITLES[p];
  if (['users', 'audit', 'settings'].includes(p)) toggleNavGroup('admin', true);
  RENDER[p]();
  resetPageScroll();
  pushNavHistory();
}
document.querySelectorAll('.nav[data-p]').forEach(b => b.addEventListener('click', () => {
  const p = b.dataset.p;
  if (p === 'fwcards' || p === 'fw') {
    FW_CARDS_DETAIL = null;
    FW_TBL_F.q = ''; FW_TBL_F.cSel = []; FW_TBL_F.fw = []; FW_TBL_F.lib = []; FW_TBL_F.pl = []; FW_TBL_F.cnt = []; FW_TBL_F.st = [];
    libState('fwcards').page = 1;
  } else if (p === 'catalog') {
    CAT_DETAIL = null;
    CAT_ATTN_ONLY = false;
    const st = libState('catalog'); st.f = {}; st.fq = {}; st.page = 1;
  }
  go(p);
}));
function adminRoleName() { const r = ROLES.find(r => r.locked); return r ? r.n : 'HR Administrator'; }
function curRole() { return ROLES.find(r => r.n === $('#role').value) || ROLES[0]; }
function applyRole() {
  const sel = $('#role'), v = sel.value; sel.innerHTML = ROLES.map(r => `<option>${esc(r.n)}</option>`).join(''); sel.value = ROLES.some(r => r.n === v) ? v : ROLES[0].n;
  $('#meRole').textContent = curRole().n;
  document.querySelectorAll('.nav.hide').forEach(b => b.classList.remove('hide'));
  $('#adminGroup').hidden = false; $('#nav-grp-admin').hidden = $('#adminGroup').getAttribute('aria-expanded') === 'false';
  ['usersLocked', 'auditLocked', 'setLocked'].forEach(id => $('#' + id).hidden = true);
  ['usersBody', 'auditBody', 'setBody'].forEach(id => $('#' + id).hidden = false);
}


/* ---------- LOGIN ---------- */
function doLogin() {
  const b = $('#loginBtn'); b.classList.add('busy'); b.lastElementChild.textContent = 'Signing in…';
  setTimeout(() => { $('#login').classList.add('out'); b.classList.remove('busy'); b.lastElementChild.textContent = 'Login with WOG AD'; AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Sign-in', tg: 'Entra ID', d: '—' }); USERS[0].last = now().slice(0, 10); go('dash'); }, 900);
}
function doLogout() { $('#login').classList.remove('out'); }



/* ---------- IDLE ADMIN ENFORCEMENT ---------- */
const DAY = 864e5;
function idleDays(u) { return Math.floor((Date.now() - new Date(u.last + 'T00:00:00')) / DAY); }
function fmtD(d) { const z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}`; }
function enforceIdle() {
  USERS.forEach(u => {
    if (u.r === adminRoleName() && u.on && idleDays(u) >= SET.idleDays) {
      const when = new Date(new Date(u.last + 'T00:00:00').getTime() + SET.idleDays * DAY); u.on = false; u.lapsed = fmtD(when); u.upd = `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}-${String(when.getDate()).padStart(2, '0')} 00:05`;
      AUDIT.push({ t: u.lapsed, u: 'System', a: 'Deactivate', tg: u.n, d: `Active → Deactivated · ${SET.idleDays} days idle` });
    }
  });
}
function idleInfo(u) {
  if (u.lapsed) return { flag: true, tip: `Deactivated ${u.lapsed} after ${SET.idleDays} days without sign-in` };
  if (!u.on) return { flag: true, tip: 'Inactive account' };
  if (u.r !== adminRoleName()) return { flag: false, tip: '' };
  const d = idleDays(u), left = SET.idleDays - d, sent = SET.remind.filter(x => d >= x);
  if (d >= SET.idleDays || sent.length) return { flag: true, tip: `Deactivates in ${left} day${left === 1 ? '' : 's'} · reminder sent on day ${sent[sent.length - 1] || d}` };
  return { flag: false, tip: '' };
}
function rSettings() {
  if ($('#thrRange')) $('#thrRange').value = SET.thr;
  if ($('#thrNum')) $('#thrNum').value = SET.thr;
  if ($('#autoThrRange')) $('#autoThrRange').value = SET.autoThr;
  if ($('#autoThrNum')) $('#autoThrNum').value = SET.autoThr;
}

function applyThresholds(v, av, logAudit = false) {
  const prevThr = SET.thr, prevAuto = SET.autoThr;
  SET.thr = v; SET.autoThr = av; SET.thrBy = 'Nurul Hassan'; SET.thrOn = 'Just now';
  CAT.forEach(x => {
    if ((x.conf || 0) >= 50) {
      x.st = x.conf < v ? 'Pending review' : 'Active';
      if (x.hist && x.hist.length) {
        const lh = x.hist[x.hist.length - 1];
        if ((lh.conf || 0) >= 50) lh.st = lh.conf < v ? 'Pending review' : 'Active';
      }
    }
  });
  if (logAudit && (prevThr !== v || prevAuto !== av)) {
    AUDIT.unshift({ t: 'Just now', u: 'Nurul Hassan', a: 'Setting', tg: 'Mapping confidence thresholds', d: `Human Review: ${prevThr}% → ${v}% · Auto-accept: ${prevAuto}% → ${av}%` });
    toast(`Thresholds updated: Human Review < ${v}%, Auto-accept ≥ ${av}%`);
  }
  rCat(); rRec(); rFwCards(); rFw(); rDash();
}
function thrPreview(v, fromNum = false, commit = false) {
  if (fromNum) {
    if (v === '') return;
    const n = Number(v);
    if (!Number.isNaN(n) && n >= 50 && n <= 99) {
      $('#thrRange').value = n;
      applyThresholds(n, Math.max(n, SET.autoThr), false);
    }
    return;
  }
  const n = Math.max(50, Math.min(99, +v || 80));
  $('#thrRange').value = n;
  $('#thrNum').value = n;
  const av = Math.max(n, SET.autoThr);
  if (av !== SET.autoThr && $('#autoThrRange') && $('#autoThrNum')) {
    $('#autoThrRange').value = av;
    $('#autoThrNum').value = av;
  }
  applyThresholds(n, av, commit);
}
function autoThrPreview(v, fromNum = false, commit = false) {
  if (fromNum) {
    if (v === '') return;
    const n = Number(v);
    if (!Number.isNaN(n) && n >= 50 && n <= 99 && $('#autoThrRange')) {
      $('#autoThrRange').value = n;
      applyThresholds(SET.thr, Math.max(SET.thr, n), false);
    }
    return;
  }
  const n = Math.max(SET.thr, Math.min(99, +v || 95));
  if ($('#autoThrRange')) $('#autoThrRange').value = n;
  if ($('#autoThrNum')) $('#autoThrNum').value = n;
  applyThresholds(SET.thr, n, commit);
}
/* ---------- ACCOUNT MENU ---------- */
function openMe(ev) {
  if (POP) { closePop(); return; } const d = document.createElement('div'); d.className = 'pop'; d.style.minWidth = '220px';
  d.innerHTML = `<div class="mh">Signed in as</div><div style="margin-bottom:8px"><b>Nurul Hassan</b><br><span class="dim">nurul_hassan@lta.gov.sg</span></div><div class="mh">Switch role</div>${ROLES.map(r => `<label><input type="radio" name="swrole" value="${esc(r.n)}" ${curRole().n === r.n ? 'checked' : ''}> ${esc(r.n)}</label>`).join('')}<button class="btn sm so" onclick="closePop();doLogout()">Sign out</button>`;
  d.querySelectorAll('input').forEach(i => i.onchange = () => { $('#role').value = i.value; applyRole(); toast('Viewing as ' + i.value); closePop(); });
  document.body.appendChild(d); placePop(d, ev.currentTarget, { above: true }); POP = d;
}
/* ---------- SIDEBAR ---------- */
function toggleSide(force) {
  const a = document.querySelector('.app'); const c = force == null ? !a.classList.contains('collapsed') : force; a.classList.toggle('collapsed', c);
  const t = $('#tog'); t.title = t.ariaLabel = c ? 'Expand sidebar' : 'Collapse sidebar'; try { localStorage.setItem('side', c ? '1' : '0'); } catch (e) { }
}
try { if (localStorage.getItem('side') === '1') toggleSide(true); } catch (e) { }
enforceIdle(); rDash(); applyRole(); pushNavHistory(true);
