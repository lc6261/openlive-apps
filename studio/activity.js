/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
'use strict';
const projectFeed=(()=>{
  function parseCommits(app, items) {
    return items.filter(c=>/^[a-f0-9]{40}$/i.test(c.sha)).map(c=>({
      title:c.commit.message.split('\n')[0],date:c.commit.committer.date,type:'提交',url:app.repo+'/commit/'+c.sha
    }));
  }
  function parseRequests(app, items, kind) {
    return items.filter(r=>Number.isSafeInteger(r.number)&&(kind==='pull'||!r.pull_request)).map(r=>({
      title:r.title,date:r.created_at,type:kind==='pull'?'PR':'议题',url:app.repo+'/'+kind+'/'+r.number,
      number:r.number,id:/^\[task:([a-z0-9-]+)\]/.exec(r.title)?.[1]||/^agent\/([a-z0-9-]+)\//.exec(r.head?.ref||'')?.[1],
      merged:Boolean(r.merged_at),open:r.state==='open'
    }));
  }
  function parseForks(items){
    return items.filter(f=>/^[\w-]+$/.test(f.owner?.login)&&/^[\w.-]+$/.test(f.name)&&!/^\.+$/.test(f.name)).map(f=>({
      title:f.owner.login+'/'+f.name,date:f.created_at,type:'Fork',url:'https://github.com/'+f.owner.login+'/'+f.name
    }));
  }
  function draw(){
    const app=activeApp, feed=app.feed;
    const list=byId('feed');
    byId('refreshFeed').disabled=!!app.loading;
    byId('feedStatus').textContent=app.loading?'正在同步 GitHub…':feed?.status||'正在连接…';
    list.replaceChildren();
    if(!feed?.rows?.length) {
      list.append(link(app.cn+' · 浏览仓库动态 ↗','eventRowSimple',app.repo+'/commits/main/'));
      return;
    }
    for(const item of feed.rows){
      const row=link('','eventRow',item.url);
      row.append(el('span','eventDot'),el('span','eventType',item.type),el('span','eventTitle',item.title),
        el('time','eventDate',new Date(item.date).toLocaleString('zh-CN',{hour12:false})));
      list.append(row);
    }
  }
  async function sync(app,force=false){
    if(app.loading||(!force&&app.feed&&Date.now()-app.feed.updated<120000))return;
    app.loading=true;
    if(app===activeApp)draw();
    const dates=[];
    const queries={commits:'per_page=12',issues:'state=all&per_page=12',forks:'sort=newest&per_page=100',pulls:'state=all&per_page=100'};
    const get=async key=>{
      const path=official?'/studio/github/'+app.slug+'/'+key:
        'https://api.github.com/repos/lc6261/'+app.slug+'/'+key+'?'+queries[key];
      try{
        const res=await fetch(path,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(12000)});
        if(!res.ok)return;
        const items=await res.json();
        if(!Array.isArray(items))return;
        const when=Date.parse(res.headers.get('X-Feed-As-Of'));
        if(Number.isFinite(when))dates.push(when);
        return key==='commits'?parseCommits(app,items):key==='forks'?parseForks(items):parseRequests(app,items,key==='pulls'?'pull':'issues');
      }catch{return}
    };
    const [commits,issues,forks,pulls]=await Promise.all(Object.keys(queries).map(get));
    const fresh=[commits,issues,forks,pulls].filter(Boolean).length;
    const status=(fresh===4?'GitHub 快照':fresh?'部分动态暂不可用':'GitHub 暂不可用')+
      (dates.length?' · '+new Date(Math.min(...dates)).toLocaleString('zh-CN',{hour12:false}):'');
    const feed={updated:Date.now(),status,commits,issues,forks,pulls};
    if(!fresh&&app.feed?.rows?.length){
      app.feed.status='连接中断 · 保留上次快照';
    }else{
      feed.rows=[commits,issues,forks,pulls].filter(Boolean).flat().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,12);
      app.feed=feed;
    }
    app.loading=false;
    if(app===activeApp)draw();
    window.dispatchEvent(new CustomEvent('plan:activity',{detail:app}));
  }
  function refresh(){
    if(document.hidden)return;
    const view=document.body.dataset.view;
    if(view==='tree') apps.forEach(a=>sync(a));
    if(['live','activity','board'].includes(view)){draw();sync(activeApp)}
  }
  function requestFor(app,task){
    return app.feed?.pulls?.find(pr=>pr.id===task.id&&(pr.open||pr.merged));
  }
  byId('refreshFeed').onclick=()=>sync(activeApp,true);
  for(const event of ['plan:view','plan:project'])window.addEventListener(event,refresh);
  document.addEventListener('visibilitychange',refresh);
  setInterval(refresh,150000);
  refresh();
  return {requestFor};
})();
