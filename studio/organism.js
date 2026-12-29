/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
(() => {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const make=(tag,attrs={},text='')=>{
    const n=document.createElementNS(ns,tag);
    for(const [key,v] of Object.entries(attrs))n.setAttribute(key,v);
    n.textContent=text;
    return n;
  };
  const themes=[
    ['circuits',182,64,'#c38322'],['proof',455,67,'#4679b0'],
    ['algebraic',546,164,'#258778'],['geometric',453,262,'#8e60a8'],
    ['meta',179,260,'#c05238'],['derand',89,162,'#7a8735']
  ];
  const names={
    'pathforge':['网格引擎','路径算法','迷宫生成','交互画布','性能测试','样式质检'],
    'pulse-kanban':['状态管理','拖拽看板','任务编辑','筛选搜索','统计分析','设计系统'],
    'pixel-synth':['音频引擎','节拍编排','合成控制','示波器','预设测试','界面主题'],
    'inkflow-md':['语法解析','双栏编辑','大纲导航','文稿导出','内容检查','排版样式']
  };
  const scene=byId('scene'), host=byId('network'), signal=byId('signal');
  for(const app of apps)scene.add(new Option(app.en,app.slug));
  scene.value='pathforge';
  let map=[], live=null, selected=-1, stopped=false, timer, controller, visible=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const graph=make('svg',{viewBox:'0 0 636 324',role:'group','aria-label':'演示工作组与模块检查节点'});
  host.append(graph);
  const lines=make('g'), nodes=make('g');
  graph.append(lines,nodes);
  for(let i=0;i<4;i++){
    lines.append(make('ellipse',{cx:318,cy:162,rx:132+i*42,ry:62+i*26,fill:'none',stroke:'#ddd9cb','stroke-dasharray':'1 6','stroke-linecap':'round'}));
  }
  const groups=[];
  function addButton(x,y,id){
    const g=make('g',{transform:'translate('+x+' '+y+')',role:'button',tabindex:0,'aria-label':'检查节点'});
    const activate=()=>{
      selected=id;
      inspect();
      if(location.hash!=='#live')location.hash='live';
    };
    g.addEventListener('click',activate);
    g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});
    nodes.append(g);return g;
  }
  function dot(x,y,r,color,attrs={}){
    return make('circle',{cx:x,cy:y,r,fill:color,...attrs});
  }
  function arc(d,color,index,secondary=false){
    const path=make('path',{d,stroke:color,'stroke-width':secondary?1:1.6,'stroke-opacity':secondary ? 0.28 : 0.56,fill:'none'});
    if(secondary)path.setAttribute('stroke-dasharray','3 5');
    lines.append(path);
    for(let j=0;j<(secondary?1:3);j++){
      const particle=dot(0,0,secondary?2.7:4-j,color,{opacity:1-j*.28});
      particle.append(make('animateMotion',{path:d,dur:(2.6+index*.23+(secondary?3:0))+'s',begin:(j*.085-index*1.3)+'s',repeatCount:'indefinite'}));
      lines.append(particle);
    }
  }
  for(const [i,[slot,x,y,color]] of themes.entries()){
    const [,nx,ny]=themes[(i+1)%6];
    arc('M'+x+' '+y+' Q'+((318+x)/2+(162-y)*.38)+' '+((162+y)/2+(x-318)*.31)+' 318 162',color,i);
    arc('M'+x+' '+y+' Q'+((x+nx+318)/3)+' '+((y+ny+162)/3)+' '+nx+' '+ny,color,i,true);
    const g=addButton(x,y,i);
    const ring=dot(0,0,45,color,{'fill-opacity':'.055',stroke:color,'stroke-opacity':'.32','stroke-dasharray':'2 4',class:'ring'});
    g.append(ring,dot(0,0,33,'none',{stroke:color,'stroke-opacity':'.25'}));
    const orbit=make('g');
    orbit.append(make('animateTransform',{attributeName:'transform',type:'rotate',from:'0',to:i%2?'360':'-360',dur:(38+i*5)+'s',repeatCount:'indefinite'}));
    for(let k=0;k<23;k++){
      const a=(k*2.4+i)*1.01, r=26+(k*17%26);
      orbit.append(dot(Math.cos(a)*r,Math.sin(a)*r,k%7===2?3.6:1.1+(k%3)*.4,color,{opacity:k%2 ? 0.41 : 0.72}));
    }
    const group=make('g');
    const label=make('text',{x:0,y:i===0||i===1?-47:57,fill:color,class:'nodeLabel','text-anchor':'middle'});
    const orbitLayer=make('g',{transform:'translate('+x+' '+y+')','pointer-events':'none','aria-hidden':'true'});
    orbitLayer.append(orbit);
    lines.append(orbitLayer);
    g.append(dot(0,0,56,'transparent'),dot(0,0,17,'#fffef9',{stroke:color,'stroke-width':1.5}),group,label);
    groups.push({g,group,slot,color,label});
  }
  const gate=addButton(318,162,-1);
  gate.setAttribute('aria-label','查看模块检查进度');
  gate.append(dot(0,0,59,'#f8f6ef',{stroke:'#b1beb0','stroke-dasharray':'3 5',class:'ring'}),
    dot(0,0,50,'#183c31',{stroke:'#d1dfcf','stroke-width':5}),
    make('text',{x:0,y:-5,'text-anchor':'middle',fill:'#d6ecbe','font-size':14,'font-weight':700,'letter-spacing':1},'CHECK'),
    make('text',{x:0,y:22,'text-anchor':'middle',fill:'white','font-size':23,'font-weight':600,id:'checked'},'—'));
  const time=value=>{
    const date=new Date(value);
    return Number.isFinite(date.getTime())?date.toLocaleTimeString('zh-CN',{hour12:false}):'';
  };
  function inspect(){
    const panel=byId('seat'), units=map.flatMap(p=>p.units);
    const total=units.filter(u=>u.status==='checked').length;
    const status=units.length?total+' / '+units.length:'—';
    byId('checked').textContent=status;
    byId('progress').textContent=units.length?status+' 已通过':'';
    gate.setAttribute('aria-pressed',String(selected===-1));
    for(const [i,{g,group,slot,color,label}] of groups.entries()){
      const agents=live?.seats.filter(a=>a.slot===slot)||[];
      label.textContent=names[scene.value][i];
      g.setAttribute('aria-label','查看'+label.textContent+'分工');
      g.setAttribute('aria-pressed',String(i===selected));
      const count=Math.min(agents.length,5);
      group.replaceChildren();
      if(!count)group.append(dot(0,0,6,color));
      for(let j=0;j<count;j++){
        const r=count>1?8:0,t=j*Math.PI*2/count;
        group.append(dot(r*Math.cos(t),r*Math.sin(t),count>1?4.6:8,color,{opacity:agents[j].active?1:.48}));
      }
    }
    panel.replaceChildren();
    if(selected<0){
      panel.append(el('b','','模块检查'),el('p','',units.length?total+' 个模块通过，共 '+units.length+' 个。选择周围的彩色节点，查看各组负责的任务。':'等待演示项目数据。'));
    }else{
      const {slot,label}=groups[selected];
      const seats=live?.seats.filter(a=>a.slot===slot)||[];
      panel.append(el('b','',label.textContent));
      const verbs={idle:'待命',checking:'检查',coding:'编写',reviewing:'审核',testing:'测试',writing:'编写'};
      for(const a of seats){
        const work=a.current_activity||{};
        panel.append(el('p','',a.name+' · '+(verbs[work.verb]||work.verb||'待命')+' '+(work.target||'')));
      }
      if(!seats.length)panel.append(el('p','','暂未收到分工信息。'));
    }
    const row=(a,b)=>{const node=el('div','msg');node.append(el('small','',a),el('span','',b));return node};
    const msgs=live?.messages?.slice(0,6)||[];
    byId('messages').replaceChildren(...msgs.map(m=>row(time(m.at)+' · '+(m.from_name||m.from||'OpenLive'),m.text)));
    if(!msgs.length)byId('messages').append(el('p','','暂无模拟消息。'));
    const filtered=selected<0?units:map.find(p=>p.slot===groups[selected].slot)?.units||[];
    byId('units').replaceChildren(...filtered.map(u=>row((u.status==='checked'?'✓ 已通过':'○ 待通过')+' · '+u.id,u.title)));
    if(!filtered.length)byId('units').append(el('p','','当前节点暂无模块。'));
    if(selected>=0)byId('units').append(button('显示全部模块','',()=>{selected=-1;inspect()}));
  }
  function active(){return visible&&!stopped&&!document.hidden&&!byId('explore').hidden}
  function motionState(){
    if(!active()||motion.matches)graph.pauseAnimations();
    else graph.unpauseAnimations();
  }
  function refresh(){
    clearTimeout(timer);
    controller?.abort();
    motionState();
    if(!active())return;
    if(!['ihaveaplan.live','www.ihaveaplan.live'].includes(location.hostname)){
      signal.textContent='分工示意 · 实时模拟请访问 ihaveaplan.live';
      return;
    }
    const request=new AbortController();controller=request;
    const timeout=setTimeout(()=>request.abort(),9000);
    const data=async kind=>{
      const path='/openlive/api/data/'+scene.value+'/'+kind+'.json';
      const response=await fetch(path,{signal:request.signal,credentials:'omit',cache:'no-store'});
      if(!response.ok||!response.headers.get('Content-Type')?.includes('json'))throw Error('Unavailable');
      return response.json();
    };
    Promise.all([data('live'),data('map')]).then(([l,m])=>{
      if(controller!==request)return;
      if(!Array.isArray(l.seats)||!Array.isArray(m.programs))throw Error('Bad data');
      live=l;map=m.programs;
      inspect();
      signal.textContent='演示数据 · '+l.seats.length+' 个角色 · '+time(l.at);
    }).catch(()=>{
      if(controller!==request||!active())return;
      signal.textContent=live?'连接中断 · 保留上次演示':'演示暂不可用 · 分工示意';
    }).finally(()=>{
      clearTimeout(timeout);
      if(controller===request&&active())timer=setTimeout(refresh,location.hash==='#live'?10000:30000);
    });
  }
  function setPaused(value){
    stopped=value;
    const b=byId('pause');
    b.title=stopped?'继续演示':'暂停演示';
    b.setAttribute('aria-label',b.title);
    b.textContent=stopped?'▶':'Ⅱ';
    if(stopped)signal.textContent='演示已暂停';
    else if(!live)signal.textContent='正在连接 OpenLive 演示…';
    refresh();
  }
  scene.onchange=()=>{
    selected=-1;live=null;map=[];
    byId('tryApp').href='./apps/'+scene.value+'/';
    inspect();setPaused(false);
  };
  byId('pause').onclick=()=>setPaused(!stopped);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('plan:view',refresh);
  motion.addEventListener('change',motionState);
  new IntersectionObserver(([entry])=>{
    if(visible!==entry.isIntersecting){visible=entry.isIntersecting;refresh()}
  }).observe(host);
  inspect();refresh();
})();
