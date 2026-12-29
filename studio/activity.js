/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
(() => {
  'use strict';
  const feed = document.getElementById('feed');
  const status = document.getElementById('feedStatus');
  const refresh = document.getElementById('refreshFeed');
  if (!feed || !status || !refresh) return;

  const project = 'lc6261/openlive-apps';
  const repo = 'https://github.com/' + project;
  const api = 'https://api.github.com/repos/' + project;
  const hosted = ['ihaveaplan.live','www.ihaveaplan.live'].includes(location.hostname);
  const labels = {commit:'提交', issue:'议题', pr:'拉取请求', fork:'派生'};
  const dateFormat = new Intl.DateTimeFormat('zh-CN', {
    year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false
  });
  const newest = (a, b) => Date.parse(b.date) - Date.parse(a.date);

  function entry(type, title, date, url, extra) {
    if (typeof title !== 'string' || !title.trim() ||
        typeof date !== 'string' || !Number.isFinite(Date.parse(date))) return null;
    const line = title.trim().split(/[\r\n]/, 1)[0].slice(0, 200);
    return {type, title:line, date:new Date(date).toISOString(), url, ...extra};
  }
  function commit(item) {
    const sha = item?.sha;
    if (typeof sha !== 'string' || !/^[a-f0-9]{40}$/i.test(sha)) return null;
    return entry('commit', item.commit?.message ?? item.title,
      item.commit?.committer?.date ?? item.commit?.author?.date ?? item.date,
      repo + '/commit/' + sha, {sha});
  }
  function issue(item) {
    const number = item?.number;
    if (!Number.isSafeInteger(number) || number < 1) return null;
    const pr = !!item.pull_request;
    return entry(pr ? 'pr' : 'issue', item.title, item.created_at,
      repo + (pr ? '/pull/' : '/issues/') + number,
      {number, state:item.state === 'closed' ? 'closed' : 'open'});
  }
  function fork(item) {
    const owner = item?.owner?.login, name = item?.name;
    if (typeof owner !== 'string' || !/^[\w-]+$/.test(owner) ||
        typeof name !== 'string' || !/^[\w.-]+$/.test(name) || /^\.{1,2}$/.test(name)) return null;
    const title = owner + '/' + name;
    return entry('fork', title, item.created_at, 'https://github.com/' + title, {owner, name});
  }

  async function load(url, convert) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5500);
    try {
      const response = await fetch(url, {
        credentials:'omit', referrerPolicy:'no-referrer', cache:'no-cache', signal:controller.signal
      });
      if (response.status === 403 || response.status === 429) return {limited:true};
      if (!response.ok) return {};
      const data = await response.json();
      if (!Array.isArray(data)) return {};
      const rows = data.map(convert).filter(Boolean).sort(newest).slice(0, 12);
      return data.length && !rows.length ? {} : {rows, asOf: Date.parse(response.headers.get('X-Feed-As-Of') || '')};
    } catch {
      return {};
    } finally {
      clearTimeout(timeout);
    }
  }

  function row(item) {
    const link = document.createElement('a');
    link.className = 'eventRow';
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const dot = document.createElement('span');
    dot.className = 'eventDot';
    dot.setAttribute('aria-hidden', 'true');
    const type = document.createElement('span');
    type.className = 'eventType';
    type.textContent = labels[item.type];
    const title = document.createElement('span');
    title.className = 'eventTitle';
    const description=item.sha==='fa1af484bf241a72cecc2dfb9f137426399da2fe'
      ? '发布四款可定制的浏览器应用，采用 MPL-2.0 许可' : item.title;
    title.textContent = (item.number ? '#' + item.number + ' ' : '') + description;
    const date = document.createElement('time');
    date.className = 'eventDate';
    date.dateTime = item.date;
    date.textContent = dateFormat.format(new Date(item.date));
    link.append(dot, type, title, date);
    return link;
  }

  let started=false;
  async function update() {
    if (refresh.disabled) return;
    started=true;
    refresh.disabled = true;
    status.textContent = '正在读取 GitHub 公开动态…';
    try {
      const snapshot=load('./studio/history.json?v=2',commit);
      if(!feed.querySelector('.eventRow')){
        const {rows}=await snapshot;
        if(rows?.length)feed.replaceChildren(...rows.slice(0,5).map(row));
      }
      const [c, i, f] = await Promise.all([
        load(hosted ? '/studio/github/commits' : api + '/commits?per_page=12', commit),
        load(hosted ? '/studio/github/issues' : api + '/issues?state=all&sort=created&direction=desc&per_page=12', issue),
        load(hosted ? '/studio/github/forks' : api + '/forks?sort=newest&per_page=12', fork)
      ]);
      const parts = [c, i, f];
      const source = [];
      const connected = parts.some(p => p.rows);
      const dates=parts.map(p=>p.asOf).filter(Number.isFinite);
      if (connected) source.push(hosted
        ? 'GitHub 快照' + (dates.length?' · ' + dateFormat.format(Math.min(...dates)):' · 按需更新')
        : 'GitHub 更新于 ' + dateFormat.format(new Date()));
      if (parts.some(p => !p.rows)) {
        if (parts.some(p => p.limited)) source.push('GitHub 访问受限');
        else source.push(connected ? '部分接口不可用' : 'GitHub 暂不可用');
      }
      const commits = c.rows ?? (await snapshot).rows ?? [];
      if (!c.rows && commits.length) {
        source.push('提交快照截至 ' + dateFormat.format(new Date(commits[0].date)));
      }
      const issues = i.rows ?? [], forks = f.rows ?? [];
      const recent = [...commits, ...issues, ...forks].sort(newest).slice(0, 5);
      if (!recent.length) source.push('暂无可显示的动态');
      feed.replaceChildren(...recent.map(row));
      status.textContent = source.join(' · ');
      window.dispatchEvent(new CustomEvent('plan:activity', {detail:{forks, issues, commits}}));
    } finally {
      refresh.disabled = false;
    }
  }
  refresh.addEventListener('click', update);
  function start(){
    if(!started&&['discover','activity','tree'].includes(document.body.dataset.view))update();
  }
  window.addEventListener('plan:view',start);
  start();
})();
