/* ---------- RENDERERS ---------- */
function dashGo(p, f = {}, fq = {}, msg = '') {
  const st = libState(p);
  st.f = Object.assign({}, f);
  st.fq = Object.assign({}, fq);
  st.page = 1;
  go(p);
  if (msg) toast(msg);
}
function dashOpenFwStatus(stVal = null) {
  FW_CARDS_DETAIL = null;
  FW_TBL_F.q = DASH_F.q || ''; FW_TBL_F.cSel = [...DASH_F.comp]; FW_TBL_F.fw = [...DASH_F.fw];
  FW_TBL_F.lib = [];
  FW_TBL_F.pl = [...DASH_F.pl];
  FW_TBL_F.cnt = []; FW_TBL_F.st = stVal ? [stVal] : [];
  libState('fwcards').page = 1;
  go('fwcards');
}
function dashOpenFwTagged(hasTagged) {
  const ver = verOn(FWDATE), fwRows = ver ? FW.filter(x => x.hist.some(h => h.v === ver.v)) : [];
  const atFw = x => x.hist.find(h => h.v === (ROWVER[x._id] || ver.v)) || x.hist.find(h => h.v === ver.v);
  FW_CARDS_DETAIL = null;
  FW_TBL_F.q = DASH_F.q || ''; FW_TBL_F.cSel = [...DASH_F.comp]; FW_TBL_F.fw = [...DASH_F.fw];
  FW_TBL_F.lib = [];
  FW_TBL_F.pl = [...DASH_F.pl];
  FW_TBL_F.st = [];
  if (hasTagged === false) {
    FW_TBL_F.cnt = ['0'];
  } else if (hasTagged === true) {
    const nonZero = [...new Set(fwRows.map(x => String(fwCourses(x, atFw(x)).length)).filter(n => n !== '0'))];
    FW_TBL_F.cnt = nonZero.length ? nonZero : ['__none__'];
  } else {
    FW_TBL_F.cnt = [];
  }
  libState('fwcards').page = 1;
  go('fwcards');
}
function dashOpenAttn(kind) {
  if (kind === 'catalog') {
    CAT_DETAIL = null;
    CAT_ATTN_ONLY = true;
    dashGo('catalog', DASH_F.pl.length ? { pl: DASH_F.pl.map(n => 'PL' + n) } : {});
  }
}
function dashNominate(staffId, comp) {
  const hasMatch = CAT.some(c => c.tags.some(t => norm(t[0]) === norm(comp)));
  dashGo('catalog', hasMatch ? { tags: comp } : {}, {}, staffId ? `Select a programme title in “${comp}” to nominate Staff ${staffId}` : `Showing training catalogue programme titles for “${comp}”`);
}
function dashAddCourse(comp) {
  dashGo('catalog', {}, {}, `Upload or tag a training catalogue programme title for “${comp}”`);
  openUp('catalog');
}
const DASH_F = {
  startDate: '', endDate: '',
  cluster: [], group: [], subGroup: [], division: [], grade: [],
  fw: [], comp: [], pl: [], prog: [], progType: [],
  q: ''
};
let DASH_ADV_OPEN = false;
let DASH_SEL_OPEN = null;
let DASH_SEL_Q = '';
function resetDashFilters() {
  DASH_F.startDate = ''; DASH_F.endDate = '';
  DASH_F.cluster = []; DASH_F.group = []; DASH_F.subGroup = []; DASH_F.division = []; DASH_F.grade = [];
  DASH_F.fw = []; DASH_F.comp = []; DASH_F.pl = []; DASH_F.prog = []; DASH_F.progType = [];
  DASH_F.q = '';
  DASH_ADV_OPEN = false;
  DASH_SEL_OPEN = null;
  DASH_SEL_Q = '';
  rDash();
}
function clearDashAdvFilters() {
  DASH_F.fw = []; DASH_F.comp = []; DASH_F.pl = []; DASH_F.prog = []; DASH_F.progType = [];
  rDash();
}
const DASH_ORG_MAP = {
  'Rail Safety': { cluster: 'Rail & Engineering', group: 'Rail Group', subGroup: 'Rail Operations & Safety', division: 'Rail Safety' },
  'IFD': { cluster: 'Infrastructure & Design', group: 'Infrastructure Group', subGroup: 'Infrastructure Design & Delivery', division: 'IFD' },
  'Enforcement': { cluster: 'Compliance & Operations', group: 'Policy & Enforcement Group', subGroup: 'Regulatory & Enforcement', division: 'Enforcement' },
  'Customer Ops': { cluster: 'Public & Commuter', group: 'Commuter & Experience Group', subGroup: 'Customer Experience', division: 'Customer Ops' }
};
const DASH_GRADES = ['LTE 1', 'LTE 2', 'LTE 3', 'LTE 4', 'LTE 5', 'LTE 6'];
function dashOrgFor(dept, staffId) {
  const base = DASH_ORG_MAP[dept] || { cluster: 'Corporate & Operations', group: dept || 'General Group', subGroup: dept || 'General', division: dept || 'General' };
  const sidNum = parseInt(String(staffId || '0').replace(/\D/g, ''), 10) || 0;
  return { ...base, grade: DASH_GRADES[sidNum % DASH_GRADES.length] };
}
document.addEventListener('click', e => {
  if (DASH_SEL_OPEN && !e.target.closest('.db-ssel')) {
    DASH_SEL_OPEN = null;
    DASH_SEL_Q = '';
    document.querySelectorAll('.db-ssel.open').forEach(el => {
      el.classList.remove('open');
      const p = el.querySelector('.db-ssel-pop');
      if (p) p.remove();
      const b = el.querySelector('.db-ssel-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  if (DASH_ADV_OPEN && !e.target.closest('.db-adv-wrap')) {
    DASH_ADV_OPEN = false;
    const pop = $('.db-adv-pop');
    if (pop) pop.hidden = true;
    const btn = $('#dashAdvBtn');
    if (btn) btn.classList.remove('pri');
  }
});
function positionDashSelPop() {
  const wrap = document.querySelector('.db-ssel.open');
  if (!wrap) return;
  const btn = wrap.querySelector('.db-ssel-btn');
  const pop = wrap.querySelector('.db-ssel-pop');
  if (!btn || !pop) return;
  const r = btn.getBoundingClientRect();
  pop.style.minWidth = Math.max(240, Math.round(r.width)) + 'px';
  const pw = pop.offsetWidth || 260;
  const ph = pop.offsetHeight || 240;
  let left = r.left;
  if (left + pw > window.innerWidth - 12) left = Math.max(12, window.innerWidth - pw - 12);
  let top = r.bottom + 4;
  if (top + ph > window.innerHeight - 12 && r.top - ph - 4 > 12) top = r.top - ph - 4;
  pop.style.left = Math.round(left) + 'px';
  pop.style.top = Math.round(top) + 'px';
}
function dashSelToggle(key, e) {
  if (e) e.stopPropagation();
  DASH_SEL_OPEN = (DASH_SEL_OPEN === key ? null : key);
  DASH_SEL_Q = '';
  rDash();
  if (DASH_SEL_OPEN === key) {
    positionDashSelPop();
    const inp = $('#dashSelSearch');
    if (inp) inp.focus();
  }
}
function dashSelPick(key, val, e) {
  if (e) e.stopPropagation();
  DASH_F[key] = val;
  if (key === 'cluster') { DASH_F.group = 'all'; DASH_F.subGroup = 'all'; DASH_F.division = 'all'; }
  if (key === 'group') { DASH_F.subGroup = 'all'; DASH_F.division = 'all'; }
  if (key === 'subGroup') DASH_F.division = 'all';
  DASH_SEL_OPEN = null;
  DASH_SEL_Q = '';
  rDash();
}
function dashSelToggleMulti(key, val, e) {
  if (e) e.stopPropagation();
  if (val === 'all') {
    DASH_F[key] = [];
  } else {
    const arr = Array.isArray(DASH_F[key]) ? DASH_F[key] : [];
    const idx = arr.indexOf(val);
    if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
    DASH_F[key] = arr;
  }
  if (key === 'fw') DASH_F.comp = [];
  if (key === 'cluster') { DASH_F.group = []; DASH_F.subGroup = []; DASH_F.division = []; }
  if (key === 'group') { DASH_F.subGroup = []; DASH_F.division = []; }
  if (key === 'subGroup') DASH_F.division = [];
  rDash();
  positionDashSelPop();
  const inp = $('#dashSelSearch');
  if (inp) { inp.focus(); const len = inp.value.length; inp.setSelectionRange(len, len); }
}
function dashSelFilter(q) {
  DASH_SEL_Q = q;
  const term = norm(q);
  const opts = document.querySelectorAll('#dashSelOpts .db-ssel-opt');
  let vis = 0;
  opts.forEach(btn => {
    const show = !term || (btn.dataset.lbl || '').includes(term);
    btn.style.display = show ? '' : 'none';
    if (show) vis++;
  });
  const empty = $('#dashSelEmpty');
  if (empty) empty.style.display = vis ? 'none' : '';
}
function dashSelHtml(key, arr, cur, fmt = v => v, alignRight = false, multi = false) {
  const isOpen = DASH_SEL_OPEN === key;
  const curArr = multi ? (Array.isArray(cur) ? cur.map(String) : []) : [];
  const curStr = multi ? '' : String(cur);
  const curLabel = multi
    ? (curArr.length === 0 ? 'All' : curArr.length === 1 ? fmt(curArr[0]) : `${curArr.length} selected`)
    : (curStr === 'all' ? 'All' : fmt(cur));
  const items = [{ v: 'all', l: 'All' }, ...arr.map(v => ({ v: String(v), l: String(fmt(v)) }))];
  const term = isOpen ? norm(DASH_SEL_Q) : '';
  let optsHtml = '';
  let vis = 0;
  if (isOpen) {
    optsHtml = items.map(it => {
      const sel = multi ? (it.v === 'all' ? curArr.length === 0 : curArr.includes(it.v)) : (it.v === curStr);
      const show = !term || norm(it.l).includes(term);
      if (show) vis++;
      if (multi) {
        return `<label class="db-ssel-opt${sel ? ' sel' : ''}" data-lbl="${esc(norm(it.l))}" style="${show ? '' : 'display:none'}"><span style="display:flex;align-items:center;gap:7px;min-width:0"><input type="checkbox" ${sel ? 'checked' : ''} onchange="dashSelToggleMulti('${key}','${escArg(it.v)}',event)"><span style="overflow:hidden;text-overflow:ellipsis">${esc(it.l)}</span></span></label>`;
      }
      return `<button type="button" class="db-ssel-opt${sel ? ' sel' : ''}" data-lbl="${esc(norm(it.l))}" style="${show ? '' : 'display:none'}" onclick="dashSelPick('${key}','${escArg(it.v)}',event)"><span>${esc(it.l)}</span>${sel ? '<span class="db-ssel-chk">✓</span>' : ''}</button>`;
    }).join('');
  }
  return `<div class="db-ssel${isOpen ? ' open' : ''}" onclick="event.stopPropagation()">
    <button type="button" class="db-ssel-btn" aria-expanded="${isOpen}" onclick="dashSelToggle('${key}',event)">
      <span class="db-ssel-val">${esc(curLabel)}</span>
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
    </button>
    ${isOpen ? `<div class="db-ssel-pop${alignRight ? ' right' : ''}">
      <div class="db-ssel-search">
        ${SVG.search}
        <input type="text" id="dashSelSearch" value="${esc(DASH_SEL_Q)}" placeholder="Search…" oninput="dashSelFilter(this.value)" onkeydown="if(event.key==='Escape'){DASH_SEL_OPEN=null;DASH_SEL_Q='';rDash();}">
      </div>
      <div class="db-ssel-opts" id="dashSelOpts">
        ${optsHtml}
        <div id="dashSelEmpty" class="db-ssel-empty" style="${vis ? 'display:none' : ''}">No matches</div>
      </div>
      ${multi ? `<div style="display:flex;justify-content:space-between;gap:6px;padding-top:6px;border-top:1px solid var(--line2)"><button type="button" class="btn sm out" onclick="dashSelToggleMulti('${key}','all',event)">Clear</button><button type="button" class="btn sm pri" onclick="DASH_SEL_OPEN=null;DASH_SEL_Q='';rDash()">Done</button></div>` : ''}
    </div>` : ''}
  </div>`;
}
function dashDatePreset(from, to, e) {
  if (e) e.stopPropagation();
  DASH_F.startDate = from;
  DASH_F.endDate = to;
  DASH_SEL_OPEN = null;
  rDash();
}
function dashDateRangeHtml() {
  const isOpen = DASH_SEL_OPEN === 'dateRange';
  const hasVal = !!(DASH_F.startDate || DASH_F.endDate);
  const lbl = hasVal
    ? `${DASH_F.startDate ? fmtDashDate(DASH_F.startDate) : '…'} – ${DASH_F.endDate ? fmtDashDate(DASH_F.endDate) : '…'}`
    : 'All time';
  return `<div class="db-ssel${isOpen ? ' open' : ''}" onclick="event.stopPropagation()">
    <button type="button" class="db-ssel-btn" aria-expanded="${isOpen}" onclick="dashSelToggle('dateRange',event)">
      <span class="db-ssel-val">${esc(lbl)}</span>
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
    </button>
    ${isOpen ? `<div class="db-ssel-pop" style="min-width:268px;padding:10px;gap:8px">
      <div style="display:flex;gap:5px;flex-wrap:wrap">
        <button type="button" class="btn sm out" onclick="dashDatePreset('2026-01-01','2026-12-31',event)">2026</button>
        <button type="button" class="btn sm out" onclick="dashDatePreset('2025-01-01','2025-12-31',event)">2025</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--ink3);font-weight:600">From<input type="date" style="width:100%;max-width:none" value="${esc(DASH_F.startDate)}" onchange="DASH_F.startDate=this.value;rDash()"></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--ink3);font-weight:600">To<input type="date" style="width:100%;max-width:none" value="${esc(DASH_F.endDate)}" onchange="DASH_F.endDate=this.value;rDash()"></label>
      </div>
      <div style="display:flex;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid var(--line2)">
        <button type="button" class="btn sm out" onclick="dashDatePreset('','',event)">Clear</button>
        <button type="button" class="btn sm pri" onclick="DASH_SEL_OPEN=null;rDash()">Done</button>
      </div>
    </div>` : ''}
  </div>`;
}
const dashFmtN = n => Number(n || 0).toLocaleString();
function dashGroupedCardHtml({ title, ico, icoBg, icoCol, manageFn, total, totalLabel = 'Total', midTile, endTile, extraTile = null, totalLbl, secondLbl, priBarCol = '#2563EB', secBarCol = '#DC2626', subSuffix = 'attn', secColor = 'var(--bad)', byLvl, onBarClick, plFilter, fullSpan = false }) {
  const maxTot = Math.max(1, ...byLvl.map(l => l.tot));
  return `<div class="db-card"${fullSpan ? ' style="grid-column:1 / -1"' : ''}>
    <div class="db-chead">
      <div class="db-ctitle">
        <span class="db-ico" style="background:${icoBg};color:${icoCol}">${ico}</span>
        <h2>${title}</h2>
      </div>
      <button type="button" class="clink" title="Manage" aria-label="Manage" style="background:none;border:0;font:inherit;font-size:14px;line-height:1;font-weight:600;cursor:pointer" onclick="${manageFn}">→</button>
    </div>
    <div class="db-tiles">
      <div class="db-tile">
        <div class="db-tile-l">${totalLabel}</div>
        <div class="db-tile-v mono">${dashFmtN(total)}</div>
      </div>
      ${midTile ? `<div class="${midTile.cls || 'db-tile'}"${midTile.onclick ? ` role="button" tabindex="0" title="${esc(midTile.title || '')}" onclick="${midTile.onclick}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${midTile.onclick}}"` : ''}>
        <div class="db-tile-l">${midTile.label}</div>
        <div class="db-tile-v mono" style="color:${midTile.color}">${dashFmtN(midTile.val)}</div>
        ${midTile.sub ? `<div class="db-tile-s">${midTile.sub}</div>` : ''}
      </div>` : ''}
      <div class="${endTile.cls || 'db-tile'}"${endTile.onclick ? ` role="button" tabindex="0" title="${esc(endTile.title || '')}" onclick="${endTile.onclick}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${endTile.onclick}}"` : ''}>
        <div class="db-tile-l">${endTile.label}</div>
        <div class="db-tile-v mono" style="color:${endTile.color || 'var(--ink)'}">${endTile.valText}</div>
        ${endTile.sub ? `<div class="db-tile-s">${endTile.sub}</div>` : ''}
        ${endTile.barPct != null ? `<div class="db-pbar" style="margin-top:8px"><i style="width:${Math.min(100, Number(endTile.barPct))}%;background:${endTile.barCol || 'var(--bad)'}"></i></div>` : ''}
      </div>
      ${extraTile ? `<div class="${extraTile.cls || 'db-tile'}"${extraTile.onclick ? ` role="button" tabindex="0" title="${esc(extraTile.title || '')}" onclick="${extraTile.onclick}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${extraTile.onclick}}"` : ''}>
        <div class="db-tile-l">${extraTile.label}</div>
        <div class="db-tile-v mono" style="color:${extraTile.color || 'var(--ink)'}">${dashFmtN(extraTile.val)}</div>
        ${extraTile.sub ? `<div class="db-tile-s">${extraTile.sub}</div>` : ''}
      </div>` : ''}
    </div>
    <div class="db-sec-h"><b>By proficiency level (${plFilter ? 'PL' + plFilter : 'PL1–PL5'})</b></div>
    <div class="db-bars5" style="grid-template-columns:repeat(${byLvl.length},minmax(0,1fr))">
      ${byLvl.map(l => {
    const hTot = l.tot ? Math.max(4, Math.round((l.tot / maxTot) * 84)) : 0;
    const hSec = l.sec ? Math.max(4, Math.round((l.sec / maxTot) * 84)) : 0;
    return `<div class="db-bgrp" onclick="${onBarClick(l.n)}" title="PL${l.n}: ${l.tot} ${totalLbl.toLowerCase()} · ${l.sec} ${subSuffix}">
          <div class="db-bpair">
            <div class="db-bar" style="height:${hTot}px;background:${priBarCol}"><span class="db-blbl"><b>${dashFmtN(l.tot)}</b><br><span class="dim">${l.pct}%</span></span></div>
            <div class="db-bar" style="height:${hSec}px;background:${secBarCol}">${l.sec ? `<span class="db-blbl" style="color:${secColor}"><b>${dashFmtN(l.sec)}</b></span>` : ''}</div>
          </div>
          <span class="mono" style="font-size:11.5px;font-weight:600">PL${l.n}</span>
        </div>`;
  }).join('')}
    </div>
    <div class="db-legend">
      <span><i class="db-dot" style="background:${priBarCol}"></i>${totalLbl}</span>
      <span><i class="db-dot" style="background:${secBarCol}"></i>${secondLbl}</span>
    </div>
    <div class="db-lvl5" style="grid-template-columns:repeat(${byLvl.length},minmax(0,1fr))">
      ${byLvl.map(l => `<div class="db-lbox" onclick="${onBarClick(l.n)}">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px"><b class="mono">PL${l.n}</b><span class="dim mono">${l.pct}%</span></div>
        <div class="mono" style="font-size:15px;font-weight:700;margin-top:2px">${dashFmtN(l.tot)}</div>
        <div style="font-size:11px;margin-top:2px;color:${l.sec ? secColor : 'var(--ink3)'}">${l.sec} ${subSuffix}</div>
      </div>`).join('')}
    </div>
  </div>`;
}
function dashRecCardHtml(scopedRecs, scopedAss = [], scopedStaff = []) {
  const catMap = new Map(CAT.map(c => [norm(c.t), c]));
  const totalHrs = scopedRecs.reduce((s, r) => s + Number(r.h || 0), 0);
  const allLearners = new Set(scopedRecs.map(r => r.id).filter(Boolean));
  const staffPool = new Set([...allLearners, ...scopedAss.map(a => a.id).filter(Boolean), ...scopedStaff.map(s => s.id).filter(Boolean)]);
  const avgHrsAll = allLearners.size ? (totalHrs / allLearners.size).toFixed(1) : '0.0';

  const ihPrStaff = new Set();
  const byType = new Map();
  const addType = (lbl, r) => {
    if (!byType.has(lbl)) byType.set(lbl, { lbl, hrs: 0, staff: new Set(), cnt: 0 });
    const e = byType.get(lbl);
    e.hrs += Number(r.h || 0);
    if (r.id) e.staff.add(r.id);
    e.cnt++;
  };
  let ihHrs = 0, prHrs = 0;
  const ihStaff = new Set(), prStaff = new Set();
  scopedRecs.forEach(r => {
    const c = catMap.get(norm(r.course || ''));
    const progType = c ? (catAt(c).type || c.type || 'Other') : (r.match === 'In-house' ? 'In-house' : 'Other');
    const isIH = r.match === 'In-house' || (c && (c.src === 'In-house' || progType === 'In-house'));
    const isPR = !isIH && (r.match === 'Catalog' || (c && c.src === 'Public'));
    if (isIH) { ihHrs += Number(r.h || 0); if (r.id) { ihStaff.add(r.id); ihPrStaff.add(r.id); } }
    else if (isPR) { prHrs += Number(r.h || 0); if (r.id) { prStaff.add(r.id); ihPrStaff.add(r.id); } }
    addType(progType, r);
  });
  const partPct = staffPool.size ? ((ihPrStaff.size / staffPool.size) * 100).toFixed(1) : '0.0';
  const typeRows = [...byType.values()].sort((a, b) => b.hrs - a.hrs);
  const maxTypeHrs = Math.max(1, ...typeRows.map(t => t.hrs));
  const dR = 46, dC = 2 * Math.PI * dR, partLen = staffPool.size ? (ihPrStaff.size / staffPool.size) * dC : 0;
  const ihAvg = ihStaff.size ? (ihHrs / ihStaff.size).toFixed(1) : '0.0';
  const prAvg = prStaff.size ? (prHrs / prStaff.size).toFixed(1) : '0.0';

  return `<div class="db-card" style="grid-column:1 / -1">
    <div class="db-chead">
      <div class="db-ctitle">
        <span class="db-ico" style="background:var(--good-soft);color:var(--good)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10l-10-5-10 5 10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></span>
        <h2>Learning Hours &amp; Participation Rate</h2>
      </div>
      <button type="button" class="clink" title="View all records" aria-label="View all records" style="background:none;border:0;font:inherit;font-size:14px;line-height:1;font-weight:600;cursor:pointer" onclick="go('records')">→</button>
    </div>
    <div class="db-tiles">
      <div class="db-tile"><div class="db-tile-l">Total Learning Hours</div><div class="db-tile-v mono">${dashFmtN(Math.round(totalHrs * 10) / 10)}h</div></div>
      <div class="db-tile"><div class="db-tile-l">Avg Hours / Learner</div><div class="db-tile-v mono" style="color:var(--accent)">${avgHrsAll}h</div><div class="db-tile-s">${dashFmtN(allLearners.size)} distinct employees</div></div>
      <div class="db-tile"><div class="db-tile-l">Participation Rate</div><div class="db-tile-v mono" style="color:var(--good)">${partPct}%</div><div class="db-tile-s">${dashFmtN(ihPrStaff.size)}/${dashFmtN(staffPool.size)} attended ≥1 IH/PR</div></div>
    </div>
    <div class="db-split">
      <div class="db-rec-sub" style="padding:14px 18px">
        <div class="db-sec-h" style="margin-bottom:6px;flex-direction:column;align-items:flex-start;gap:2px">
          <b>Participation Rate</b>
          <span class="dim" style="font-size:11.5px;font-weight:400">No. of employees attended at least 1 IH or PR programme</span>
        </div>
        <div style="display:flex;justify-content:center;padding:4px 0">
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="${dR}" fill="none" stroke="var(--line)" stroke-width="15"/>
            <circle cx="64" cy="64" r="${dR}" fill="none" stroke="#16A34A" stroke-width="15" stroke-dasharray="${partLen.toFixed(2)} ${dC.toFixed(2)}" transform="rotate(-90 64 64)" style="cursor:pointer" onclick="go('records')"/>
            <text x="64" y="61" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)" class="mono">${dashFmtN(ihPrStaff.size)}</text>
            <text x="64" y="74" text-anchor="middle" font-size="8" fill="var(--ink3)">of ${dashFmtN(staffPool.size)} (${partPct}%)</text>
          </svg>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;font-size:12px">
          <div style="display:flex;justify-content:space-between;gap:12px"><span><i class="db-dot" style="background:#2563EB"></i>In-House (IH)</span><span class="mono"><b>${dashFmtN(ihStaff.size)}</b> <span class="dim">(${Math.round(ihHrs)}h · ${ihAvg}h/emp)</span></span></div>
          <div style="display:flex;justify-content:space-between;gap:12px"><span><i class="db-dot" style="background:#16A34A"></i>Public Run (PR)</span><span class="mono"><b>${dashFmtN(prStaff.size)}</b> <span class="dim">(${Math.round(prHrs)}h · ${prAvg}h/emp)</span></span></div>
          <div style="display:flex;justify-content:space-between;gap:12px"><span><i class="db-dot" style="background:var(--line)"></i>Not attended (0 IH/PR)</span><span class="mono"><b>${dashFmtN(Math.max(0, staffPool.size - ihPrStaff.size))}</b> <span class="dim">employees</span></span></div>
        </div>
      </div>
      <div class="db-rec-sub" style="padding:14px 18px">
        <div class="db-sec-h" style="margin-bottom:8px"><b>Hours by Programme Type</b></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${typeRows.length ? typeRows.map(t => {
    const avg = t.staff.size ? (t.hrs / t.staff.size).toFixed(1) : '0.0';
    const wPct = Math.round((t.hrs / maxTypeHrs) * 100);
    return `<div>
              <div style="display:flex;justify-content:space-between;font-size:12px"><b>${esc(t.lbl)}</b><span class="mono"><b>${dashFmtN(Math.round(t.hrs * 10) / 10)}h</b> <span class="dim">(${avg}h/emp)</span></span></div>
              <div class="db-pbar"><i style="width:${wPct}%;background:#2563EB"></i></div>
            </div>`;
  }).join('') : `<div class="dim" style="font-size:12px">No learning records match these filters.</div>`}
        </div>
      </div>
    </div>
  </div>`;
}
const DASH_ATTN_CATS = [
  'Without competencies tagged',
  'Competencies without training programmes',
  'Below confidence level',
  'Missing fields'
];
let DASH_ATTN_ITEMS = [];
let DASH_ATTN_MODAL_F = { q: '', cat: 'all' };
let DASH_ATTN_PAGE = false;
function fmtDashDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || '14 Nov 2026';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const mos = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${mos[(m - 1) % 12] || ''} ${y}`;
}
function buildDashAttnItems(scopedCats, fwUntaggedList = [], scopedRecs = []) {
  const items = [];
  scopedCats.forEach(c => {
    const ch = catAt(c), tags = ch.tags || c.tags || [];
    const flaggedDate = fmtDashDate(ch.from || c.upd || '2026-11-14');
    const missing = [];
    if (!c.p || c.p === '—' || c.p === 'missing') missing.push('Provider');
    if (/sharepoint/i.test(c.url || '')) missing.push('Course URL (SharePoint)');
    if (!ch.dur || ch.dur === '—') missing.push('Duration');
    if (ch.st === 'Invalid' && !missing.length) missing.push('Invalid details');
    const noTags = !tags.some(t => t && t[0]);
    const lowConf = ch.conf > 0 && ch.conf < thr();
    const belowAccept = ch.conf >= thr() && ch.conf < SET.autoThr && ch.st === 'Pending review';
    let category = null;
    if (missing.length) category = 'Missing fields';
    else if (noTags) category = 'Without competencies tagged';
    else if (lowConf || belowAccept) category = 'Below confidence level';
    else if (ch.st !== 'Active' || (c.rating > 0 && c.rating < 4.5)) category = 'Below confidence level';
    if (!category) return;
    const reasonParts = [];
    if (category === 'Missing fields') {
      reasonParts.push(`Missing: ${missing.join(', ')}`);
    } else if (category === 'Without competencies tagged') {
      [c.p, ch.type, ch.dur].filter(v => v && v !== '—').forEach(v => reasonParts.push(esc(v)));
    } else {
      if (lowConf) reasonParts.push(`Conf ${ch.conf}% (<${thr()}%)`);
      else if (belowAccept) reasonParts.push(`Conf ${ch.conf}% (<${SET.autoThr}% acceptance)`);
      if (ch.st !== 'Active' && ch.st !== 'Invalid') reasonParts.push(esc(ch.st));
    }
    const score = (missing.length ? 100 : noTags ? 75 : lowConf ? 55 : belowAccept ? 45 : 25) + (lowConf ? (thr() - ch.conf) : belowAccept ? (SET.autoThr - ch.conf) : 0);
    items.push({
      kind: 'Programme Title', category, title: c.t, flaggedDate,
      reason: reasonParts.join(' · ') || 'Needs review',
      score, actLabel: missing.length ? 'Fix' : 'Review',
      onclick: `$('#m-hist').hidden=true;openCatDetail('${c._id}')`
    });
  });
  fwUntaggedList.forEach(m => {
    const plsTxt = activePlsOf(m.h.pl).map(n => 'PL' + n).join(', ');
    const verObj = VERSIONS.find(v => v.v === m.h.v);
    const flaggedDate = fmtDashDate(verObj?.from || '2026-05-07');
    items.push({
      kind: 'Competency',
      category: 'Competencies without training programmes',
      title: m.compTitle,
      flaggedDate,
      reason: [esc(m.h.fw || m.x.fw), plsTxt].filter(Boolean).join(' · ') || 'Needs tagging',
      score: 65,
      actLabel: 'Tag',
      onclick: `$('#m-hist').hidden=true;openFwCardDetail('${m.x._id}')`
    });
  });
  scopedRecs.forEach(r => {
    if (r.p && r.p !== 'missing' && r.st !== 'Invalid') return;
    items.push({
      kind: 'Record',
      category: 'Missing fields',
      title: `${r.id} · ${r.course}`,
      flaggedDate: fmtDashDate(r.date || '2026-11-14'),
      reason: 'Missing: Provider',
      score: 90,
      actLabel: 'Fix',
      onclick: `$('#m-hist').hidden=true;dashGo('records',{id:'${escArg(r.id)}'})`
    });
  });
  return items.sort((a, b) => b.score - a.score);
}
function openDashAttnModal(cat = 'all') {
  DASH_ATTN_MODAL_F.cat = cat || 'all';
  DASH_ATTN_MODAL_F.q = '';
  rDashAttnModal();
  $('#m-hist').hidden = false;
}
function openDashAttnPage(cat = 'all') {
  DASH_ATTN_MODAL_F.cat = cat || 'all';
  DASH_ATTN_MODAL_F.q = '';
  const st = libState('dashattn');
  st.f = {}; st.fq = {}; st.page = 1;
  DASH_ATTN_PAGE = true;
  rDash();
  resetPageScroll();
}
function rDashAttnModal() {
  const ql = (DASH_ATTN_MODAL_F.q || '').trim().toLowerCase();
  const filtered = DASH_ATTN_ITEMS.filter(it =>
    (DASH_ATTN_MODAL_F.cat === 'all' || it.category === DASH_ATTN_MODAL_F.cat) &&
    (!ql || (it.title + ' ' + it.category + ' ' + it.reason + ' ' + it.kind).toLowerCase().includes(ql))
  );
  $('#histTitle').textContent = 'Need attention — All items';
  $('#histSub').textContent = `${filtered.length} of ${DASH_ATTN_ITEMS.length} item${DASH_ATTN_ITEMS.length === 1 ? '' : 's'} shown`;
  const catOpts = `<option value="all" ${DASH_ATTN_MODAL_F.cat === 'all' ? 'selected' : ''}>All categories (${DASH_ATTN_ITEMS.length})</option>` +
    DASH_ATTN_CATS.map(c => {
      const n = DASH_ATTN_ITEMS.filter(i => i.category === c).length;
      return `<option value="${esc(c)}" ${DASH_ATTN_MODAL_F.cat === c ? 'selected' : ''}>${esc(c)} (${n})</option>`;
    }).join('');
  $('#histBody').innerHTML = `
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;align-items:center">
      <div class="db-search" style="flex:1;min-width:220px">${SVG.search}<input type="text" id="dashAttnModalQ" value="${esc(DASH_ATTN_MODAL_F.q)}" placeholder="Filter by title, reason, or type…" oninput="DASH_ATTN_MODAL_F.q=this.value;rDashAttnModal()"></div>
      <select aria-label="Filter by category" style="padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);font:inherit;font-size:12.5px" onchange="DASH_ATTN_MODAL_F.cat=this.value;rDashAttnModal()">${catOpts}</select>
    </div>
    ${filtered.length ? `<div class="tw"><table>
      <tr><th>No.</th><th>Item</th><th>Category</th><th>Details</th><th>Action</th></tr>
      ${filtered.map((it, idx) => `<tr style="cursor:pointer" onclick="${it.onclick}">
        <td class="mono dim">${idx + 1}</td>
        <td class="wrap"><b>${esc(it.title)}</b> <span class="pill p-dim" style="margin-left:4px">${esc(it.kind)}</span></td>
        <td>${esc(it.category)}</td>
        <td class="dim">${it.reason}</td>
        <td class="actc"><button class="ib" type="button" title="${esc(it.actLabel)}" aria-label="${esc(it.actLabel)}" onclick="event.stopPropagation();${it.onclick}">→</button></td>
      </tr>`).join('')}
    </table></div>` : `<div class="empty">No items match this filter.</div>`}
  `;
  const inp = $('#dashAttnModalQ');
  if (inp && document.activeElement?.id === 'dashAttnModalQ') inp.focus();
}
function dashAttnCardHtml(scopedCats, fwUntaggedList = [], scopedRecs = []) {
  DASH_ATTN_ITEMS = buildDashAttnItems(scopedCats, fwUntaggedList, scopedRecs);
  const topPrio = DASH_ATTN_ITEMS.slice(0, 6);
  return `<div class="db-card">
    <div class="db-chead">
      <div class="db-ctitle">
        <span class="db-ico" style="background:var(--bad-soft);color:var(--bad)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>
        <h2>Need attention</h2>
      </div>
      <div style="display:flex;align-items:center;gap:10px;font-size:12px">
        ${DASH_ATTN_ITEMS.length ? `<button type="button" class="clink" style="background:none;border:0;font:inherit;cursor:pointer;font-weight:600;color:var(--bad)" onclick="openDashAttnPage('all')">View all (${DASH_ATTN_ITEMS.length}) →</button>` : ''}
      </div>
    </div>
    ${topPrio.length ? `<div class="db-prio-list">
      ${topPrio.map(p => `<div class="db-prio-row" role="button" tabindex="0" onclick="${p.onclick}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${p.onclick}}">
        <div class="db-prio-main">
          <div class="db-prio-title"><span>${esc(p.title)}</span><span class="pill p-dim" style="flex:0 0 auto">${p.kind}</span></div>
          <div class="db-prio-sub"><b style="color:var(--ink2);margin-right:6px">${esc(p.category)}</b>${p.reason ? `· ${p.reason}` : ''}</div>
        </div>
        <span class="db-prio-act" style="color:var(--bad)" title="${esc(p.actLabel)}" aria-label="${esc(p.actLabel)}">→</span>
      </div>`).join('')}
    </div>` : `<div class="empty" style="padding:28px 12px">No items need attention for these filters.</div>`}
  </div>`;
}
function getDashFilteredData() {
  const ver = verOn(FWDATE);
  const allFwRows = ver ? FW.filter(x => x.hist.some(h => h.v === ver.v)) : [];
  const atFw = x => x.hist.find(h => h.v === (ROWVER[x._id] || ver.v)) || x.hist.find(h => h.v === ver.v);
  const plSet = DASH_F.pl.length ? new Set(DASH_F.pl.map(Number)) : null;
  const plFilter = plSet && plSet.size === 1 ? [...plSet][0] : 0;
  const ql = (DASH_F.q || '').trim().toLowerCase();

  const orgMatch = (dept, staffId) => {
    const o = dashOrgFor(dept, staffId);
    if (DASH_F.cluster.length && !DASH_F.cluster.includes(o.cluster)) return false;
    if (DASH_F.group.length && !DASH_F.group.includes(o.group)) return false;
    if (DASH_F.subGroup.length && !DASH_F.subGroup.includes(o.subGroup)) return false;
    if (DASH_F.division.length && !DASH_F.division.includes(o.division)) return false;
    if (DASH_F.grade.length && !DASH_F.grade.includes(o.grade)) return false;
    return true;
  };
  const dateMatchRec = r => (!DASH_F.startDate || String(r.date || '') >= DASH_F.startDate) && (!DASH_F.endDate || String(r.date || '') <= DASH_F.endDate);
  const dateMatchAss = a => (!DASH_F.startDate || String(a.y || '') >= DASH_F.startDate.slice(0, 4)) && (!DASH_F.endDate || String(a.y || '') <= DASH_F.endDate.slice(0, 4));
  const hasOrgOrDate = !!(DASH_F.startDate || DASH_F.endDate || DASH_F.cluster.length || DASH_F.group.length || DASH_F.subGroup.length || DASH_F.division.length || DASH_F.grade.length);

  let fwMeta = allFwRows.map(x => {
    const h = atFw(x), compTitle = h.c || x.c, allCs = fwCourses(x, h);
    let cs = plSet ? allCs.filter(c => catPlsFor(c, compTitle).some(n => plSet.has(n))) : allCs;
    if (DASH_F.prog.length) cs = cs.filter(c => DASH_F.prog.includes(c.t));
    if (DASH_F.progType.length) cs = cs.filter(c => DASH_F.progType.includes(catAt(c).type));
    return { x, h, compTitle, fw: h.fw || x.fw, lib: h.lib || x.lib, cs };
  });
  if (DASH_F.fw.length) fwMeta = fwMeta.filter(m => DASH_F.fw.includes(m.fw));
  if (DASH_F.comp.length) fwMeta = fwMeta.filter(m => DASH_F.comp.includes(m.compTitle));
  if (plSet) fwMeta = fwMeta.filter(m => m.h.pl && [...plSet].some(n => m.h.pl[n - 1]));
  if (DASH_F.prog.length || DASH_F.progType.length) fwMeta = fwMeta.filter(m => m.cs.length > 0);
  if (hasOrgOrDate) {
    const scopedComps = new Set();
    REC.forEach(r => { if (r.c && dateMatchRec(r) && orgMatch(r.dept, r.id)) scopedComps.add(norm(r.c)); });
    ASSESS.forEach(a => { if (a.c && dateMatchAss(a) && orgMatch(a.dept, a.id)) scopedComps.add(norm(a.c)); });
    fwMeta = fwMeta.filter(m => scopedComps.has(norm(m.compTitle)));
  }
  if (ql) {
    fwMeta = fwMeta.filter(m =>
      (m.compTitle + ' ' + m.fw + ' ' + m.lib).toLowerCase().includes(ql) ||
      m.cs.some(c => (c.t + ' ' + c.p + ' ' + catAt(c).type).toLowerCase().includes(ql))
    );
  }
  const hasCompScope = !!(hasOrgOrDate || DASH_F.fw.length || DASH_F.comp.length || plSet || ql);
  const compScope = hasCompScope ? new Set(fwMeta.map(m => norm(m.compTitle))) : null;

  let scopedCats = visCat();
  if (DASH_F.prog.length) scopedCats = scopedCats.filter(c => DASH_F.prog.includes(c.t));
  if (DASH_F.progType.length) scopedCats = scopedCats.filter(c => DASH_F.progType.includes(catAt(c).type));
  if (compScope) scopedCats = scopedCats.filter(c => (catAt(c).tags || c.tags || []).some(t => compScope.has(norm(t[0])) && (!plSet || plSet.has(Number(t[1])))));
  else if (plSet) scopedCats = scopedCats.filter(c => (catAt(c).tags || c.tags || []).some(t => plSet.has(Number(t[1]))));
  if (ql) scopedCats = scopedCats.filter(c => (c.t + ' ' + c.p + ' ' + catAt(c).type + ' ' + (c.desc || '')).toLowerCase().includes(ql) || (catAt(c).tags || c.tags || []).some(t => String(t[0]).toLowerCase().includes(ql)));

  const scopedProgSet = (DASH_F.prog.length || DASH_F.progType.length) ? new Set(scopedCats.map(c => norm(c.t))) : null;
  const scopedRecs = visRec().filter(r =>
    dateMatchRec(r) && orgMatch(r.dept, r.id) &&
    (!plSet || plSet.has(Number(r.pl))) &&
    (!compScope || (r.c && compScope.has(norm(r.c)))) &&
    (!scopedProgSet || scopedProgSet.has(norm(r.course))) &&
    (!ql || (r.id + ' ' + r.course + ' ' + r.c + ' ' + r.dept).toLowerCase().includes(ql))
  );
  const scopedAss = ASSESS.filter(a =>
    dateMatchAss(a) && orgMatch(a.dept, a.id) &&
    (!plSet || plSet.has(Number(a.req))) &&
    (!compScope || (a.c && compScope.has(norm(a.c)))) &&
    (!ql || (a.id + ' ' + a.c + ' ' + a.dept).toLowerCase().includes(ql))
  );
  const scopedStaff = (!ql && typeof STAFF_POOL !== 'undefined') ? STAFF_POOL.filter(s => orgMatch(s.dept, s.id)) : [];
  return { allFwRows, atFw, plFilter, plSet, fwMeta, scopedCats, scopedRecs, scopedAss, scopedStaff };
}
function rDash() {
  const root = $('#dashRoot');
  if (!root) return;
  const activeId = document.activeElement?.id;
  const selStart = (activeId === 'dashSearchInp' || activeId === 'dashAttnPageQ') ? document.activeElement.selectionStart : null;
  const { allFwRows, atFw, plFilter, plSet, fwMeta, scopedCats, scopedRecs, scopedAss, scopedStaff } = getDashFilteredData();
  if (DASH_ATTN_PAGE) {
    const fwWithoutProg = fwMeta.filter(m => m.cs.length === 0);
    DASH_ATTN_ITEMS = buildDashAttnItems(scopedCats, fwWithoutProg, scopedRecs);
    const filtered = DASH_ATTN_ITEMS.filter(it =>
      (DASH_ATTN_MODAL_F.cat === 'all' || it.category === DASH_ATTN_MODAL_F.cat)
    ).map((it, idx) => ({ ...it, _idx: idx + 1 }));
    if ($('#title')) $('#title').textContent = 'Need attention';
    const catBtn = (val, lbl, cnt) => `<button type="button" class="btn sm ${DASH_ATTN_MODAL_F.cat === val ? 'pri' : 'out'}" onclick="DASH_ATTN_MODAL_F.cat='${escArg(val)}';libState('dashattn').page=1;rDash()">${esc(lbl)} (${cnt})</button>`;
    root.innerHTML = `
      <div class="fc-crumb" style="margin-bottom:10px"><button type="button" onclick="DASH_ATTN_PAGE=false;rDash()">Dashboard</button><span>›</span><b>Need attention</b></div>
      <div class="fc-panel" style="margin-bottom:14px">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${catBtn('all', 'All', DASH_ATTN_ITEMS.length)}
          ${DASH_ATTN_CATS.map(c => catBtn(c, c, DASH_ATTN_ITEMS.filter(i => i.category === c).length)).join('')}
        </div>
      </div>
      <div class="card lib"><div class="tw"><table id="tDashAttn"></table></div></div>
      <div class="pager" id="pg-dashattn"></div>
    `;
    libTable('dashattn', '#tDashAttn', [
      { key: 'idx', label: 'No.', type: '', get: it => it._idx },
      { key: 'title', label: 'Item', type: 'search', get: it => it.title },
      { key: 'kind', label: 'Type', type: 'filter', get: it => it.kind },
      { key: 'category', label: 'Category', type: 'filter', get: it => it.category },
      { key: 'reason', label: 'Details', type: 'search', get: it => String(it.reason || '').replace(/<[^>]*>/g, '') }
    ], filtered, it => `<tr class="flag-row" style="cursor:pointer" onclick="${it.onclick}">
      <td class="mono dim">${it._idx}</td>
      <td class="wrap"><b>${esc(it.title)}</b></td>
      <td class="dim">${esc(it.kind)}</td>
      <td>${esc(it.category)}</td>
      <td class="dim">${it.reason}</td>
      <td class="actc"><button class="ib" type="button" title="${esc(it.actLabel)}" aria-label="${esc(it.actLabel)}" onclick="event.stopPropagation();${it.onclick}">→</button></td>
    </tr>`, { empty: 'No items match this filter.' });
    return;
  }
  if (DASH_REC_STAFF_ID) {
    DASH_REC_CACHE = buildDashRecProgsData(scopedAss, scopedRecs, fwMeta);
    const sid = DASH_REC_STAFF_ID;
    let st = DASH_REC_CACHE.staffMap.get(sid);
    if (!st) {
      const recMatch = REC.find(r => r.id === sid);
      const assMatch = ASSESS.find(a => a.id === sid);
      const poolMatch = typeof STAFF_POOL !== 'undefined' ? STAFF_POOL.find(s => s.id === sid) : null;
      const dept = (recMatch?.dept || assMatch?.dept || poolMatch?.dept || 'General');
      st = { id: sid, org: dashOrgFor(dept, sid), gaps: [] };
    }
    if ($('#title')) $('#title').textContent = `Staff ${st.id}`;
    const compItem = DASH_REC_COMP_KEY ? DASH_REC_CACHE.comps.find(x => x.key === DASH_REC_COMP_KEY) : null;
    const flatRows = st.gaps.flatMap(g => g.progs.length
      ? g.progs.map(p => ({ comp: g.comp, reqPl: g.reqPl, prog: p.c.t, type: catAt(p.c).type, attended: p.attended, whenAttended: p.whenAttended }))
      : [{ comp: g.comp, reqPl: g.reqPl, prog: 'No programme tagged', type: '—', attended: false, whenAttended: '' }]
    );
    const staffRecs = REC.filter(r => r.id === st.id);
    const backCrumb = (NAV_TRAIL.length && NAV_TRAIL[0])
      ? `<button type="button" onclick="DASH_REC_STAFF_ID=null;NAV_TRAIL[0].fn()">${esc(NAV_TRAIL[0].label)}</button>`
      : `<button type="button" onclick="DASH_REC_COMP_KEY=null;DASH_REC_STAFF_ID=null;rDash()">Dashboard</button>`;
    root.innerHTML = `
      <div class="fc-crumb" style="margin-bottom:10px">
        ${backCrumb}<span>›</span>
        ${compItem ? `<button type="button" onclick="DASH_REC_STAFF_ID=null;rDash()">${esc(compItem.comp)}</button><span>›</span>` : ''}
        <b>Staff ${esc(st.id)}</b>
      </div>
      <div class="fc-panel" style="margin-bottom:14px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div><b style="font-size:15px">Staff ${esc(st.id)} — Competency Gaps &amp; Recommended Programmes</b><div class="dim" style="font-size:12.5px;margin-top:2px">${esc(st.org.division)} · ${esc(st.org.subGroup)} · ${esc(st.org.grade)} · ${st.gaps.length} competency gap${st.gaps.length === 1 ? '' : 's'} · ${staffRecs.length} learning record${staffRecs.length === 1 ? '' : 's'}</div></div>
        </div>
      </div>
      ${flatRows.length ? `<div class="card lib" style="margin-bottom:14px"><div class="tw"><table>
        <tr><th>Competency with Gap</th><th>Required PL</th><th>Recommended Programme</th><th>Type</th><th>Attendance Status</th><th>When Attended</th></tr>
        ${flatRows.map(r => `<tr>
          <td class="wrap"><b>${esc(r.comp)}</b></td>
          <td>${plTag(r.reqPl)}</td>
          <td class="wrap">${esc(r.prog)}</td>
          <td class="dim">${esc(r.type)}</td>
          <td>${r.type === '—' ? '<span class="dim">—</span>' : (r.attended ? '<span class="pill p-good">Attended</span>' : '<span class="pill p-bad">Not Attended</span>')}</td>
          <td class="mono dim">${r.whenAttended ? esc(fmtDashDate(r.whenAttended)) : '—'}</td>
        </tr>`).join('')}
      </table></div></div>` : `<div class="fc-panel" style="margin-bottom:14px"><div class="dim" style="font-size:13px">No competency gaps recorded for Staff ${esc(st.id)}.</div></div>`}
      ${staffRecs.length ? `<div class="card lib"><div class="tw"><table>
        <tr><th>Attended Programme</th><th>Competency</th><th>PL</th><th>Date</th><th>Hours</th><th>Status</th></tr>
        ${staffRecs.slice(0, 50).map(r => `<tr>
          <td class="wrap"><b>${esc(r.course)}</b></td>
          <td class="wrap dim">${esc(r.c || '—')}</td>
          <td>${r.pl ? plTag(r.pl) : '<span class="dim">—</span>'}</td>
          <td class="mono dim">${esc(fmtDashDate(r.date))}</td>
          <td class="mono">${r.h || 0}h</td>
          <td>${pill(r.st)}</td>
        </tr>`).join('')}
      </table></div></div>` : ''}
    `;
    return;
  }
  if (DASH_REC_COMP_KEY) {
    DASH_REC_CACHE = buildDashRecProgsData(scopedAss, scopedRecs, fwMeta);
    const it = DASH_REC_CACHE.comps.find(x => x.key === DASH_REC_COMP_KEY);
    if (it) {
      if ($('#title')) $('#title').textContent = it.comp;
      root.innerHTML = `
        <div class="fc-crumb" style="margin-bottom:10px"><button type="button" onclick="DASH_REC_COMP_KEY=null;DASH_REC_STAFF_ID=null;rDash()">Dashboard</button><span>›</span><b>${esc(it.comp)}</b></div>
        <div class="fc-panel" style="margin-bottom:14px">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <b style="font-size:15px">${esc(it.comp)}</b>
            ${plTag(it.reqPl)}
            <span class="dim" style="font-size:12.5px">· ${it.staffRows.length} staff with competency gaps · ${it.progs.length} recommended programme${it.progs.length === 1 ? '' : 's'}</span>
          </div>
          <div class="dim" style="font-size:11.5px;font-weight:600;text-transform:uppercase;margin-bottom:6px">Recommended Training Programmes</div>
          ${it.progs.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${it.progs.map(c => `<span class="pill p-acc">${esc(c.t)} · ${esc(catAt(c).type)} (${esc(c.p)})</span>`).join('')}</div>` : `<div class="dim" style="font-size:12.5px">No training programmes currently tagged to this competency.</div>`}
        </div>
        <div class="card lib"><div class="tw"><table>
          <tr><th>Staff ID</th><th>Division</th><th>Sub-group</th><th>LTE Grade</th><th>Recommended Programme(s)</th><th>Attendance</th><th>When Attended</th><th></th></tr>
          ${it.staffRows.map(s => {
        const anyAtt = s.progs.some(p => p.attended);
        const dates = s.progs.filter(p => p.attended).map(p => `${p.c.t}: ${fmtDashDate(p.whenAttended)}`);
        const progNames = s.progs.length ? s.progs.map(p => esc(p.c.t)).join(', ') : '<span class="dim">—</span>';
        return `<tr style="cursor:pointer" onclick="openDashRecStaffPage('${escArg(s.id)}')">
              <td class="mono"><b>${esc(s.id)}</b></td>
              <td>${esc(s.org.division)}</td>
              <td class="dim">${esc(s.org.subGroup)}</td>
              <td class="mono">${esc(s.org.grade)}</td>
              <td class="wrap">${progNames}</td>
              <td>${s.progs.length ? (anyAtt ? '<span class="pill p-good">Attended</span>' : '<span class="pill p-bad">Not Attended</span>') : '<span class="dim">—</span>'}</td>
              <td class="mono dim">${dates.length ? esc(dates.join('; ')) : '—'}</td>
              <td class="clink">→</td>
            </tr>`;
      }).join('')}
        </table></div></div>
      `;
      return;
    }
    DASH_REC_COMP_KEY = null;
  }
  if (DASH_REC_ALL_COMPS) {
    DASH_REC_CACHE = buildDashRecProgsData(scopedAss, scopedRecs, fwMeta);
    const list = DASH_REC_CACHE.comps.map((it, idx) => ({ ...it, _idx: idx + 1 }));
    if ($('#title')) $('#title').textContent = 'Competencies with Most Staff Gaps';
    root.innerHTML = `
      <div class="card lib"><div class="tw"><table id="tDashRecComps"></table></div></div>
      <div class="pager" id="pg-dashreccomps"></div>
    `;
    libTable('dashreccomps', '#tDashRecComps', [
      { key: 'idx', label: 'No.', type: '', get: it => it._idx },
      { key: 'comp', label: 'Competency', type: 'search', get: it => it.comp },
      { key: 'reqPl', label: 'Req PL', type: 'filter', get: it => 'PL' + it.reqPl },
      { key: 'gaps', label: 'Gaps', type: 'sort', get: it => it.staffRows.length },
      { key: 'progs', label: 'Programmes', type: 'sort', get: it => it.progs.length }
    ], list, it => `<tr class="clk" onclick="dashGoRecFromComp('${escArg(it.key)}')">
      <td class="mono dim">${it._idx}</td>
      <td class="wrap"><b>${esc(it.comp)}</b></td>
      <td style="white-space:nowrap">${plTag(it.reqPl)}</td>
      <td class="mono"><b style="color:var(--bad)">${it.staffRows.length}</b></td>
      <td class="mono">${it.progs.length ? it.progs.length : '<span class="dim">0</span>'}</td>
      <td class="actc"><button class="ib" type="button" onclick="event.stopPropagation();dashGoRecFromComp('${escArg(it.key)}')">→</button></td>
    </tr>`, { empty: 'No competency gaps match these filters.' });
    return;
  }
  if (DASH_REC_ALL_PROGS) {
    DASH_REC_CACHE = buildDashRecProgsData(scopedAss, scopedRecs, fwMeta);
    const list = DASH_REC_CACHE.progs.map((it, idx) => ({ ...it, _idx: idx + 1 }));
    if ($('#title')) $('#title').textContent = 'Training Programmes Requiring Attendance';
    root.innerHTML = `
      <div class="fc-crumb" style="margin-bottom:10px"><button type="button" onclick="DASH_REC_ALL_PROGS=false;rDash()">Dashboard</button><span>›</span><b>Training Programmes Requiring Attendance</b></div>
      <div class="card lib"><div class="tw"><table id="tDashRecProgs"></table></div></div>
      <div class="pager" id="pg-dashrecprogs"></div>
    `;
    libTable('dashrecprogs', '#tDashRecProgs', [
      { key: 'idx', label: 'No.', type: '', get: it => it._idx },
      { key: 'prog', label: 'Programme Title', type: 'search', get: it => it.c.t },
      { key: 'comp', label: 'Competency', type: 'search', get: it => it.comp },
      { key: 'reqPl', label: 'Req PL', type: 'filter', get: it => 'PL' + it.reqPl },
      { key: 'notAtt', label: 'Not Attended', type: 'sort', get: it => it.notAttendedCnt }
    ], list, it => `<tr class="clk" onclick="dashGoRecFromProg('${escArg(it.key)}')">
      <td class="mono dim">${it._idx}</td>
      <td class="wrap"><b>${esc(it.c.t)}</b></td>
      <td class="wrap dim">${esc(it.comp)}</td>
      <td style="white-space:nowrap">${plTag(it.reqPl)}</td>
      <td class="mono"><b style="color:${it.notAttendedCnt ? 'var(--bad)' : 'var(--ink3)'}">${it.notAttendedCnt}</b></td>
      <td class="actc"><button class="ib" type="button" onclick="event.stopPropagation();dashGoRecFromProg('${escArg(it.key)}')">→</button></td>
    </tr>`, { empty: 'No recommended training programmes match these filters.' });
    return;
  }
  if ($('#title') && CUR_PAGE === 'dash') $('#title').textContent = TITLES.dash;
  const levels = plSet ? [...plSet].sort((a, b) => a - b) : [1, 2, 3, 4, 5];

  const allDepts = [...new Set([...REC.map(r => r.dept), ...ASSESS.map(a => a.dept)].filter(Boolean))];
  const allOrgs = allDepts.map(d => dashOrgFor(d, '10170001'));
  const clusters = [...new Set(allOrgs.map(o => o.cluster))].sort();
  const groups = [...new Set(allOrgs.filter(o => !DASH_F.cluster.length || DASH_F.cluster.includes(o.cluster)).map(o => o.group))].sort();
  const subGroups = [...new Set(allOrgs.filter(o => (!DASH_F.cluster.length || DASH_F.cluster.includes(o.cluster)) && (!DASH_F.group.length || DASH_F.group.includes(o.group))).map(o => o.subGroup))].sort();
  const divisions = [...new Set(allOrgs.filter(o => (!DASH_F.cluster.length || DASH_F.cluster.includes(o.cluster)) && (!DASH_F.group.length || DASH_F.group.includes(o.group)) && (!DASH_F.subGroup.length || DASH_F.subGroup.includes(o.subGroup))).map(o => o.division))].sort();

  const fws = [...new Set(allFwRows.map(x => atFw(x).fw || x.fw).filter(Boolean))].sort();
  const comps = [...new Set(allFwRows.filter(x => !DASH_F.fw.length || DASH_F.fw.includes(atFw(x).fw || x.fw)).map(x => atFw(x).c || x.c).filter(Boolean))].sort();
  const progs = [...new Set(visCat().map(c => c.t).filter(Boolean))].sort();
  const progTypes = [...new Set(visCat().map(c => catAt(c).type).filter(Boolean))].sort();

  const fwWithProg = fwMeta.filter(m => m.cs.length > 0);
  const fwWithoutProg = fwMeta.filter(m => m.cs.length === 0);
  const fwWithProgPct = fwMeta.length ? ((fwWithProg.length / fwMeta.length) * 100).toFixed(1) : '0.0';
  const fwWithoutProgPct = fwMeta.length ? ((fwWithoutProg.length / fwMeta.length) * 100).toFixed(1) : '0.0';
  const fwByLvl = levels.map(n => {
    const atPl = fwMeta.filter(m => m.h.pl && m.h.pl[n - 1]);
    const tot = atPl.filter(m => m.cs.some(c => catPlsFor(c, m.compTitle).includes(n))).length;
    const sec = atPl.length - tot;
    return { n, tot, sec, pct: atPl.length ? ((tot / atPl.length) * 100).toFixed(1) : '0.0' };
  });

  const catFlaggedList = scopedCats.filter(c => isCourseFlagged(c, catAt(c)));
  const lowConfN = catFlaggedList.filter(c => catAt(c).conf < thr()).length;
  const otherFlagN = catFlaggedList.length - lowConfN;
  const catRate = scopedCats.length ? ((catFlaggedList.length / scopedCats.length) * 100).toFixed(1) : '0.0';
  const catByLvl = levels.map(n => {
    const atPl = scopedCats.filter(c => (catAt(c).tags || c.tags || []).some(t => Number(t[1]) === n));
    const sec = atPl.filter(c => isCourseFlagged(c, catAt(c), [n])).length;
    return { n, tot: atPl.length, sec, pct: scopedCats.length ? ((atPl.length / scopedCats.length) * 100).toFixed(1) : '0.0' };
  });

  const fwCard = dashGroupedCardHtml({
    title: 'Competencies &amp; Programme Titles', ico: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>',
    icoBg: 'var(--accent-soft)', icoCol: 'var(--accent)', manageFn: `dashOpenFwTagged(null)`,
    total: fwMeta.length, totalLabel: 'Total Competencies', fullSpan: false,
    midTile: null,
    endTile: { cls: 'db-tile attn clk', label: 'Without programmes tagged', valText: dashFmtN(fwWithoutProg.length), color: 'var(--bad)', sub: `${fwWithoutProgPct}% untagged`, title: 'View competencies without training programmes tagged', onclick: `dashOpenFwTagged(false)` },
    extraTile: { cls: 'db-tile clk', label: 'Programme Titles', val: scopedCats.length, color: 'var(--accent)', sub: `${catFlaggedList.length} need attention`, title: 'View all programme titles in Training Catalogues', onclick: `CAT_ATTN_ONLY=false;dashGo('catalog')` },
    totalLbl: 'With programmes tagged', secondLbl: 'Without programmes tagged', priBarCol: '#16A34A', secBarCol: '#DC2626', subSuffix: 'untagged', secColor: 'var(--bad)',
    byLvl: fwByLvl, plFilter, onBarClick: n => `FW_TBL_F.pl=['${n}'];FW_TBL_F.st=[];FW_TBL_F.cnt=[];FW_CARDS_DETAIL=null;go('fwcards')`
  });
  const recCard = dashRecCardHtml(scopedRecs, scopedAss, scopedStaff);
  const attnCard = dashAttnCardHtml(scopedCats, fwWithoutProg, scopedRecs);
  const recProgsCard = dashRecProgsCardHtml(scopedAss, scopedRecs, fwMeta);

  const advCnt = ['fw', 'comp', 'pl', 'prog', 'progType'].filter(k => DASH_F[k].length > 0).length;
  root.innerHTML = `
    <div class="db-fbar">
      <div class="db-ftop">
        <div class="db-search">
          ${SVG.search}
          <input type="text" id="dashSearchInp" value="${esc(DASH_F.q || '')}" placeholder="Search competencies, programme titles, or staff…" oninput="DASH_F.q=this.value;rDash()">
        </div>
        <div class="db-adv-wrap">
          <button type="button" id="dashAdvBtn" class="btn sm ${DASH_ADV_OPEN || advCnt ? 'pri' : 'out'}" onclick="event.stopPropagation();DASH_ADV_OPEN=!DASH_ADV_OPEN;rDash()">
            ${SVG.filter}
            <span>Advanced Filter${advCnt ? ` (${advCnt})` : ''}</span>
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          ${DASH_ADV_OPEN ? `<div class="db-adv-pop" onclick="event.stopPropagation()">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <b style="font-size:13.5px;color:var(--ink)">Advanced Filter</b>
              <button type="button" class="btn sm out" onclick="clearDashAdvFilters()">Clear</button>
            </div>
            <div class="db-adv-grid">
              <div class="db-adv-fld"><span>Competency Framework</span>${dashSelHtml('fw', fws, DASH_F.fw, v => v, false, true)}</div>
              <div class="db-adv-fld"><span>Competency</span>${dashSelHtml('comp', comps, DASH_F.comp, v => v, true, true)}</div>
              <div class="db-adv-fld"><span>Proficiency Level</span>${dashSelHtml('pl', [1, 2, 3, 4, 5], DASH_F.pl, n => 'PL' + n, false, true)}</div>
              <div class="db-adv-fld"><span>Programme Title</span>${dashSelHtml('prog', progs, DASH_F.prog, v => v, true, true)}</div>
              <div class="db-adv-fld" style="grid-column:1 / -1"><span>Types of programme</span>${dashSelHtml('progType', progTypes, DASH_F.progType, v => v, false, true)}</div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:6px;border-top:1px solid var(--line2)">
              <button type="button" class="btn sm pri" onclick="DASH_ADV_OPEN=false;DASH_SEL_OPEN=null;rDash()">Done</button>
            </div>
          </div>` : ''}
        </div>
        <button type="button" class="btn sm out" onclick="resetDashFilters()">Reset</button>
      </div>
      <div class="db-flist">
        <div class="db-fitem db-fitem-date"><span>Date range</span>${dashDateRangeHtml()}</div>
        <div class="db-fitem"><span>Cluster</span>${dashSelHtml('cluster', clusters, DASH_F.cluster, v => v, false, true)}</div>
        <div class="db-fitem"><span>Group</span>${dashSelHtml('group', groups, DASH_F.group, v => v, false, true)}</div>
        <div class="db-fitem"><span>Sub-group</span>${dashSelHtml('subGroup', subGroups, DASH_F.subGroup, v => v, false, true)}</div>
        <div class="db-fitem"><span>Division</span>${dashSelHtml('division', divisions, DASH_F.division, v => v, false, true)}</div>
        <div class="db-fitem" title="LTA to confirm if this filter can be used"><span>LTE Grade</span>${dashSelHtml('grade', DASH_GRADES, DASH_F.grade, v => v, true, true)}</div>
      </div>
    </div>
    <div class="db-grid">${fwCard}${attnCard}${recCard}${recProgsCard}</div>
  `;
  if (activeId === 'dashSearchInp') {
    const inp = $('#dashSearchInp');
    if (inp) { inp.focus(); if (selStart != null) inp.setSelectionRange(selStart, selStart); }
  }
  if (DASH_SEL_OPEN) positionDashSelPop();
}

/* ---------- RECOMMENDED TRAINING PROGRAMMES ---------- */
let DASH_REC_COMP_EXP = false;
let DASH_REC_PROG_EXP = false;
let DASH_REC_CACHE = { comps: [], progs: [], staffMap: new Map() };
let DASH_REC_LAST_BACK = null;
let DASH_REC_COMP_KEY = null;
let DASH_REC_STAFF_ID = null;
let DASH_REC_ALL_COMPS = false;
let DASH_REC_ALL_PROGS = false;
let DASH_REC_TAB = 'comp';

function buildDashRecProgsData(scopedAss, scopedRecs, fwMeta) {
  const fwByComp = new Map(fwMeta.map(m => [norm(m.compTitle), m]));
  const doneByStaffProg = new Map();
  scopedRecs.forEach(r => {
    if (r.st !== 'Completed') return;
    const k = `${r.id}|${norm(r.course || '')}`;
    const prev = doneByStaffProg.get(k);
    if (!prev || String(r.date || '') > prev) doneByStaffProg.set(k, String(r.date || ''));
  });

  const compMap = new Map();
  const progMap = new Map();
  const staffMap = new Map();

  scopedAss.forEach(a => {
    if (a.rating !== 'Below' && !(Number(a.gap) < 0)) return;
    const reqPl = Number(a.req) || 1;
    const m = fwByComp.get(norm(a.c));
    const compName = m ? m.compTitle : a.c;
    const allCs = m ? m.cs : fwCourses({ c: compName, pl: [1, 1, 1, 1, 1] });
    let recProgs = allCs.filter(c => catPlsFor(c, compName).includes(reqPl));
    if (!recProgs.length) recProgs = allCs;

    const org = dashOrgFor(a.dept, a.id);
    const progStatuses = recProgs.map(c => {
      const when = doneByStaffProg.get(`${a.id}|${norm(c.t)}`) || '';
      return { c, attended: !!when, whenAttended: when };
    });

    const ck = `${norm(compName)}|${reqPl}`;
    if (!compMap.has(ck)) {
      compMap.set(ck, {
        key: ck, comp: compName, fwId: m?.x?._id || null, reqPl,
        progs: recProgs, staffMap: new Map()
      });
    }
    const cEntry = compMap.get(ck);
    if (!cEntry.staffMap.has(a.id)) {
      cEntry.staffMap.set(a.id, { id: a.id, dept: a.dept, org, reqPl, gap: a.gap, progs: progStatuses });
    }

    progStatuses.forEach(ps => {
      const pk = `${ps.c._id}|${norm(compName)}|${reqPl}`;
      if (!progMap.has(pk)) {
        progMap.set(pk, {
          key: pk, c: ps.c, comp: compName, reqPl,
          staffMap: new Map()
        });
      }
      const pEntry = progMap.get(pk);
      if (!pEntry.staffMap.has(a.id)) {
        pEntry.staffMap.set(a.id, { id: a.id, dept: a.dept, org, reqPl, gap: a.gap, attended: ps.attended, whenAttended: ps.whenAttended });
      }
    });

    if (!staffMap.has(a.id)) {
      staffMap.set(a.id, { id: a.id, dept: a.dept, org, gaps: [] });
    }
    const sEntry = staffMap.get(a.id);
    if (!sEntry.gaps.some(g => norm(g.comp) === norm(compName) && g.reqPl === reqPl)) {
      sEntry.gaps.push({ comp: compName, fwId: m?.x?._id || null, reqPl, gap: a.gap, progs: progStatuses });
    }
  });

  const comps = [...compMap.values()].map(e => ({
    ...e,
    staffRows: [...e.staffMap.values()]
  })).sort((a, b) => b.staffRows.length - a.staffRows.length || a.comp.localeCompare(b.comp));

  const progs = [...progMap.values()].map(e => {
    const staffRows = [...e.staffMap.values()];
    const attendedCnt = staffRows.filter(s => s.attended).length;
    const notAttendedCnt = staffRows.length - attendedCnt;
    return { ...e, staffRows, recCnt: staffRows.length, attendedCnt, notAttendedCnt };
  }).sort((a, b) => b.notAttendedCnt - a.notAttendedCnt || b.recCnt - a.recCnt || a.c.t.localeCompare(b.c.t));

  return { comps, progs, staffMap };
}

function dashRecProgsCardHtml(scopedAss, scopedRecs, fwMeta) {
  DASH_REC_CACHE = buildDashRecProgsData(scopedAss, scopedRecs, fwMeta);
  const { comps, progs } = DASH_REC_CACHE;
  const shownComps = DASH_REC_COMP_EXP ? comps : comps.slice(0, 10);
  const shownProgs = DASH_REC_PROG_EXP ? progs : progs.slice(0, 10);

  return `<div class="db-card" style="grid-column:1 / -1">
    <div class="db-chead">
      <div class="db-ctitle">
        <span class="db-ico" style="background:var(--accent-soft);color:var(--accent)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></span>
        <div>
          <h2>Recommended Training Programmes</h2>
          <div class="dim" style="font-size:12px">Based on staff competency gaps and training attendance records</div>
        </div>
      </div>
      <div style="display:inline-flex;border:1px solid var(--line);border-radius:7px;overflow:hidden;background:var(--panel)" role="tablist" aria-label="Recommended view">
        <button type="button" class="btn sm ${DASH_REC_TAB === 'comp' ? 'pri' : ''}" style="border:0;border-radius:0" onclick="DASH_REC_TAB='comp';rDash()">Competency</button>
        <button type="button" class="btn sm ${DASH_REC_TAB === 'prog' ? 'pri' : ''}" style="border:0;border-radius:0" onclick="DASH_REC_TAB='prog';rDash()">Training Programmes</button>
      </div>
    </div>
    ${DASH_REC_TAB === 'comp' ? `<div class="db-rec-sub">
        <div class="db-rec-head">
          <div>
            <b style="font-size:13.5px">Top ${Math.min(10, comps.length)} Competencies with Most Staff Gaps</b>
          </div>
          ${comps.length ? `<button type="button" class="clink" style="background:none;border:0;font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap" onclick="DASH_REC_ALL_COMPS=true;libState('dashreccomps').page=1;rDash();resetPageScroll()">View all (${comps.length}) →</button>` : ''}
        </div>
        <div class="db-rec-tblwrap">
          ${shownComps.length ? `<table>
            <thead><tr><th>No.</th><th>Competency</th><th>Req PL</th><th>Gaps</th><th>Programmes</th><th></th></tr></thead>
            <tbody>
              ${shownComps.map((it, idx) => `<tr class="clk" onclick="dashGoRecFromComp('${escArg(it.key)}')">
                <td class="mono dim">${idx + 1}</td>
                <td class="wrap"><b>${esc(it.comp)}</b></td>
                <td style="white-space:nowrap">${plTag(it.reqPl)}</td>
                <td class="mono"><b style="color:var(--bad)">${it.staffRows.length}</b></td>
                <td class="mono">${it.progs.length ? it.progs.length : '<span class="dim">0</span>'}</td>
                <td class="clink" style="text-align:right">→</td>
              </tr>`).join('')}
            </tbody>
          </table>` : `<div class="empty" style="padding:20px">No competency gaps match the current filters.</div>`}
        </div>
      </div>` : `<div class="db-rec-sub">
        <div class="db-rec-head">
          <div>
            <b style="font-size:13.5px">Top ${Math.min(10, progs.length)} Training Programmes Requiring Attendance</b>
          </div>
          ${progs.length ? `<button type="button" class="clink" style="background:none;border:0;font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap" onclick="DASH_REC_ALL_PROGS=true;libState('dashrecprogs').page=1;rDash();resetPageScroll()">View all (${progs.length}) →</button>` : ''}
        </div>
        <div class="db-rec-tblwrap">
          ${shownProgs.length ? `<table>
            <thead><tr><th>No.</th><th>Programme Title</th><th>Competency</th><th>Req PL</th><th>Not Attended</th><th></th></tr></thead>
            <tbody>
              ${shownProgs.map((it, idx) => `<tr class="clk" onclick="dashGoRecFromProg('${escArg(it.key)}')">
                <td class="mono dim">${idx + 1}</td>
                <td class="wrap"><b>${esc(it.c.t)}</b></td>
                <td class="wrap dim">${esc(it.comp)}</td>
                <td style="white-space:nowrap">${plTag(it.reqPl)}</td>
                <td class="mono"><b style="color:${it.notAttendedCnt ? 'var(--bad)' : 'var(--ink3)'}">${it.notAttendedCnt}</b></td>
                <td class="clink" style="text-align:right">→</td>
              </tr>`).join('')}
            </tbody>
          </table>` : `<div class="empty" style="padding:20px">No recommended training programmes match the current filters.</div>`}
        </div>
      </div>`}
  </div>`;
}

function dashGoRecFromComp(key) {
  const it = DASH_REC_CACHE.comps.find(x => x.key === key);
  if (!it) return;
  const st = libState('records');
  const ids = it.staffRows.map(s => s.id);
  const prog0 = it.progs && it.progs[0];
  const gapRows = it.staffRows.map(s => ({
    _id: `gap_${s.id}_${it.reqPl}`,
    id: s.id,
    dept: s.dept,
    course: prog0 ? prog0.t : '—',
    startDate: '—',
    date: '—',
    h: prog0 ? (catAt(prog0).dur || '—') : '—',
    c: it.comp,
    pl: it.reqPl,
    st: (s.progs && s.progs.some(p => p.attended)) ? 'Completed' : 'Did not attend',
    conf: 100,
    _gapText: `Gap (${Number(s.gap || -1)})`
  }));
  st.f = { id: ids, pl: ['PL' + it.reqPl] };
  st.fq = { c: it.comp };
  st.page = 1;
  REC_GAP_CTX = { comp: it.comp, reqPl: it.reqPl, staffIds: ids, rows: gapRows };
  REC_ATTN_ONLY = false;
  if (typeof REC_TBL_FILT !== 'undefined') REC_TBL_FILT = ['attn'];
  FLOW_CTX.courseTitle = '';
  NAV_TRAIL = [{ label: 'Dashboard', fn: () => go('dash') }];
  go('records', true);
  toast(`Records filtered: ${ids.length} staff with gaps on ${it.comp} (PL${it.reqPl})`);
}
function dashGoRecFromProg(key) {
  const it = DASH_REC_CACHE.progs.find(x => x.key === key);
  if (!it) return;
  const st = libState('records');
  const sortedRows = [...it.staffRows].sort((a, b) => Number(a.attended) - Number(b.attended));
  const ids = sortedRows.map(s => s.id);
  const gapRows = sortedRows.map(s => ({
    _id: `gap_${s.id}_${it.reqPl}`,
    id: s.id,
    dept: s.dept,
    course: it.c.t,
    startDate: s.whenAttended || '—',
    date: s.whenAttended || '—',
    h: catAt(it.c).dur || '—',
    c: it.comp,
    pl: it.reqPl,
    st: s.attended ? 'Completed' : 'Did not attend',
    conf: 100,
    _gapText: `Gap (${Number(s.gap || -1)})`
  }));
  st.f = { id: ids, pl: ['PL' + it.reqPl] };
  st.fq = { c: it.comp };
  st.page = 1;
  REC_GAP_CTX = { comp: it.comp, reqPl: it.reqPl, staffIds: ids, rows: gapRows };
  REC_ATTN_ONLY = false;
  if (typeof REC_TBL_FILT !== 'undefined') REC_TBL_FILT = ['attn'];
  FLOW_CTX.courseTitle = '';
  NAV_TRAIL = [{ label: 'Dashboard', fn: () => go('dash') }];
  go('records', true);
  toast(`Records: ${it.notAttendedCnt} not attended, ${it.attendedCnt} attended for ${it.c.t} (PL${it.reqPl})`);
}
function openDashRecCompPage(key) {
  DASH_REC_COMP_KEY = key;
  DASH_REC_STAFF_ID = null;
  rDash();
  resetPageScroll();
}
function openDashRecStaffPage(staffId) {
  DASH_REC_STAFF_ID = staffId;
  rDash();
  resetPageScroll();
}
function openStaffGapPage(staffId) {
  const fromPage = CUR_PAGE || 'records';
  NAV_TRAIL = [{ label: TITLES[fromPage] || 'Records', fn: () => { DASH_REC_STAFF_ID = null; NAV_TRAIL = []; go(fromPage, true); } }];
  DASH_ATTN_PAGE = false;
  DASH_REC_COMP_KEY = null;
  DASH_REC_ALL_COMPS = false;
  DASH_REC_ALL_PROGS = false;
  DASH_REC_STAFF_ID = staffId;
  go('dash', true);
}
function openDashRecCompModal(key) {
  const it = DASH_REC_CACHE.comps.find(x => x.key === key);
  if (!it) return;
  DASH_REC_LAST_BACK = { label: it.comp, fn: () => openDashRecCompModal(key) };
  $('#histTitle').textContent = it.comp;
  $('#histSub').textContent = `PL${it.reqPl} · ${it.staffRows.length} staff with competency gaps · ${it.progs.length} recommended programme${it.progs.length === 1 ? '' : 's'}`;
  $('#histBody').innerHTML = `
    <div style="margin-bottom:14px">
      <div class="dim" style="font-size:11.5px;font-weight:600;text-transform:uppercase;margin-bottom:6px">Recommended Training Programmes</div>
      ${it.progs.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${it.progs.map(c => `<span class="pill p-acc">${esc(c.t)} · ${esc(catAt(c).type)} (${esc(c.p)})</span>`).join('')}</div>` : `<div class="dim" style="font-size:12.5px">No training programmes currently tagged to this competency.</div>`}
    </div>
    <div class="tw"><table>
      <tr><th>Staff ID</th><th>Division</th><th>Sub-group</th><th>LTE Grade</th><th>Recommended Programme(s)</th><th>Attendance</th><th>When Attended</th><th></th></tr>
      ${it.staffRows.map(s => {
    const anyAtt = s.progs.some(p => p.attended);
    const dates = s.progs.filter(p => p.attended).map(p => `${p.c.t}: ${fmtDashDate(p.whenAttended)}`);
    const progNames = s.progs.length ? s.progs.map(p => esc(p.c.t)).join(', ') : '<span class="dim">—</span>';
    return `<tr style="cursor:pointer" onclick="openDashRecStaffModal('${escArg(s.id)}')">
          <td class="mono"><b>${esc(s.id)}</b></td>
          <td>${esc(s.org.division)}</td>
          <td class="dim">${esc(s.org.subGroup)}</td>
          <td class="mono">${esc(s.org.grade)}</td>
          <td class="wrap">${progNames}</td>
          <td>${s.progs.length ? (anyAtt ? '<span class="pill p-good">Attended</span>' : '<span class="pill p-bad">Not Attended</span>') : '<span class="dim">—</span>'}</td>
          <td class="mono dim">${dates.length ? esc(dates.join('; ')) : '—'}</td>
          <td class="clink">→</td>
        </tr>`;
  }).join('')}
    </table></div>
  `;
  $('#m-hist').hidden = false;
}

function openDashRecProgModal(key, mode = 'all') {
  const it = DASH_REC_CACHE.progs.find(x => x.key === key);
  if (!it) return;
  DASH_REC_LAST_BACK = { label: it.c.t, fn: () => openDashRecProgModal(key, mode) };
  const rows = mode === 'all' ? it.staffRows : it.staffRows.filter(s => mode === 'att' ? s.attended : !s.attended);
  $('#histTitle').textContent = it.c.t;
  $('#histSub').textContent = `${it.comp} · PL${it.reqPl} · ${esc(catAt(it.c).type)} · ${it.recCnt} recommended (${it.attendedCnt} attended, ${it.notAttendedCnt} not attended)`;
  $('#histBody').innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center">
      <button type="button" class="btn sm ${mode === 'all' ? 'pri' : 'out'}" onclick="openDashRecProgModal('${escArg(key)}','all')">All (${it.recCnt})</button>
      <button type="button" class="btn sm ${mode === 'not' ? 'pri' : 'out'}" onclick="openDashRecProgModal('${escArg(key)}','not')">Not Attended (${it.notAttendedCnt})</button>
      <button type="button" class="btn sm ${mode === 'att' ? 'pri' : 'out'}" onclick="openDashRecProgModal('${escArg(key)}','att')">Attended (${it.attendedCnt})</button>
    </div>
    <div class="tw"><table>
      <tr><th>Staff ID</th><th>Division</th><th>Sub-group</th><th>LTE Grade</th><th>Attendance</th><th>When Attended</th><th></th></tr>
      ${rows.length ? rows.map(s => `<tr style="cursor:pointer" onclick="openDashRecStaffModal('${escArg(s.id)}')">
        <td class="mono"><b>${esc(s.id)}</b></td>
        <td>${esc(s.org.division)}</td>
        <td class="dim">${esc(s.org.subGroup)}</td>
        <td class="mono">${esc(s.org.grade)}</td>
        <td>${s.attended ? '<span class="pill p-good">Attended</span>' : '<span class="pill p-bad">Not Attended</span>'}</td>
        <td class="mono dim">${s.whenAttended ? esc(fmtDashDate(s.whenAttended)) : '—'}</td>
        <td class="clink">→</td>
      </tr>`).join('') : `<tr><td colspan="7"><div class="empty">No staff in this filter.</div></td></tr>`}
    </table></div>
  `;
  $('#m-hist').hidden = false;
}

function openDashRecStaffModal(staffId) {
  if ($('#m-hist')) $('#m-hist').hidden = true;
  openDashRecStaffPage(staffId);
  return;
  const st = DASH_REC_CACHE.staffMap.get(staffId);
  if (!st) return;
  const backBtn = DASH_REC_LAST_BACK ? `<button type="button" class="btn sm out" style="margin-bottom:12px" onclick="DASH_REC_LAST_BACK.fn()">← Back to ${esc(DASH_REC_LAST_BACK.label)}</button>` : '';
  $('#histTitle').textContent = `Staff ${st.id} — Competency Gaps & Recommended Programmes`;
  $('#histSub').textContent = `${st.org.division} · ${st.org.subGroup} · ${st.org.grade} · ${st.gaps.length} competency gap${st.gaps.length === 1 ? '' : 's'}`;
  const flatRows = st.gaps.flatMap(g => g.progs.length
    ? g.progs.map(p => ({ comp: g.comp, reqPl: g.reqPl, prog: p.c.t, type: catAt(p.c).type, attended: p.attended, whenAttended: p.whenAttended }))
    : [{ comp: g.comp, reqPl: g.reqPl, prog: 'No programme tagged', type: '—', attended: false, whenAttended: '' }]
  );
  $('#histBody').innerHTML = `
    ${backBtn}
    <div class="tw"><table>
      <tr><th>Competency with Gap</th><th>Required PL</th><th>Recommended Programme</th><th>Type</th><th>Attendance Status</th><th>When Attended</th></tr>
      ${flatRows.map(r => `<tr>
        <td class="wrap"><b>${esc(r.comp)}</b></td>
        <td>${plTag(r.reqPl)}</td>
        <td class="wrap">${esc(r.prog)}</td>
        <td class="dim">${esc(r.type)}</td>
        <td>${r.type === '—' ? '<span class="dim">—</span>' : (r.attended ? '<span class="pill p-good">Attended</span>' : '<span class="pill p-bad">Not Attended</span>')}</td>
        <td class="mono dim">${r.whenAttended ? esc(fmtDashDate(r.whenAttended)) : '—'}</td>
      </tr>`).join('')}
    </table></div>
  `;
  $('#m-hist').hidden = false;
}

function exportDashRecCompsCsv() {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const list = DASH_REC_COMP_EXP ? DASH_REC_CACHE.comps : DASH_REC_CACHE.comps.slice(0, 10);
  const rows = [['Rank', 'Competency', 'Required PL', 'Staff ID', 'Division', 'Sub-group', 'LTE Grade', 'Recommended Programme', 'Attendance Status', 'When Attended']];
  list.forEach((it, idx) => {
    it.staffRows.forEach(s => {
      if (!s.progs.length) {
        rows.push([idx + 1, it.comp, 'PL' + it.reqPl, s.id, s.org.division, s.org.subGroup, s.org.grade, 'None tagged', '—', '—']);
      } else {
        s.progs.forEach(p => {
          rows.push([idx + 1, it.comp, 'PL' + it.reqPl, s.id, s.org.division, s.org.subGroup, s.org.grade, p.c.t, p.attended ? 'Attended' : 'Not Attended', p.whenAttended ? fmtDashDate(p.whenAttended) : '—']);
        });
      }
    });
  });
  const fname = DASH_REC_COMP_EXP ? 'competencies-most-staff-gaps-all.csv' : 'top-10-competencies-most-staff-gaps.csv';
  dlBlob('\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', fname);
  toast(`Exported ${fname}`);
}

function exportDashRecProgsCsv() {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const list = DASH_REC_PROG_EXP ? DASH_REC_CACHE.progs : DASH_REC_CACHE.progs.slice(0, 10);
  const rows = [['Rank', 'Programme Title', 'Type', 'Related Competency', 'Required PL', 'Recommended Staff', 'Attended', 'Not Attended', 'Staff ID', 'Division', 'LTE Grade', 'Attendance Status', 'When Attended']];
  list.forEach((it, idx) => {
    it.staffRows.forEach(s => {
      rows.push([idx + 1, it.c.t, catAt(it.c).type, it.comp, 'PL' + it.reqPl, it.recCnt, it.attendedCnt, it.notAttendedCnt, s.id, s.org.division, s.org.grade, s.attended ? 'Attended' : 'Not Attended', s.whenAttended ? fmtDashDate(s.whenAttended) : '—']);
    });
  });
  const fname = DASH_REC_PROG_EXP ? 'recommended-programmes-all.csv' : 'top-10-recommended-programmes.csv';
  dlBlob('\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8;', fname);
  toast(`Exported ${fname}`);
}
