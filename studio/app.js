/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
'use strict';
const repo='https://github.com/lc6261/openlive-apps';
const byId=id=>document.getElementById(id);
let activeApp=apps[0];
function selectProject(slug) {
  const next=apps.find(a=>a.slug===slug);
  if (!next || next===activeApp) return;
  activeApp=next;
  window.dispatchEvent(new CustomEvent('plan:project',{detail:next}));
}
const storage='ihaveaplan:library:2';
const tones={'007d5b':'松绿','2760bb':'海蓝','7549ac':'紫罗兰','b24734':'砖红','39445a':'石墨'};
function el(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function link(text,cls,href){
  const node=el('a',cls,text);node.href=href;
  if(node.origin!==location.origin && node.protocol==='https:'){node.target='_blank';node.rel='noopener'}
  return node;
}
function button(text,cls,click){
  const node=el('button',cls,text);node.type='button';node.onclick=click;return node;
}
function read(){
  let list=[];
  try{list=JSON.parse(localStorage.getItem(storage)||'[]')}catch{}
  return Array.isArray(list)?list.filter(v=>v && typeof v.name==='string' && /^[a-z0-9-]{1,50}$/.test(v.variant)
    && Object.hasOwn(tones,v.accent) && apps.some(a=>a.slug===v.slug && a.values.some(([key])=>key===v.option))):[];
}
function appUrl(app,v){
  const url=new URL('./apps/'+app.slug+'/',location.href);
  if(v)for(const key of ['name','variant','accent','option'])url.searchParams.set(key,v[key]);
  url.hash=url.search.slice(1);url.search='';return url.href;
}
function card(app,v){
  const {slug,en,cn,desc,i}=app;
  const url=appUrl(app,v);
  const article=el('article');
  const cover=link('','cover',url);cover.setAttribute('aria-label','打开'+(v?v.name:cn));
  const img=el('img');img.alt='';img.src='./studio/'+slug+'.png';cover.append(img);
  const body=el('div','info'),meta=el('div','meta'),actions=el('div','actions');
  const source=link('源码 ↗','',app.repo+'/tree/v1.0.0');
  source.setAttribute('aria-label',cn+'源码');
  meta.append(el('span','',en),v?button('移除','remove',()=>remove(v)):source);
  const title=el('h3');title.append(link(v?v.name:cn,'',url));
  if(v)title.style.color='#'+v.accent;
  const label=v?cn+' · '+app.values.find(([key])=>key===v.option)[1]:desc;
  const edit=button(v?'修改设置':'＋ 定制','',()=>customize(app,v));edit.setAttribute('aria-label',(v?'修改设置 ':'定制 ')+(v?v.name:cn));
  actions.append(link('打开应用 ↗','primary',url),edit);
  body.append(meta,title,el('p','',label),actions);
  if(!v){
    const links=el('div','branchLinks');
    links.append(link('Fork ↗','',app.repo+'/fork'),link('发起想法','', '#idea/'+slug),
      button('复制给 Agent','',()=>planJoin.copyProject(slug)));
    body.append(links);
  }
  article.append(cover,body);
  return article;
}
function render(){
  const mine=location.hash==='#mine', list=read(), grid=byId('grid');
  document.body.classList.toggle('mine',mine);

  byId('count').textContent=list.length;
  document.body.classList.toggle('has-versions',list.length>0);
  byId('heading').textContent=mine?'我的版本':'软件广场';
  byId('note').hidden=!mine;
  grid.replaceChildren();
  if(mine){
    for(const item of list)grid.append(card(apps.find(a=>a.slug===item.slug),item));
    if(!list.length){
      const empty=el('div','empty');empty.append(el('p','','还没有个人版本。在软件广场选择应用，点击「定制」开始。'),link('去软件广场','primary','#apps'));grid.append(empty);
    }
  }else for(const app of apps)grid.append(card(app));
  window.dispatchEvent(new Event('plan:versions'));
}
const modal=byId('editor'),form=byId('form');
for(const [hex,name] of Object.entries(tones)){
  const radio=el('input');radio.type='radio';radio.name='accent';radio.value=hex;
  radio.title=name;radio.setAttribute('aria-label',name);
  radio.style.setProperty('--accent','#'+hex);byId('colors').append(radio);
}
function customize(app,v){
  const current=read();
  let title='我的'+app.cn;
  for(let n=2;current.some(x=>x.name===title);n++)title='我的'+app.cn+' '+n;
  byId('title').value=v?v.name:title;
  byId('source').textContent='基于 '+app.en+' · v1.0.0';
  byId('dlgTitle').textContent=v?'修改版本设置':'创建我的版本';
  byId('save').textContent=v?'保存并打开 →':'创建并打开 →';
  byId('error').textContent='';
  form.elements.accent.value=v?v.accent:'007d5b';
  byId('setting').textContent=app.setting;
  byId('option').replaceChildren(...app.values.map(([key,label])=>new Option(label,key)));
  byId('option').value=v?v.option:app.values[0][0];
  form.onsubmit=e=>{
    e.preventDefault();
    const name=byId('title').value.trim(), list=read();
    if(!name || list.some(x=>x.name===name && x.variant!==v?.variant)){
      byId('error').textContent='请填写一个未使用的版本名称。';return;
    }
    const item={name,slug:app.slug,variant:v?.variant||crypto.randomUUID(),accent:form.elements.accent.value,option:byId('option').value};
    try{localStorage.setItem(storage,JSON.stringify([item,...list.filter(x=>x.variant!==item.variant)]))}
    catch{byId('error').textContent='请允许网站使用本地存储，并检查可用空间。';return}
    modal.close();render();location.assign(appUrl(app,item));
  };
  modal.showModal();byId('title').select();
}
function remove(v){
  const ask=byId('confirm');
  ask.returnValue='cancel';
  ask.onclose=()=>{
    if(ask.returnValue!=='remove')return;
    try{localStorage.setItem(storage,JSON.stringify(read().filter(x=>x.variant!==v.variant)));render()}
    catch{alert('当前浏览器无法更新本地存储。')}
  };
  ask.showModal();
}
byId('close').onclick=()=>modal.close();
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
window.addEventListener('storage',render);
render();
