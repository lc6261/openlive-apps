/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
'use strict';
(()=>{
  const main=byId('main'),bar=byId('just-in'),dialog=byId('taskDialog');
  const palette=['#bd7918','#426fa0','#178278','#8264ad','#b55037','#878030'];
  let en=false,stopped=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{en=localStorage.getItem('plan.language')==='en'}catch{}
  const tr=(a,b)=>en?b:a;
  const liveViews=['live','board','preview'];
  const view=()=>document.body.dataset.view;
  function language(){
    const switcher=el('div','lang-switch');
    for(const [label,value] of [['中文',false],['English',true]]){
      const b=button(label,'lang-btn',()=>{
        en=value;
        try{localStorage.setItem('plan.language',en?'en':'zh')}catch{}
        render();
      });
      b.dataset.enButton=String(value);
      switcher.append(b);
    }
    document.querySelector('.site-actions').append(switcher);
  }
  function syncLanguage(active){
    document.documentElement.lang=active&&en?'en':'zh-CN';
    for(const n of document.querySelectorAll('[data-en]')){
      n.dataset.zh??=n.textContent;n.textContent=active&&en?n.dataset.en:n.dataset.zh;
    }
    for(const b of document.querySelectorAll('.lang-btn')){
      const chosen=b.dataset.enButton===String(en);
      b.setAttribute('aria-pressed',String(chosen));b.classList.toggle('active',chosen);
    }
  }
  function action(text,run,id){
    const b=button(text,'btn btn-xs',run);if(id)b.id=id;return b;
  }
  function taskStatus(app,task){
    const pr=projectFeed.requestFor(app,task);
    return pr?(pr.merged?tr('已合并','Merged'):tr('评审中','In review'))+' #'+pr.number:
      app.feed?.pulls?tr('待开发','Open'):tr('开发任务','Task');
  }
  function details(task){
    const a=activeApp;
    const title=el('h2','',task.title);title.id='taskTitle';
    const top=el('div','taskTitle');
    top.append(title,action(tr('关闭','Close'),()=>dialog.close()));
    const checks=el('ul');
    for(const item of task.acceptance)checks.append(el('li','',item));
    const buttons=el('div','fleet-controls');
    const pr=projectFeed.requestFor(a,task);
    if(pr)buttons.append(link(taskStatus(a,task)+' ↗','btn btn-sm',pr.url));
    else buttons.append(button(tr('复制此任务给 Agent','Copy task for Agent'),'btn btn-sm btn-primary',()=>{dialog.close();planJoin.copyProject(a.slug,task.id)}));
    buttons.append(link(tr('查看源码 ↗','Source ↗'),'btn btn-sm',a.repo+'/blob/v1.0.0/index.html'),
      link(tr('提出想法','Propose an idea'),'btn btn-sm','#idea/'+a.slug));
    dialog.replaceChildren(top,el('p','taskMeta',a.cn+'  /  '+task.group+'  /  '+task.id),el('p','',task.goal),
      el('strong','',tr('验收标准','Acceptance criteria')),checks,buttons);
    dialog.showModal();
  }
  function header(){
    const a=activeApp;
    const inner=el('div','just-in-inner'),release=el('span','lede');
    release.append(el('b','',tr('正式发布　','Release  ')),document.createTextNode(a.cn+' v1.0.0 · '+a.en));
    inner.append(release,link(tr('查看首版源码 ↗','View v1.0.0 ↗'),'',a.repo+'/tree/v1.0.0'));
    bar.hidden=false;bar.replaceChildren(inner);
    const head=el('div','hub-head'),titles=el('div','live-titles'),line=el('div','title-line');
    const heading={live:tr('实时协作视图','Collaboration overview'),board:tr('任务看板','Development tasks'),preview:tr('在线预览','Live preview')};
    line.append(el('h1','',heading[view()]),el('span','live-pulse',tr('开源项目','Open source')));
    const programs=el('div','cause-switch'),choices=el('div','cs-links');
    for(const app of apps){
      const b=button('','cs-cause',()=>{
        if(activeApp!==app)selectProject(app.slug);
        if(location.hash.includes('/'))history.replaceState(null,'','#'+view()+'/'+app.slug);
      });
      if(app===a)b.setAttribute('aria-current','page');
      b.style.setProperty('--sw-accent',app.accent);b.style.setProperty('--sw-wash',app.wash);
      b.append(el('i'),document.createTextNode(tr(app.cn,app.en)),el('small','','v1.0.0'));
      choices.append(b);
    }
    programs.append(el('span','cs-label',tr('软件项目','Project')),choices);
    const controls=el('div','fleet-controls');
    controls.append(action(tr('复制给 Agent','Copy for Agent'),()=>planJoin.copyProject(a.slug),'copyLive'),
      link(tr('接入 TXT ↗','Join TXT ↗'),'btn btn-xs','./studio/'+a.slug+'.txt'),
      action(tr('定制版本','Customize'),()=>customize(a),'customizeLive'),
      link(tr('打开应用 ↗','Open app ↗'),'btn btn-xs',appUrl(a)),
      link('Fork ↗','btn btn-xs',a.repo+'/fork'));
    if(view()==='live'){
      const pause=action(stopped?'▶':'Ⅱ',()=>{
        stopped=!stopped;byId('taskMap').classList.toggle('paused',stopped);
        pause.textContent=stopped?'▶':'Ⅱ';pause.setAttribute('aria-label',stopped?tr('继续动画','Play'):tr('暂停动画','Pause'));
      },'pause');
      pause.setAttribute('aria-label',stopped?tr('继续动画','Play'):tr('暂停动画','Pause'));
      controls.append(pause);
    }
    titles.append(line,programs,controls);
    const right=el('div','metrics');
    right.append(el('div','live-stats'),el('small','sourceStamp'));
    head.append(titles,right);
    main.replaceChildren(head);
  }
  function graph(){
    const a=activeApp;
    const map=el('section','live-graph'+(stopped?' paused':''));map.id='taskMap';
    map.setAttribute('aria-label',tr('项目任务分工图','Project task map'));
    const positions=[[18,21],[50,18],[82,21],[17,60],[83,60],[50,82]];
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1000 540');svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');map.append(svg);
    const gate=link('','gate',a.repo+'/releases/tag/v1.0.0');
    gate.append(el('b','','v1.0.0'),el('small','','GitHub ↗'));map.append(gate);
    a.tasks.forEach((task,i)=>{
      const [x,y]=positions[i];
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d','M500 270 L'+(x*10)+' '+(y*5.4));
      path.setAttribute('stroke',palette[i]);svg.append(path);
      const flow=path.cloneNode();flow.setAttribute('class','flow');
      flow.style.animationDelay= -i*0.53+'s';svg.append(flow);
      const group=el('div','region');
      group.style.setProperty('--spot',palette[i]);group.style.left=x+'%';group.style.top=y+'%';
      const card=button('','seat-card',()=>details(task));
      card.dataset.task=task.id;
      card.append(el('span','name',task.title),el('span','doing',taskStatus(a,task)));
      const info=el('div','taskGroup');info.append(el('b','',task.group),el('small','',task.id));
      group.append(info,card);map.append(group);
    });
    map.append(el('p','graphNote',tr('点击任务查看验收条件和接入指令。连线展示任务归属，状态来自 GitHub PR。','Select a task for details. Lines indicate project membership. Status comes from GitHub PRs.')));
    const under=el('div','live-under'),activity=el('section','live-card'),guide=el('section','live-card');
    activity.append(el('h2','',tr('项目动态','Project activity')),el('div','live-events'));
    guide.append(el('h2','',tr('让 Agent 加入','Bring your agent')),
      el('p','',tr('复制指令交给编程助手。它会选择任务、创建独立分支、编写代码并运行测试。已有发布授权时，它还可以提交 PR。','Copy the instructions to a coding agent. It selects a task, branches, implements and tests changes. Authorized agents can open a pull request.')),
      link(tr('自定义开发任务 →','Customize task →'),'btn btn-sm','#activity'));
    under.append(activity,guide);main.append(map,under);
  }
  function board(){
    const cards=el('div','boardCards');
    activeApp.tasks.forEach(t=>{
      const row=button('','taskRow',()=>details(t));row.dataset.task=t.id;
      row.append(el('small','',t.group+' · '+t.id),el('h2','',t.title),el('p','',t.goal),el('span','doing',taskStatus(activeApp,t)));
      cards.append(row);
    });
    main.append(cards);
  }
  function preview(){
    const a=activeApp;
    const row=el('section','previewPanel'),tools=el('div','preview-toolbar');
    tools.append(el('span','',tr('沙盒试用 · 关闭后不保留数据','Sandbox · temporary data')),link(tr('查看源码 ↗','Source ↗'),'',a.repo+'/blob/v1.0.0/index.html'));
    const frame=el('iframe','preview-iframe');
    frame.title=a.cn;frame.setAttribute('sandbox','allow-scripts allow-downloads');
    frame.src=official?'/studio/preview/'+a.slug+'.html':appUrl(a);
    row.append(tools,frame);main.append(row);
  }
  function paint(){
    if(!liveViews.includes(view()))return;
    const app=activeApp,feed=app.feed;
    const counts=[[app.tasks.length,tr('开发任务','Tasks')],[feed?.pulls?.filter(p=>p.open).length,tr('在审 PR','Open PRs')],
      [feed?.pulls?.filter(p=>p.merged).length,tr('已合并 PR','Merged PRs')],[feed?.forks?.length,tr('项目 Fork','Forks')]];
    const stats=main.querySelector('.live-stats');if(!stats)return;
    stats.replaceChildren(...counts.map(([value,title])=>{
      const n=el('span');n.append(el('b','',String(value??'–')),document.createTextNode(title));return n;
    }));
    main.querySelector('.sourceStamp').textContent=(feed?.status||tr('正在读取 GitHub…','Loading GitHub…'))+tr(' · 最近 100 条',' · latest 100');
    for(const n of main.querySelectorAll('[data-task]')){
      const task=app.tasks.find(t=>t.id===n.dataset.task);
      if(task)n.querySelector('.doing').textContent=taskStatus(app,task);
    }
    const events=main.querySelector('.live-events');
    if(events){
      const links=(feed?.rows||[]).slice(0,4).map(item=>link(item.type+' · '+item.title,'',item.url));
      events.replaceChildren(...links,link(tr('在 GitHub 查看更多 ↗','View on GitHub ↗'),'',app.repo));
    }
  }
  function render(){
    if(dialog.open)dialog.close();
    const active=liveViews.includes(view());syncLanguage(active);
    if(!active){main.replaceChildren();return}
    header();
    if(view()==='live')graph();
    else if(view()==='board')board();
    else preview();
    paint();
  }
  language();
  window.addEventListener('plan:activity',e=>{if(e.detail===activeApp)paint()});
  for(const ev of ['plan:view','plan:project'])window.addEventListener(ev,render);
  render();
})();
