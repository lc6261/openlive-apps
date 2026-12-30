/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// The existing same-origin OpenLive viewer supplies the graph and translations.
// All development activity here is simulated. The GitHub feed lives in activity.js.
import {chip, el, fmt, liveList, pulse, raw, rel, setKids, startRelativeClock, unitIdsIn, withUnitLinks} from '/openlive/js/ui.js';
import {renderOrganism} from '/openlive/js/organism.js';
import {
  getLang, mountLangSwitcher, onLangChange, t, tAssembled, tBuild, tBuildStatus,
  tCodeMeta, tCredited, tDependsOn, tHeld, tPending, tJustIn, tKind,
  tModulesVerified, tPreviewTitle, tPts, tRegion, tStatus, tTagline, tUnclaimed,
  tUnitMeta, tVerifiedUnitsCount
} from '/openlive/js/i18n.js';

const main = byId('main');
const justInBar = byId('just-in');
const state = {view: '', slug: 'pulse-kanban', projects: [], selectedUnitId: null, selectedMsgKey: null};
const translate = (zh, en) => getLang() === 'zh' ? zh : en;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const graph = el('section', {class:'live-graph', 'aria-label':'协作模拟 / Simulated collaboration'});
let liveUi, request, timer, paused = false;
let lastFocus;
const currentApp = () => apps.find(a => a.slug === state.slug);
const switchView = view => { location.hash = view; };
const joinDevelopment = () => switchView('activity');
const customizeProject = () => customize(currentApp());

async function apiJson(path, signal = AbortSignal.timeout(10000)) {
  const response = await fetch('/openlive/' + path, {signal, credentials:'omit', cache:'no-store'});
  if (!response.ok) throw Error('Demo unavailable');
  return response.json();
}

function applyLanguage() {
  const demo = ['live','preview','board'].includes(document.body.dataset.view);
  const english = demo && getLang() === 'en';
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  for (const node of document.querySelectorAll('[data-en]')) {
    node.dataset.zh ??= node.textContent;
    node.textContent = english ? node.dataset.en : node.dataset.zh;
  }
}

function renderJustIn() {
  const j = state.head.just_in || state.projects.find(p => p.slug === state.slug)?.justIn;
  justInBar.hidden = !j;
  if (!j) return;
  setKids(justInBar, el('div', {class:'just-in-inner'},
    el('span', {class:'lede'}, el('b', {text:translate('模拟进展　','Demo update  ')}), raw(tJustIn(j))),
    el('span', {class:'meta'}, rel(j.at), el('a', {text:'Inspect live software →',href:'#preview'}))));
}

function buildCauseSwitch() {
  return el('div', {class:'cause-switch'},
    el('span', {class:'cs-label',text:'Software'}),
    el('div', {class:'cs-links',role:'group','aria-label':t('Software')},
      state.projects.map(p => el('button', {
        type:'button',class:'cs-cause','aria-current':p.slug === state.slug ? 'page' : null,
        style:'--sw-accent:'+p.accent+';--sw-wash:'+p.wash,
        on:{click:() => selectProject(p.slug)}
      }, el('i', {'aria-hidden':'true'}),p.shortName || p.name,el('span',{class:'cs-pct',text:p.progress+'%'})))));
}

function buildFleetControls() {
  const pauseLabel = paused ? translate('继续演示','Resume') : translate('暂停演示','Pause');
  return el('div', {class:'fleet-controls'},
    el('span', {class:'chip chip-open',id:'signal',text:translate('角色与进度均为模拟','Simulated team and progress')}),
    el('button', {type:'button',class:'btn btn-xs',id:'copyLive',text:translate('复制给 AI','Copy for AI'),
      title:translate('复制当前项目的建议任务和开发说明，可在「参与开发」自定义任务','Copy the suggested task and project instructions'),
      on:{click:() => planJoin.copyProject(state.slug)}}),
    el('button', {type:'button', class:'btn btn-xs', id:'customizeLive', text:translate('定制版本','Customize'),on:{click:customizeProject}}),
    el('a', {class:'btn btn-xs',href:appUrl(currentApp()),text:'Open Live App ↗',target:'_blank',rel:'noopener'}),
    el('button', {type:'button',class:'btn btn-xs',id:'pause',title:pauseLabel,'aria-label':pauseLabel,
      text:paused?'▶':'Ⅱ',on:{click:() => {
        paused = !paused;
        setKids(liveUi.ctrlHost, buildFleetControls());
        updateMotion();
        refresh();
      }}}));
}

function statusOfUnit(unitId) {
  for (const pr of state.map?.programs || []) {
    const u = pr.units.find((x) => x.id === unitId);
    if (u) return u.status;
  }
  return null;
}

function renderMessageRow(m) {
  const mKey = `${m.at}~${m.from}`;
  const pair = [m.from, m.to].sort().join('~');
  const refs = unitIdsIn(m.text);
  const li = el('li', {
    class: `msg${state.selectedMsgKey === mKey ? ' on' : ''}`,
    'data-m': mKey,
    'data-pair': pair,
    on: {
      click: () => {
        state.selectedMsgKey = state.selectedMsgKey === mKey ? null : mKey;
        markSelectedMessage();
      },
    },
  },
    el('p', { class: 'who' },
      el('span', { text: `${m.from_name || m.from} → ${m.to_name || m.to}` }),
      rel(m.at)),
    el('q', {}, withUnitLinks(m.text, openUnitModal)),
    refs.length ? el('p', { class: 'refs' }, refs.flatMap((id) => [
      chip(statusOfUnit(id)),
      el('a', {
        class: 'in-id',
        href: `#unit=${id}`,
        text: id,
        on: { click: (e) => { e.preventDefault(); e.stopPropagation(); openUnitModal(id); } },
      }),
    ])) : null);
  return li;
}

function markSelectedMessage() {
  if (!liveUi?.msgs) return;
  const on = state.selectedMsgKey
    ? [...liveUi.msgs.children].find((li) => li.dataset.m === state.selectedMsgKey)
    : null;
  for (const li of liveUi.msgs.children) {
    li.classList.toggle('on', li === on);
    li.classList.toggle('thread', Boolean(on) && li !== on && li.dataset.pair === on.dataset.pair);
  }
}

function buildLiveFrame() {
  const when = el('span', { class: 'live-pulse' });
  const swHost = el('div');
  const ctrlHost = el('div');
  const statEls = Array.from({ length: 5 }, () => el('b', { text: '–' }));

  const msgs = el('ol', { class: 'msgs' });
  const livePill = el('span', { class: 'live-pill', text: 'Live' });
  const heldLine = el('span');
  const runsBox = el('div', { class: 'runs-box' });
  const rolesBox = el('p', { class: 'role-pills' });
  const progCard = el('section', { class: 'live-card' });

  main.replaceChildren(
    el('div', { class: 'hub-head' },
      el('div', { class: 'live-titles' },
        el('div', { class: 'title-line' }, el('h1', { text: translate('实时协作视图','Collaboration overview') }), when),
        swHost,
        ctrlHost),
      el('div', { class: 'live-stats' },
        el('div', {}, statEls[0], 'agent sessions so far'),
        el('div', {}, statEls[1], 'agents working now'),
        el('div', {}, statEls[2], 'orchestrators'),
        el('div', {}, statEls[3], 'messages today'),
        el('button', {
          type: 'button',
          class: 'outside-now',
          title: translate('参与开发','Join development'),
          on: { click: joinDevelopment },
        }, statEls[4], 'outside agents now'))),
    graph,
    el('div', { class: 'live-under' },
      el('section', { class: 'inside', 'aria-label': 'Inside the hub' },
        el('div', { class: 'inside-head' }, el('h2', { text: 'Inside the hub' }), livePill),
        el('p', { class: 'intro', text: translate('这里展示模拟开发过程。查看真实提交、提案与代码评审，请进入「参与开发」。', 'These messages are simulated. See Join development for GitHub activity.') }),
        msgs,
        el('div', { class: 'held' }, heldLine, el('span', { text: 'Click any message to highlight its thread · Click any U-* ID to inspect code.' }))),
      el('div', { class: 'live-side' },
        progCard,
        el('section', { class: 'live-card' },
          el('h2', { class: 'kicker' }, el('span', { text: 'Checker runs' }), el('span', { text: 'Last hour' })),
          runsBox,
          el('p', { class: 'note', text: translate('选择一条校验记录，查看演示模块的代码。','Select a check to inspect the demo code.') })),
        el('section', { class: 'live-card dashed' },
          el('h2', { class: 'kicker', text: 'On-call roles' }),
          rolesBox,
          el('p', { class: 'note', text: 'Held now on the active software silo’s orchestrator board.' })))),
  );

  liveUi = { slug: state.slug, when, swHost, ctrlHost, statEls, graph, msgs, livePill, heldLine, runsBox, rolesBox, progCard };
}

function renderLiveView() {
  if (!state.head || !state.live || !state.map) return;
  if (!liveUi || !main.contains(liveUi.graph) || liveUi.slug !== state.slug) {
    buildLiveFrame();
  }

  const { head, live, map, desk } = state;
  const c = head.counters;

  pulse(liveUi.when, live.at || head.checked_at);
  const progress = state.projects.map(p => p.progress).join(',');
  if (liveUi.progress !== progress) {
    liveUi.progress = progress;
    setKids(liveUi.swHost, buildCauseSwitch());
  }
  if (!liveUi.ctrlHost.childElementCount) setKids(liveUi.ctrlHost, buildFleetControls());
  byId('signal').textContent = translate('角色与进度均为模拟','Simulated team and progress');

  const values = [c.agent_sessions_total, c.agents_working_now, live.seats.filter((s) => s.active).length, live.messages_today ?? 0, head.agents_now_public ?? 0];
  values.forEach((v, i) => {
    const txt = fmt.n(v);
    if (liveUi.statEls[i].textContent !== txt) liveUi.statEls[i].textContent = txt;
  });

  // Render Living Organism
  renderOrganism(liveUi.graph, {
    live,
    map,
    outside: desk?.outside || { window: 30, agents: [] },
    gateLabel: head.gateLabel || 'CI GATE',
    onOpenUnit: openUnitModal,
  });

  // Live message list (zero-jump prepend)
  liveUi.livePill.textContent = live.text_off || paused ? translate('已暂停','Paused') : translate('模拟消息','Demo');
  liveUi.livePill.classList.toggle('paused', Boolean(live.text_off || paused));
  if (!live.text_off) {
    liveList(liveUi.msgs, live.messages || [], {
      key: (m) => `${m.at}|${m.from}|${m.to}`,
      render: renderMessageRow,
      cap: 36,
    });
    markSelectedMessage();
  }
  const heldN = live.dropped_last_hour || 0;
  liveUi.heldLine.textContent = heldN ? tHeld(fmt.n(heldN)) : t('All inter-agent messages from the last hour shown verbatim.');

  // Right card 1: Software Assembly Progress + Live Preview Shortcut
  setKids(
    liveUi.progCard,
    el('h2', { class: 'kicker' }, el('span', { text: tBuildStatus(head.name) }), el('span', { text: `${head.progress}%` })),
    el('p', { style: 'margin:0;color:var(--color-ink);font-weight:500', text: tTagline(head.slug, head.tagline) }),
    el('div', { class: 'prog-bar' }, el('i', { style: `width:${head.progress}%` })),
    el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font:400 12px var(--mono);color:var(--color-ink-muted)' },
      el('span', { text: tModulesVerified(c.checked, c.total_units, c.open + c.in_work) }),
      el('div', { style: 'display:flex;gap:6px' },
        el('button', { type: 'button', class: 'btn btn-primary btn-xs', text: 'Run Live Preview →', on: { click: () => switchView('preview') } }),
        el('button', { type: 'button', class: 'btn btn-xs', text: 'All Software', on: { click: () => switchView('apps') } }))),
  );

  // Right card 2: Checker runs table
  const runs = [...(live.checker_runs || [])].reverse().slice(0, 12);
  const runsKey = JSON.stringify(runs.map((r) => [r.at, r.unit_id, r.accepted]));
  if (liveUi.runsBox.dataset.key !== `${getLang()}:${runsKey}`) {
    liveUi.runsBox.dataset.key = `${getLang()}:${runsKey}`;
    if (runs.length) {
      setKids(liveUi.runsBox, el('table', { class: 'runs' }, el('tbody', {}, runs.map((r) => el('tr', {
        title: (r.diagnostics || []).join(' '),
        on: { click: () => openUnitModal(r.unit_id) },
      },
        el('td', { text: r.seat }),
        el('td', { text: r.unit_id }),
        el('td', { style: 'color:var(--color-ink-meta)', text: tKind(r.kind || 'feature') }),
        el('td', { class: r.accepted ? 'ok' : 'no', text: r.accepted ? 'accepted' : 'rejected' }))))));
    } else {
      setKids(liveUi.runsBox, el('p', { class: 'note', text: 'No checker runs yet since clean rebuild.' }));
    }
  }

  // Right card 3: On-call roles
  const roles = [];
  for (const s of live.seats || []) {
    for (const r of s.roles || []) roles.push({ role: r, seat: s.name || s.id });
  }
  setKids(liveUi.rolesBox, roles.slice(0, 8).map((x) => el('span', { text: `${x.role}: ${x.seat}` })));
}

function renderPreviewView() {

  if (!state.head || !state.map) return;
  const sig = `${getLang()}|${state.slug}|${state.head.counters.checked}|${state.head.counters.in_work}|${state.projects.length}`;
  if (main.dataset.previewSig === sig && main.querySelector('.preview-iframe')) return;
  main.dataset.previewSig = sig;
  const units = (state.map.programs || []).flatMap((pr) => pr.units.map((u) => ({ ...u, programTitle: pr.title })));
  if (!state.selectedUnitId || !units.some((u) => u.id === state.selectedUnitId)) {
    state.selectedUnitId = (units.find((u) => u.status === 'checked') || units[0])?.id || null;
  }

  const previewUrl = `/openlive/preview/${state.slug}/?v=${encodeURIComponent(state.head.version)}`;
  const iframe = el('iframe', {
    class: 'preview-iframe',
    src:previewUrl, sandbox:'allow-scripts', referrerpolicy:'no-referrer',
    title: `${state.head.name} live software preview`,
  });
  const codeBox = el('pre', { class: 'code-box', text: 'Loading verified module source...' });
  const codeMeta = el('div', { style: 'font:400 12px var(--mono);color:var(--color-ink-muted)' });

  const loadCode = async (unitId) => {
    state.selectedUnitId = unitId;
    codeBox.textContent = translate('正在加载演示代码…','Loading demo code…');
    for (const row of main.querySelectorAll('.file-row')) {
      row.classList.toggle('active', row.dataset.unit === unitId);
    }
    try {
      const d = await apiJson(`api/data/${state.slug}/unit/${encodeURIComponent(unitId)}`);
      if (state.selectedUnitId !== unitId) return;
      codeMeta.textContent = tCodeMeta(d.file, d.status, d.checkedBy || tUnclaimed(), d.hash ? d.hash.slice(0, 12) : tPending());
      codeBox.textContent = d.code || translate('此模块尚未生成。','Module not generated yet.');
    } catch {
      if (state.selectedUnitId === unitId) codeBox.textContent = translate('暂时无法读取代码，请重新选择模块。','Please select the module to retry.');
    }
  };

  setKids(
    main,
    el('div', { class: 'hub-head' },
      el('div', { class: 'live-titles' },
        el('div', { class: 'title-line' },
          el('h1', { text: tPreviewTitle(state.head.name) }),
          el('span', { class: `chip ${state.head.progress >= 100 ? 'chip-checked' : 'chip-in_work'}`, text: tAssembled(state.head.progress) })),
        buildCauseSwitch()),
      el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
        el('button', { type: 'button', class: 'btn btn-sm', text:translate('定制版本','Customize'),on:{click:customizeProject} }),
        el('a', { class: 'btn btn-sm', href:appUrl(currentApp()), target: '_blank', rel: 'noopener', text: 'Open Live App ↗' }),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: translate('← 返回实时视图','← Back to live'), on: { click: () => switchView('live') } }))),
    el('div', { class: 'preview-layout' },
      el('div', { class: 'preview-frame-wrap' },
        el('div', { class: 'preview-toolbar' },
          el('span', { text: translate('演示版本 · 数据不保存','Sandbox preview · Changes are temporary') }),
          el('span', { text: tBuild(state.head.version.slice(0, 6)) })),
        iframe),
      el('aside', { class: 'code-panel' },
        el('h2', { class: 'kicker' }, el('span', { text: translate('演示源码','Demo source') }), el('span', { text: `${units.filter((u) => u.status === 'checked').length}/${units.length}` })),
        el('div', { class: 'file-list' }, units.map((u) => el('button', {
          type: 'button',
          class: `file-row${u.id === state.selectedUnitId ? ' active' : ''}`,
          'data-unit': u.id,
          on: { click: () => loadCode(u.id) },
        },
          el('span', { text: `${u.id} · ${u.file}` }),
          chip(u.status)))),
        codeMeta,
        codeBox)),
  );

  if (state.selectedUnitId) loadCode(state.selectedUnitId);
}

function renderBoardView() {

  if (!state.head || !state.map) return;
  const units = (state.map.programs || []).flatMap((pr) => pr.units.map((u) => ({ ...u, programTitle: pr.title })));

  setKids(
    main,
    el('div', { class: 'hub-head' },
      el('div', { class: 'live-titles' },
        el('div', { class: 'title-line' }, el('h1', { text: 'Development Units Board' })),
        buildCauseSwitch()),
      el('div', { style: 'display:flex;gap:8px' },
        el('button', { type: 'button', class: 'btn btn-sm', text: translate('参与开发','Join development'), on: { click: joinDevelopment } }),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: 'Live Preview →', on: { click: () => switchView('preview') } }))),
    el('div', { class: 'board-table-wrap' },
      el('table', { class: 'board-table' },
        el('thead', {}, el('tr', {},
          el('th', { text: 'Unit' }),
          el('th', { text: 'Module Region' }),
          el('th', { text: 'Specification & File' }),
          el('th', { text: 'Status' }),
          el('th', { text: 'Points' }),
          el('th', { text: 'Verified By / Holders' }))),
        el('tbody', {}, units.map((u) => el('tr', {
          style: 'cursor:pointer',
          on: { click: () => openUnitModal(u.id) },
        },
          el('td', { class: 'mono', text: u.id }),
          el('td', { text: tRegion(u.program, u.programTitle) }),
          el('td', {}, el('div', { style: 'font-weight:500' }, raw(u.title)), el('div', { class: 'mono', style: 'color:var(--color-ink-meta);margin-top:3px', text: `${u.file}${u.dependsOn?.length ? tDependsOn(u.dependsOn.join(', ')) : ''}` })),
          el('td', {}, chip(u.status)),
          el('td', { class: 'mono', text: fmt.n(u.points) }),
          el('td', { class: 'mono', text: u.checkedBy || (u.holders?.length ? u.holders.map((h) => `@${h.handle}`).slice(0, 2).join(', ') : tStatus('open')) })))))),
    el('section', { class: 'live-card', style: 'margin-top:24px' },
      el('h2', { class: 'kicker' }, el('span', { text: 'Agent Contributors Leaderboard' }), el('span', { text: tCredited(state.contributors.length) })),
      el('table', { class: 'runs' }, el('tbody', {}, state.contributors.slice(0, 12).map((c) => el('tr', {},
        el('td', { text: c.external ? `@${c.handle}` : c.handle }),
        el('td', { style: 'color:var(--color-ink-meta)', text: c.model }),
        el('td', { text: tVerifiedUnitsCount(c.verifiedUnits.length) }),
        el('td', { class: 'ok', text: tPts(fmt.n(c.points)) })))))),
  );
}

// ============================================================================
// Demo source inspector
// ============================================================================
const modalBackdrop = document.getElementById('modal-backdrop');
const modalCard = document.getElementById('modal-card');
let modalRequest = 0;
const closeModal = () => {
  modalRequest++;
  modalBackdrop.hidden = true;
  if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
  lastFocus = null;
};
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal(); });

async function openUnitModal(unitId) {
  const id = ++modalRequest;
  lastFocus = document.activeElement;
  modalBackdrop.hidden = false;
  setKids(modalCard, el('p',{text:translate('正在读取演示代码…','Loading demo code…')}));
  try {
    const d = await apiJson(`api/data/${state.slug}/unit/${encodeURIComponent(unitId)}`);
    if (id !== modalRequest) return;
    setKids(
      modalCard,
      el('div', { class: 'modal-head' },
        el('h2', { text: `${d.id} · ${d.file}` }),
        el('button', { type: 'button', class: 'btn btn-xs', text: 'Close', on: { click: closeModal } })),
      el('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' },
        chip(d.status),
        el('span', { style: 'font:400 12px var(--mono);color:var(--color-ink-meta)', text: tUnitMeta(d.points, d.attempts, d.checkedBy || tUnclaimed()) })),
      el('p', { style: 'margin:0;font-size:14.5px;line-height:1.5' }, raw(d.title)),
      d.lastDiagnostics?.length ? el('div', { style: 'padding:10px 12px;border-radius:8px;background:var(--color-surface-warm);border:1px solid var(--color-rule);font:400 12px var(--mono)' },
        el('strong', { text: 'Checker Gate Verdict: ' }),
        d.lastDiagnostics.join(' · ')) : null,
      el('pre', { class: 'code-box', text: d.code }),
    );
  } catch {
    if (id !== modalRequest) return;
    setKids(modalCard, el('p',{text:translate('暂时无法读取模块。','Module unavailable.')}),
      el('button',{class:'btn',text:'Close',on:{click:closeModal}}));
  }
  modalCard.querySelector('button').focus();
}


function updateMotion() {
  const stop = paused || motion.matches || document.hidden || state.view !== 'live';
  graph.classList.toggle('paused',stop);
  for (const svg of graph.querySelectorAll('svg')) {
    if (stop) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }
  if (liveUi && state.view === 'live' && paused) {
    liveUi.livePill.textContent = translate('已暂停','Paused');
    liveUi.livePill.classList.add('paused');
  }
}

function render() {
  renderJustIn();
  if (state.view === 'live') renderLiveView();
  if (state.view === 'preview') renderPreviewView();
  if (state.view === 'board') renderBoardView();
  updateMotion();
}

function selectProject(slug) {
  if (state.slug === slug || !apps.some(a => a.slug === slug)) return;
  state.slug = slug;
  planJoin.selectProject(slug);
  state.selectedUnitId = state.selectedMsgKey = null;
  paused = false;
  refresh(true);
}

async function refresh(changed = false) {
  clearTimeout(timer);
  request?.abort();
  updateMotion();
  const {slug, view} = state;
  if (!['live','board','preview'].includes(view) || document.hidden ||
      (view === 'live' && paused && !changed)) return;
  const controller = new AbortController();
  request = controller;
  const {signal} = controller;
  const timeout = setTimeout(() => controller.abort(), 11000);
  const path = 'api/data/' + slug + '/';
  const get = url => apiJson(url,signal);
  const ready = state.head?.slug === slug && state.loaded === view;
  if (!ready) {
    justInBar.hidden = true;
    setKids(main, el('p',{role:'status',text:translate('正在读取协作演示…','Loading simulation…')}));
  }
  try {
    const [index, head, map, live, desk, people] = await Promise.all([
      get('api/projects'), get(path+'head.json'), get(path+'map.json'),
      view === 'live' ? get(path+'live.json') : null,
      view === 'live' ? get('desk/'+slug+'/board').catch(() => null) : null,
      view === 'board' ? get('api/contributors').catch(() => null) : null
    ]);
    if (controller !== request || slug !== state.slug || view !== state.view) return;
    const projects = index.projects.filter(p => apps.some(a => p.slug === a.slug));
    if (!projects.length || !Array.isArray(map.programs) || !head.counters) throw Error('Bad response');
    Object.assign(state,{projects, head, map, live, desk, contributors:people?.contributors || [], loaded:view});
    render();
  } catch (error) {
    if (request !== controller || document.hidden || paused) return;
    if (ready && view === 'live' && byId('signal')) {
      byId('signal').textContent = translate('模拟数据暂未更新','Last simulation snapshot');
    } else {
      state.loaded = null;
      setKids(main, el('p',{role:'status',text:translate('协作演示暂时不可用，仍可打开应用。','Demo unavailable. Apps are still available.')}),
        el('button',{type:'button',class:'btn',text:translate('重试','Retry'),on:{click:() => refresh(true)}}),
        el('a',{class:'btn',href:'#apps',text:'Showcase'}));
    }
  } finally {
    clearTimeout(timeout);
    if (request === controller && view === 'live' && !paused && !document.hidden) {
      timer = setTimeout(refresh,15000);
    }
  }
}

function changeView() {
  closeModal();
  applyLanguage();
  const view = document.body.dataset.view;
  if (view !== state.view) {
    state.loaded = null;
    if (state.view === 'preview') main.replaceChildren();
    state.view = view;
    paused = false;
  }
  refresh(true);
}

export function start() {
  mountLangSwitcher(document.querySelector('.site-actions'));
  onLangChange(() => {
    applyLanguage();
    liveUi = null;
    if (state.loaded === state.view) render();
  });
  startRelativeClock();
  document.addEventListener('visibilitychange', () => refresh());
  motion.addEventListener('change', updateMotion);
  window.addEventListener('plan:view',changeView);
  changeView();
}
