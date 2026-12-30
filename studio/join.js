/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
'use strict';
const planJoin = (() => {
  const select=byId('joinProject'), field=byId('joinTask'), download=byId('downloadJoin');
  let dismiss, blobURL;
  const inputs=new Map();
  function show(message) {
    const notice=byId('joinNotice');
    notice.textContent=message; notice.hidden=false;
    clearTimeout(dismiss);
    dismiss=setTimeout(()=>{notice.hidden=true},3200);
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      show('已复制。粘贴给编程 Agent 即可开始。');
    } catch {
      const area=byId('manualCopy');
      area.value=text;
      byId('copyDialog').showModal();
      area.focus(); area.select();
    }
  }
  for(const app of apps) select.add(new Option(app.cn+' · '+app.en,app.slug));
  function currentText(){return developmentGuide(activeApp,'',field.value.trim())}
  function update(){
    const a=activeApp;
    select.value=a.slug;
    field.value=inputs.get(a.slug)||'';
    if(blobURL)URL.revokeObjectURL(blobURL);
    blobURL=URL.createObjectURL(new Blob(['\uFEFF',currentText()],{type:'text/plain;charset=utf-8'}));
    download.href=blobURL;
    download.download=a.slug+'-join.txt';
    byId('projectGuide').href='./studio/'+a.slug+'.txt';
    for(const [id,path] of Object.entries({repoRelease:'/releases/tag/v1.0.0',repoFork:'/fork',repoPulls:'/pulls',repoIssues:'/issues',repoTasks:'/blob/main/tasks.json'})){
      byId(id).href=a.repo+path;
    }
    byId('repoIdea').href='#idea/'+a.slug;
  }
  select.onchange=()=>selectProject(select.value);
  field.oninput=()=>{
    inputs.set(activeApp.slug,field.value);
    update();
  };
  byId('copyJoin').onclick=()=>copy(currentText());
  byId('copyIdea').onclick=()=>{
    const subject=byId('subject').value.trim(), why=byId('why').value.trim(), done=byId('done').value.trim();
    if(!subject&&!why){
      byId('ideaStatus').textContent='请先写下要实现的功能。';
      byId('subject').focus();
      return;
    }
    const request=[subject,why&&'使用场景　'+why,done&&'验收方式　'+done].filter(Boolean).join('\n');
    const app=apps.find(a=>a.slug===byId('scope').value);
    if(app) copy(developmentGuide(app,'',request));
    else copy('请在新的本地目录独立实现下面的新应用，补齐测试并交付本地代码，不要改动已有项目或自行发布。\n'+request);
  };
  byId('copyDialog').onclose=()=>{byId('manualCopy').value=''};
  window.addEventListener('plan:project',update);
  update();
  return {copyProject:(slug,id='')=>copy(developmentGuide(apps.find(a=>a.slug===slug),id))};
})();
