/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
(() => {
  'use strict';
  const store='ihaveaplan:drafts:1';
  const get=byId;
  let forkList=[], activeId=null, current='';
  const appBySlug=slug=>apps.find(app=>app.slug===slug);
  function drafts(){
    try{
      const data=JSON.parse(localStorage.getItem(store)||'[]');
      return Array.isArray(data)?data.filter(d=>d&&typeof d.id==='string'&&typeof d.title==='string'
        &&typeof d.why==='string'&&typeof d.done==='string'&&(d.scope==='new'||appBySlug(d.scope))):[];
    }catch{return []}
  }
  function keep(draft){
    try{
      const id=activeId||crypto.randomUUID();
      localStorage.setItem(store,JSON.stringify([{...draft,id},...drafts().filter(d=>d.id!==id)]));
      activeId=id;
      get('ideaStatus').textContent='已保存。在「我的版本」里可以继续编辑。';
    }catch{get('ideaStatus').textContent='草稿保存失败。请检查浏览器的存储权限。'}
  }
  function draftList(){
    const list=drafts(), host=get('draftList');
    get('drafts').hidden=current!=='mine'||!list.length;
    host.replaceChildren();
    for(const draft of list){
      const row=el('div','draft');
      const open=link(draft.title,'','#idea/draft/'+encodeURIComponent(draft.id));
      row.append(open,button('删除草稿','remove',()=>{
        if(!confirm('删除本机的这份想法草稿？'))return;
        try{
          localStorage.setItem(store,JSON.stringify(drafts().filter(d=>d.id!==draft.id)));
          draftList();
        }catch{alert('无法更新浏览器存储。')}
      }));
      host.append(row);
    }
  }
  function initIdea(parts){
    const draft=parts[1]==='draft'?drafts().find(d=>encodeURIComponent(d.id)===parts[2]):null;
    activeId=draft?.id||null;
    get('subject').value=draft?.title||'';
    get('why').value=draft?.why||'';
    get('done').value=draft?.done||'';
    get('scope').value=draft?.scope||appBySlug(parts[1])?.slug||'new';
    get('ideaStatus').textContent=parts[1]==='draft'&&!draft?'没有找到这份本地草稿。':'';
    if(!draft && get('subject').value)get('why').focus({preventScroll:true});
  }
  for(const app of apps)get('scope').add(new Option(app.cn,app.slug));
  function proposal(){
    return {scope:get('scope').value,title:get('subject').value.trim(),why:get('why').value.trim(),done:get('done').value.trim()};
  }
  get('saveDraft').onclick=()=>{
    const draft=proposal();
    if(!draft.title){get('ideaStatus').textContent='请先写下想法的标题。';get('subject').focus();return}
    keep(draft);
  };
  get('ideaForm').onsubmit=e=>{
    e.preventDefault();
    const draft=proposal();
    if(!draft.title||!draft.why){get('ideaStatus').textContent='请填写标题和想解决的问题。';return}
    const name=appBySlug(draft.scope)?.cn||'新软件';
    const next=new URL(repo+'/issues/new');
    next.searchParams.set('title','['+name+'] '+draft.title);
    next.searchParams.set('body','## 使用场景与需求\n'+draft.why+(draft.done?'\n\n## 验收方式\n'+draft.done:''));
    window.open(next.href,'_blank','noopener,noreferrer');
    get('ideaStatus').textContent='请在 GitHub 中确认提交。此页面会保留你的输入。';
  };
  function tree(){
    const host=get('treeContent'), saved=read();
    const trunk=el('div','trunk');
    trunk.append(link('lc6261 / openlive-apps ↗','',repo),el('small','','公开仓库 · main'));
    host.replaceChildren(trunk);
    const branches=el('ul','branches');
    for(const app of apps){
      const parent=el('li','branch');
      const row=el('div','branchLine');
      row.append(link(app.cn,'',appUrl(app)),el('small','',app.en),button('＋ 定制','',()=>customize(app)));
      parent.append(row);
      const children=el('ul','leaves');
      for(const v of saved.filter(v=>v.slug===app.slug)){
        const leaf=el('li');
        leaf.append(link(v.name,'',appUrl(app,v)),el('small','','本机配置'));
        children.append(leaf);
      }
      if(children.childElementCount)parent.append(children);
      branches.append(parent);
    }
    host.append(branches);
    const forks=el('div','forks');
    forks.append(link('在 GitHub 查看全部 Fork ↗','',repo+'/forks'));
    for(const f of forkList)forks.append(link(f.title,'',f.url));
    host.append(forks);
  }
  // Only the official site provides the public OpenLive demonstration.
  const official=['ihaveaplan.live','www.ihaveaplan.live'].includes(location.hostname);
  const demoViews=['live','preview','board'];
  const titles={live:'实时协作视图',preview:'在线预览',board:'任务看板',mine:'我的版本',
    apps:'软件广场',tree:'版本树',idea:'发起想法',activity:'项目动态'};
  function route(){
    const parts=location.hash.slice(1).split('/');
    current=Object.hasOwn(titles,parts[0])?parts[0]:official?'live':'apps';
    if(!official&&demoViews.includes(current))current='apps';
    const demo=demoViews.includes(current);
    document.body.dataset.view=current;
    get('main').hidden=!demo;
    get('studio').hidden=demo;
    get('just-in').hidden=true;
    get('activityPanel').hidden=current!=='activity';
    document.querySelector('.library').hidden=current!=='apps'&&current!=='mine';
    get('ideaPanel').hidden=current!=='idea';
    get('treePanel').hidden=current!=='tree';
    if(current==='idea')initIdea(parts);
    if(current==='tree')tree();
    draftList();
    for(const a of document.querySelectorAll('.site-nav a, .site-actions a')){
      if(a.hash==='#'+current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    document.title='iHaveAPlan · '+titles[current];
    window.scrollTo(0,0);
    window.dispatchEvent(new CustomEvent('plan:view',{detail:current}));
  }
  window.addEventListener('plan:activity',e=>{forkList=e.detail.forks;if(current==='tree')tree()});
  window.addEventListener('plan:versions',()=>{if(current==='tree')tree();draftList()});
  window.addEventListener('hashchange',route);
  function standalone(){
    document.body.classList.add('standalone');
    for(const a of document.querySelectorAll('.brand, .site-nav a')){
      if(demoViews.includes(a.hash.slice(1)))a.href='https://ihaveaplan.live/'+a.hash;
    }
  }
  async function connect(){
    if(!official)return standalone();
    const styles=['tokens','site','live-organism'].map(name=>new Promise((resolve,reject)=>{
      const css=document.createElement('link');
      css.rel='stylesheet';
      css.href='/openlive/css/'+name+'.css';
      css.onload=resolve;
      css.onerror=reject;
      document.head.insertBefore(css,document.querySelector('link[href*="studio/style.css"]'));
    }));
    try{
      const [live]=await Promise.all([import('./organism.js?v=5'),...styles]);
      live.start();
    }catch{
      get('main').replaceChildren(el('p','','协作视图暂时无法连接。'),
        button('重新加载','btn',()=>location.reload()),link('前往软件广场','btn','#apps'));
    }
  }
  route();
  connect();
})();
