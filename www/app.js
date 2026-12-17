/* ============ 光影训练营 v2 · 四模式十二关 ============ */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 模式 & 关卡配置 ---------- */
  const MODES = {
    p: { name: '人像', prefix: 'p' },
    l: { name: '风景', prefix: 'l' },
    n: { name: '夜景', prefix: 'n' },
    c: { name: '人流', prefix: 'c' }
  };
  // sh 区间用秒 [min,max]；单值 [v,v]；focus 为对焦模式要求
  const LEVELS = {
    p: [
      { id:'p1', name:'窗边人像', desc:'室内弱光，拍出主体锐利、背景微虚的半身人像。',
        params:{ ap:[1.8,2.8], sh:[1/250,1/125], iso:[800,1600] }, expand:true, hi:[] },
      { id:'p2', name:'逆光少女', desc:'大光圈虚化背景，高速快门定格发丝与笑意。',
        params:{ ap:[1.4,2.0], sh:[1/1000,1/500], iso:[100,400] }, expand:true, hi:[] },
      { id:'p3', name:'棚拍定妆', desc:'标准色温还原肤色，精准曝光留住妆容细节。',
        params:{ ap:[2.8,2.8], sh:[1/200,1/200], iso:[400,800], wb:[5000,5600] }, expand:true, hi:[] }
    ],
    l: [
      { id:'l1', name:'山野清晨', desc:'小光圈收进全景深，清晰呈现整片山峦。',
        params:{ ap:[8,11], sh:[1/250,1/125], iso:[100,100] }, expand:false, hi:['ap'] },
      { id:'l2', name:'溪流慢门', desc:'小光圈配合慢快门，让溪水化作轻柔丝绸。',
        params:{ ap:[11,16], sh:[0.25,0.5], iso:[100,100] }, expand:false, hi:['ap','sh'] },
      { id:'l3', name:'日落金山', desc:'日落暖光下，用合适色温记录金色山尖。',
        params:{ ap:[8,8], sh:[1/500,1/250], iso:[100,200], wb:[5500,6500] }, expand:false, hi:['wb'] }
    ],
    n: [
      { id:'n1', name:'都市蓝调', desc:'华灯初上，兼顾进光与手持稳定。',
        params:{ ap:[2.0,2.8], sh:[1/125,1/60], iso:[1600,3200] }, expand:true, hi:[] },
      { id:'n2', name:'静谧街巷', desc:'小光圈长曝光，低 ISO 保住纯净夜色。',
        params:{ ap:[11,16], sh:[0.5,1], iso:[100,100] }, expand:true, hi:[] },
      { id:'n3', name:'车流长曝', desc:'数秒曝光拉出光轨，务必手动对焦避免拉风箱。',
        params:{ ap:[8,8], sh:[2,4], iso:[100,100], focus:'MF' }, expand:true, hi:[] }
    ],
    c: [
      { id:'c1', name:'街头漫步', desc:'稍慢快门让人流有流动感，主体依然可辨。',
        params:{ ap:[1.8,2.4], sh:[1/60,1/30], iso:[400,800] }, expand:true, hi:['sh'] },
      { id:'c2', name:'疾驰瞬间', desc:'极高速快门凝固飞奔的身影，背景留一点虚化。',
        params:{ ap:[2.8,4], sh:[1/2000,1/1000], iso:[400,1600] }, expand:true, hi:['sh'] },
      { id:'c3', name:'人群追踪', desc:'用连续自动对焦锁定移动主体，快速快门定格。',
        params:{ ap:[1.4,2.0], sh:[1/250,1/250], iso:[800,1600], focus:'AF-C' }, expand:true, hi:['sh'] }
    ]
  };
  const PL = { ap:'光圈', sh:'快门', iso:'ISO', wb:'色温', focus:'对焦' };
  const ALL = ['ap','sh','iso','wb','focus'];

  /* ---------- AI 构图指引：源自人像构图课视频的 8 种方法 ---------- */
  const COMPOSITIONS = {
    grid:  { name:'九宫格构图', icon:'⊞',
      tip:'远景把人物放在四个交点，用环境讲故事；中景放三分线，给视线留延伸空间；近景把眼睛放在上方焦点，突出情绪。',
      points:['远景：人物放在四个相交点，环境衬托故事感','中景：人物放在三分线，留出视线延伸空间','近景：眼睛放在上方焦点/线，突出神态'] },
    center:{ name:'居中构图', icon:'⊕',
      tip:'把人物放在画面正中，是最基础的构图方式，能快速突出主体，让观众第一眼就聚焦在人物身上。',
      points:['人物放在画面中间位置','快速突出主体，观众第一眼聚焦'] },
    diag:  { name:'对角线构图', icon:'╱',
      tip:'让人物沿环境中的对角线元素铺开，打破画面呆板、增强视觉张力；人物本身也可以当作对角线。',
      points:['把人物放在环境的对角线元素上','人物本身也可当对角线，增强张力'] },
    lead:  { name:'引导线构图', icon:'⇢',
      tip:'利用画面中的道路、栏杆、光影等线条，把观众视线引向人物，主体自然突出。',
      points:['找出场景中的线条元素','让线条汇聚并指向人物'] },
    fore:  { name:'前景构图', icon:'▤',
      tip:'在人物前方加入元素，形成前景、中景、后景的层次，让照片更有空间感和氛围感。',
      points:['在人物前方加入前景元素','形成前中后三层，增加空间感与氛围感'] },
    sym:   { name:'对称构图', icon:'⇆',
      tip:'利用画面里的左右或上下对称，拍出镜像般的感觉，画面稳定而庄重。',
      points:['寻找左右或上下对称的场景','利用对称拍出镜像感'] },
    frame: { name:'框架构图', icon:'▣',
      tip:'利用门窗、拱廊、树枝等场景框架把人物框起来，既突出主体，又增加画面层次。',
      points:['寻找门窗、拱廊等天然画框','把人物框起来，突出主体并增加层次'] },
    tri:   { name:'三角形构图', icon:'△',
      tip:'通过人物姿态或多个元素形成三角结构，让画面更稳定、更有力量感。',
      points:['用人物姿态形成三角结构','多个元素构成三角，画面更稳定'] }
  };
  const LEVEL_COMP = {
    p1:'grid', p2:'grid', p3:'center',
    l1:'grid', l2:'lead',  l3:'sym',
    n1:'frame',n2:'lead',  n3:'diag',
    c1:'fore', c2:'tri',   c3:'center'
  };

  /* ---------- 滑块 → 物理值 ---------- */
  const apF = t => 1.4 * Math.pow(2, 3.5*t);
  const shSec = t => 0.0005 * Math.pow(8000, t);
  const isoN = t => Math.round(100 * Math.pow(128, t) / 10) * 10;
  const wbK = t => Math.round((2000 + 6000*t) / 50) * 50;
  const apInv = f => Math.log(f/1.4) / Math.LN2 / 3.5;
  const shInv = s => Math.log(s/0.0005) / Math.log(8000);
  const isoInv = v => Math.log(v/100) / Math.log(128);
  const wbInv = k => (k-2000)/6000;
  const F_STOPS = [1.4,2,2.8,4,5.6,8,11,16];
  function fmtF(f){ for(const s of F_STOPS) if(Math.abs(f-s)<=0.04) return 'f/'+s; return 'f/'+f.toFixed(1); }
  function fmtShutter(sec){
    if(sec>=1) return (Math.abs(sec-Math.round(sec))<0.05?Math.round(sec):sec.toFixed(1))+'s';
    return '1/'+Math.round(1/sec)+'s';
  }
  function fmtRange(r,key){
    if(!r) return '—';
    const f = key==='ap'?fmtF : key==='sh'?fmtShutter : key==='wb'?(v=>Math.round(v)+'K') : (v=>String(Math.round(v)));
    return r[0]===r[1] ? f(r[0]) : f(r[0])+'–'+f(r[1]);
  }

  /* ---------- 图库 ---------- */
  let LIB = window.__GY_LIB__ || null;
  function nearestSample(prefix, ftr){
    const list = LIB && LIB[prefix];
    if(!list || !list.length) return prefix+'01';
    let best=list[0], bd=Infinity;
    for(const s of list){
      const d=(ftr.b-s.b)**2*1.3+(ftr.bg-s.bg)**2*0.8+(ftr.sh-s.sh)**2*1.6+(ftr.n-s.n)**2*1.4;
      if(d<bd){ bd=d; best=s; }
    }
    return best.id;
  }
  function getFeatures(v){
    const ev = -2*Math.log(v.f/2.8)/Math.LN2 + Math.log(v.sec*125)/Math.LN2 + Math.log(v.iso/800)/Math.LN2;
    const b = clamp(0.55+ev*0.10, 0.06, 1);
    const isoStop = clamp(Math.log(v.iso/100)/Math.LN2/7, 0, 1);
    let n = clamp(0.04+0.9*isoStop*isoStop, 0, 1);
    if(ev<-2) n = clamp(n+(-2-ev)*0.05, 0, 1);
    const shake = clamp((v.sec-1/30)/(4-1/30), 0, 1);
    const bg = clamp(0.98-0.9*v.apT, 0.05, 0.98);
    const tint = clamp((v.K-3500)/3000, -1, 1);
    const focusSoft = v.focus==='MF' ? 0.55 : v.focus==='AF-C' ? 0.18 : 0;
    return { b, n, bg, sh:clamp(1-shake*0.9-focusSoft,0.05,1), tint, ev, shake, focusSoft };
  }

  /* ---------- 评分：每项20，全中+10 ---------- */
  function inRange(val, range, key){
    if(!range) return true;
    const [a,b]=range;
    if(a===b){
      const tol = key==='sh' ? Math.max(a*0.06,0.0002) : Math.abs(a)*0.04;
      return val>=a-tol && val<=a+tol;
    }
    const lo = key==='sh' ? a*0.94 : a*0.97;
    const hi = key==='sh' ? b*1.06 : b*1.03;
    return val>=Math.min(a,lo) && val<=Math.max(b,hi);
  }
  function evaluate(level, v){
    const P=level.params;
    const actual={ ap:v.f, sh:v.sec, iso:v.iso, wb:v.K, focus:v.focus };
    const keys=['ap','sh','iso','wb','focus'].filter(k=>P[k]!==undefined);
    const hits={}, misses=[];
    keys.forEach(k=>{
      // focus 要求是对焦模式字符串（如 'MF'），走等值比较；其余为数值区间
      const ok = k==='focus' ? actual.focus===P.focus : inRange(actual[k],P[k],k);
      hits[k]=ok; if(!ok) misses.push(k);
    });
    const perfect = misses.length===0;
    const score = keys.filter(k=>hits[k]).length*20 + (perfect?10:0);
    const notes=[];
    const longExposure = P.sh && P.sh[1] > 1/15; // 目标本身就需要长曝光的关卡不提示三脚架
    if(v.sec>1/15 && !longExposure) notes.push({ text:'快门太慢，需要三脚架' });
    if(v.iso>6400) notes.push({ text:'ISO 过高，噪点会毁片' });
    if(current.mode==='n' && P.focus==='MF' && v.focus!=='MF') notes.push({ text:'暗处对焦会拉风箱，需切 MF' });
    return { score, hits, misses, keys, perfect, notes };
  }
  function buildReview(r, level){
    if(r.perfect) return { title:'完美曝光', text:'这张可以交片了——各项参数都踩在点上，画面干净到位。', correct:null };
    const P=level.params;
    const fix = r.misses.map(k=>PARAM_LABEL[k]+' 调到 '+fmtRange(P[k],k));
    let text = '方向对了，但 '+r.misses.map(k=>PARAM_LABEL[k]).join('、')+' 没控住。';
    if(r.notes.length) text += ' 另外：'+r.notes.map(n=>n.text).join('；')+'。';
    return { title:'再调一调', text, correct:fix.join('，')+'。' };
  }
  const PARAM_LABEL = { ap:'光圈', sh:'快门', iso:'ISO', wb:'色温', focus:'对焦' };
  const ALL_PARAMS = ['ap','sh','iso','wb','focus'];

  /* ---------- 本地进度 ---------- */
  const K_SCORES='gy2_scores', K_MISS='gy2_miss', K_WM='gy2_watermark', K_FIRSTTIP='gy2_firsttip';
  function loadJSON(k,fb){ try{ const v=localStorage.getItem(k); return v===null?fb:(JSON.parse(v)??fb); }catch(e){ return fb; } }
  function saveJSON(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  let wmOn=loadJSON(K_WM,true);         // 成片水印开关，默认开
  let firstTipDone=loadJSON(K_FIRSTTIP,false); // 首次操作引导是否已展示
  function wmEnabled(){ return wmOn!==false; }
  let scores=loadJSON(K_SCORES,{});
  let missCount=loadJSON(K_MISS,{ ap:0,sh:0,iso:0,wb:0,focus:0 });
  function bestOf(id){ return scores[id]||0; }
  function passed(id){ return bestOf(id)>=70; }
  function unlocked(mode,i){ return i===0 || passed(LEVELS[mode][i-1].id); }
  function modeProgress(m){ return LEVELS[m].filter(l=>passed(l.id)).length; }
  function allClear(m){ return modeProgress(m)===3; }
  function commitResult(level,r){
    if(r.score>bestOf(level.id)){ scores[level.id]=r.score; saveJSON(K_SCORES,scores); }
    r.misses.forEach(k=>{ missCount[k]=(missCount[k]||0)+1; });
    saveJSON(K_MISS,missCount);
  }

  const current = { mode:'p', levelIdx:0, level:null };
  function go(page){
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    $('page-'+page).classList.add('active');
    const sc=document.querySelector('#page-'+page+' .scroll-body');
    if(sc) sc.scrollTop=0;
  }

  /* ---------- 首页 ---------- */
  function renderHome(){
    Object.keys(MODES).forEach(m=>{
      const prog=modeProgress(m), done=allClear(m), card=$('mode-'+m);
      card.classList.toggle('all-clear',done);
      const deg=prog/3*360;
      card.querySelector('.progress-ring').style.background=`conic-gradient(var(--orange) ${deg}deg, var(--line) ${deg}deg)`;
      card.querySelector('.ring-num').textContent=prog+'/3';
      card.querySelector('.clear-badge').hidden=!done;
    });
    const box=$('weakList'); box.innerHTML='';
    ALL_PARAMS.slice().sort((a,b)=>(missCount[b]||0)-(missCount[a]||0)).slice(0,3).forEach(k=>{
      const n=missCount[k]||0;
      const row=document.createElement('div'); row.className='weak-row';
      row.innerHTML=`<span class="weak-name">${PARAM_LABEL[k]}</span><span class="weak-bar"><i style="width:${Math.min(100,n*12)}%"></i></span><span class="weak-num">${n}次</span>`;
      box.appendChild(row);
    });
  }

  /* ---------- 关卡列表 ---------- */
  function renderLevels(mode){
    current.mode=mode;
    $('levelModeName').textContent=MODES[mode].name;
    const wrap=$('levelList'); wrap.innerHTML='';
    LEVELS[mode].forEach((lv,i)=>{
      const open=unlocked(mode,i), best=bestOf(lv.id), pass=passed(lv.id);
      const el=document.createElement('button');
      el.className='lv-card card'+(open?' clickable':' locked')+(pass?' passed':'');
      el.disabled=!open;
      el.innerHTML=`
        <div class="lv-thumb"><img src="images/${mode}01.jpg" alt=""><span class="lv-no">0${i+1}</span></div>
        <div class="lv-info">
          <div class="lv-name">${lv.name}</div>
          <div class="lv-desc">${lv.desc}</div>
          <div class="lv-meta">${open?(best?`<span class="lv-best">最高 ${best} 分</span>`:'<span class="lv-todo">未挑战</span>'):'<span class="lv-lock">待解锁 · 上一关需 ≥70 分</span>'}</div>
        </div>
        <span class="lv-chevron">${open?'›':'🔒'}</span>`;
      if(open) el.addEventListener('click',()=>{ current.levelIdx=i; openShoot(); });
      wrap.appendChild(el);
    });
  }

  /* ---------- 拍摄页 ---------- */
  const state={ stream:null, camReady:false, openSeq:0, facing:'environment', sample:'', focus:'AF-S', guide:'', gridOn:false, zoom:1 };
  const ZMIN=0.5, ZMAX=5;
  // 统一变换：镜头缩放 + 前置镜像（两者叠加，避免互相覆盖）
  function applyTransform(){
    const z=state.zoom;
    const mirror=state.camReady && state.facing==='user';
    $('previewVideo').style.transform=`scale(${z.toFixed(3)}) scaleX(${mirror?-1:1})`;
    $('previewImg').style.transform=`scale(${z.toFixed(3)})`;
  }
  let zoomTipTimer=0;
  function showZoomTip(){
    const tip=$('zoomTip'); if(!tip) return;
    $('zoomTipVal').textContent=state.zoom.toFixed(1)+'× 数字变焦';
    tip.hidden=false;
    clearTimeout(zoomTipTimer);
    zoomTipTimer=setTimeout(()=>{ tip.hidden=true; },2600);
  }
  function setZoom(z){
    const nz=Math.max(ZMIN,Math.min(ZMAX,z));
    if(Math.abs(nz-state.zoom)<0.001) return;
    state.zoom=nz;
    applyTransform();
    showZoomTip();
  }
  function resetZoom(){ state.zoom=1; applyTransform(); showZoomTip(); }
  $('zoomResetBtn').addEventListener('click',resetZoom);
  // 双指对角张开/闭合 → 镜头拉近/拉远
  function initPinch(){
    const vf=document.querySelector('.viewfinder');
    let startDist=0, startZoom=1, active=false;
    const dist=(t)=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    vf.addEventListener('touchstart',(e)=>{
      if(e.touches.length===2){ e.preventDefault(); active=true; startDist=dist(e.touches); startZoom=state.zoom; }
    },{passive:false});
    vf.addEventListener('touchmove',(e)=>{
      if(!active||e.touches.length!==2) return;
      e.preventDefault();
      if(startDist>0) setZoom(startZoom*(dist(e.touches)/startDist));
    },{passive:false});
    const end=e=>{ if(e.touches.length<2) active=false; };
    vf.addEventListener('touchend',end);
    vf.addEventListener('touchcancel',()=>{ active=false; });
    // 双击画面复位视角（点在按钮/标签/面板上时不触发）
    vf.addEventListener('dblclick',(e)=>{
      if(e.target.closest('button,.vf-tags,.ai-panel,.first-tip,.cam-banner')) return;
      if(state.zoom!==1) resetZoom();
    });
  }
  function shootValues(){
    const a=+$('rngAperture').value/1000, s=+$('rngShutter').value/1000,
          i=+$('rngIso').value/1000, w=+$('rngWb').value/1000;
    return { apT:a, f:apF(a), sec:shSec(s), iso:isoN(i), K:wbK(w), focus:state.focus };
  }
  function applyLook(ft){
    const bright=clamp(1+ft.ev*0.09,0.5,1.6);
    const blur=ft.shake*2.2+ft.focusSoft*4;
    const fl=`brightness(${bright.toFixed(2)}) blur(${blur.toFixed(1)}px)`;
    $('previewVideo').style.filter=fl; $('previewImg').style.filter=fl;
    const bx=$('fxBokeh');
    bx.style.backdropFilter=`blur(${(ft.bg*9).toFixed(1)}px)`;
    bx.style.webkitBackdropFilter=`blur(${(ft.bg*9).toFixed(1)}px)`;
    bx.style.opacity=ft.bg>0.25?'1':'0';
    const wb=$('fxWb');
    if(Math.abs(ft.tint)<0.08) wb.style.opacity='0';
    else{ wb.style.background=ft.tint<0?'rgba(70,140,255,1)':'rgba(255,165,70,1)'; wb.style.opacity=(Math.abs(ft.tint)*0.62).toFixed(2); }
    $('fxNoise').style.opacity=(ft.n*0.35).toFixed(2);
  }
  function setHint(key,ok){
    const el=$('hint-'+key); if(!el) return;
    el.className='param-hint'+(ok===true?' ok':ok===false?' off':'');
    el.textContent=ok===true?'✓ 在区间内':ok===false?'✗ 偏离目标':'本关不考核此项';
  }
  function renderPreview(){
    const lv=current.level; if(!lv) return;
    const v=shootValues(), ft=getFeatures(v);
    const sid=nearestSample(MODES[current.mode].prefix,ft);
    if(sid!==state.sample){ state.sample=sid; $('previewImg').src='images/'+sid+'.jpg'; }
    applyLook(ft);
    $('valAperture').textContent=fmtF(v.f);
    $('valShutter').textContent=fmtShutter(v.sec);
    $('valIso').textContent=String(v.iso);
    $('valWb').textContent=v.K+'K';
    document.querySelectorAll('.focus-opt').forEach(b=>b.classList.toggle('on',b.dataset.focus===state.focus));
    const P=lv.params;
    setHint('ap',P.ap&&inRange(v.f,P.ap,'ap'));
    setHint('sh',P.sh&&inRange(v.sec,P.sh,'sh'));
    setHint('iso',P.iso&&inRange(v.iso,P.iso,'iso'));
    setHint('wb',P.wb&&inRange(v.K,P.wb,'wb'));
    setHint('focus',P.focus?state.focus===P.focus:null);
    $('tagAp').textContent=fmtF(v.f);
    $('tagSh').textContent=fmtShutter(v.sec);
    $('tagIso').textContent=String(v.iso);
    $('tagWb').textContent=v.K+'K';
    $('tagFocus').textContent=state.focus;
  }
  function openShoot(){
    current.level=LEVELS[current.mode][current.levelIdx];
    const lv=current.level, P=lv.params;
    $('shootTitle').textContent=MODES[current.mode].name+' · '+lv.name;
    $('shootDesc').textContent=lv.desc;
    $('rngAperture').value=Math.round(clamp(apInv(P.ap?(P.ap[0]+P.ap[1])/2:4),0,1)*1000);
    $('rngShutter').value=Math.round(clamp(shInv(P.sh?Math.sqrt(P.sh[0]*P.sh[1]):1/125),0,1)*1000);
    $('rngIso').value=Math.round(clamp(isoInv(P.iso?(P.iso[0]+P.iso[1])/2:800),0,1)*1000);
    $('rngWb').value=Math.round(clamp(wbInv(P.wb?(P.wb[0]+P.wb[1])/2:5000),0,1)*1000);
    state.focus='AF-S'; state.sample='';
    document.querySelectorAll('.control-card').forEach(c=>c.classList.remove('highlight'));
    lv.hi.forEach(k=>{ const c=document.querySelector('.control-card[data-param="'+k+'"]'); if(c) c.classList.add('highlight'); });
    $('advancedBody').hidden=!lv.expand;
    $('advancedToggle').setAttribute('aria-expanded',lv.expand?'true':'false');
    $('advancedChevron').textContent=lv.expand?'▾':'▸';
    renderPreview(); showBrief();
  }

  /* ---------- 取景工具：参数标签 / 九宫格 / AI 构图指引 ---------- */
  document.querySelectorAll('.vf-tag').forEach(b=>b.addEventListener('click',()=>{
    const key=b.dataset.jump;
    const card=document.querySelector('.control-card[data-param="'+key+'"]');
    if(!card) return;
    if(card.closest('#advancedBody') && $('advancedBody').hidden){
      $('advancedBody').hidden=false;
      $('advancedToggle').setAttribute('aria-expanded','true');
      $('advancedChevron').textContent='▾';
    }
    document.querySelectorAll('.vf-tag').forEach(x=>x.classList.remove('jumped'));
    document.querySelectorAll('.control-card').forEach(x=>x.classList.remove('highlight'));
    b.classList.add('jumped'); card.classList.add('highlight');
    card.scrollIntoView({behavior:'smooth',block:'center'});
    setTimeout(()=>b.classList.remove('jumped'),1300);
  }));

  function setGrid(on){
    state.gridOn=on;
    $('vfGrid').hidden=!on;
    $('gridBtn').classList.toggle('on',on);
  }
  $('gridBtn').addEventListener('click',()=>setGrid(!state.gridOn));

  function setGuide(key){
    state.guide=key;
    document.querySelectorAll('#guideSvg g[data-guide]').forEach(g=>g.classList.toggle('on',g.dataset.guide===key));
    document.querySelectorAll('.ai-opt').forEach(b=>b.classList.toggle('on',b.dataset.guide===key));
    const c=key?COMPOSITIONS[key]:null;
    const note=$('guideNote');
    if(c){ note.hidden=false; note.textContent=c.name+'：'+c.tip; }
    else note.hidden=true;
    $('aiNote').textContent = c ? (c.name+' · '+c.tip+'\n要点：'+c.points.join('；')) : '选一种构图法，取景画面会立即显示对应辅助线与拍摄要点。';
    if(key==='grid' && !state.gridOn) setGrid(true);
  }
  function initGuide(){
    const box=$('aiGrid'); box.innerHTML='';
    Object.keys(COMPOSITIONS).forEach(k=>{
      const c=COMPOSITIONS[k], b=document.createElement('button');
      b.className='ai-opt'; b.dataset.guide=k;
      b.innerHTML='<i>'+c.icon+'</i><span>'+c.name+'</span>';
      b.addEventListener('click',()=>setGuide(k));
      box.appendChild(b);
    });
  }
  $('aiGuideBtn').addEventListener('click',()=>{ $('aiPanel').hidden=false; });
  $('aiClose').addEventListener('click',()=>{ $('aiPanel').hidden=true; });

  /* ---------- 开场构图任务卡 ---------- */
  function showBrief(){
    $('aiPanel').hidden=true;
    const lv=current.level, key=LEVEL_COMP[lv.id], c=COMPOSITIONS[key];
    $('briefLvName').textContent=MODES[current.mode].name+' · '+lv.name;
    $('briefDesc').textContent=lv.desc;
    $('briefCompIcon').textContent=c.icon;
    $('briefCompName').textContent=c.name;
    const ul=$('briefCompPoints'); ul.innerHTML='';
    c.points.forEach(p=>{ const li=document.createElement('li'); li.textContent=p; ul.appendChild(li); });
    $('briefOverlay').hidden=false;
  }
  $('briefStart').addEventListener('click',()=>{
    $('briefOverlay').hidden=true;
    state.zoom=1; applyTransform(); // 每关从标准视角开始
    setGuide(LEVEL_COMP[current.level.id]); // 指引与关卡目标联动
    go('shoot'); openCamera();
    setTimeout(maybeShowFirstTip,900); // 首次进入给一次操作引导
  });
  ['rngAperture','rngShutter','rngIso','rngWb'].forEach(id=>$(id).addEventListener('input',renderPreview));
  document.querySelectorAll('.focus-opt').forEach(b=>b.addEventListener('click',()=>{ state.focus=b.dataset.focus; renderPreview(); }));
  $('advancedToggle').addEventListener('click',()=>{
    const body=$('advancedBody'), open=body.hidden;
    body.hidden=!open;
    $('advancedToggle').setAttribute('aria-expanded',open?'true':'false');
    $('advancedChevron').textContent=open?'▾':'▸';
  });

  /* ---------- 摄像头（含竞态修复） ---------- */
  function stopCamera(){
    state.openSeq++;
    if(state.stream){ state.stream.getTracks().forEach(t=>t.stop()); state.stream=null; }
    state.camReady=false; $('previewVideo').srcObject=null;
  }
  function setBanner(text,retry,visible){
    $('camBanner').hidden=!visible;
    $('camBannerText').textContent=text;
    $('camRetryBtn').hidden=!retry;
  }
  async function openCamera(mode){
    state.facing=mode||state.facing;
    stopCamera();
    const seq=state.openSeq;
    const flip=$('camFlipBtn'), tog=$('camToggleBtn');
    flip.disabled=true; tog.disabled=true;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      setBanner('浏览器不支持摄像头，已用样片预览，仍可练习。',false,true);
      $('previewVideo').hidden=true; $('previewImg').hidden=false;
      tog.textContent='开启摄像头'; flip.disabled=false; tog.disabled=false; return;
    }
    setBanner('正在请求摄像头权限…',false,true);
    let stream=null;
    try{
      // 请求最高可用分辨率（ideal 不强制，设备达不到会自动降级）；高分辨率视频帧=更清晰的抓拍源
      stream=await navigator.mediaDevices.getUserMedia({
        video:{ facingMode:{ideal:state.facing}, width:{ideal:3840}, height:{ideal:2160}, frameRate:{ideal:30} }, audio:false
      });
      if(seq!==state.openSeq){ stream.getTracks().forEach(t=>t.stop()); return; }
      state.stream=stream;
      $('previewVideo').srcObject=stream;
      applyTransform();
      await $('previewVideo').play();
      if(seq!==state.openSeq){ stream.getTracks().forEach(t=>t.stop()); return; }
      state.camReady=true;
      $('previewVideo').hidden=false; $('previewImg').hidden=true;
      setBanner('',false,false);
      tog.textContent='摄像头已开'; tog.classList.add('on');
    }catch(e){
      if(stream) stream.getTracks().forEach(t=>t.stop());
      if(seq!==state.openSeq) return;
      $('previewVideo').hidden=true; $('previewImg').hidden=false;
      tog.textContent='开启摄像头'; tog.classList.remove('on');
      setBanner('未获得摄像头权限，可用样片预览继续练习。',true,true);
    }finally{
      if(seq===state.openSeq){ flip.disabled=false; tog.disabled=false; }
    }
  }
  $('camToggleBtn').addEventListener('click',()=>{
    if(state.camReady){
      stopCamera(); $('previewVideo').hidden=true; $('previewImg').hidden=false;
      $('camToggleBtn').textContent='开启摄像头'; $('camToggleBtn').classList.remove('on');
      setBanner('摄像头已关闭，使用样片预览。',true,true);
    } else openCamera();
  });
  $('camRetryBtn').addEventListener('click',()=>openCamera());
  $('camFlipBtn').addEventListener('click',()=>openCamera(state.facing==='user'?'environment':'user'));

  /* ---------- 实时成片：抓拍真实帧 + 效果烘焙（仅内存，不落盘） ---------- */
  const shot = { live:false, view:'fx', raw:'', fx:'', light:null, wmText:'', zoom:1 };
  function makeCanvas(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
  // 成片参数水印：底部半透明条 + 关键参数，烘焙进画布（为后续保存图片做铺垫）
  function drawWatermark(c, text){
    if(!text) return c;
    const ctx=c.getContext('2d'), w=c.width, h=c.height;
    let fs=Math.max(11,Math.round(w*0.028));
    ctx.save();
    ctx.font='600 '+fs+'px -apple-system,"PingFang SC",sans-serif';
    ctx.textBaseline='middle'; ctx.textAlign='left';
    const pad=Math.round(w*0.03);
    if(ctx.measureText(text).width>w-pad*2){
      fs=Math.max(9,Math.floor(fs*(w-pad*2)/ctx.measureText(text).width));
      ctx.font='600 '+fs+'px -apple-system,"PingFang SC",sans-serif';
    }
    const tw=ctx.measureText(text).width;
    const barW=Math.min(w, tw+pad*2), barH=Math.round(fs*2.1);
    // 距底部留 9%：缩略展示时避开结果标签覆盖，保存原图时仍在底部舒适区
    const bx=(w-barW)/2, by=h-barH-Math.round(h*0.09);
    ctx.fillStyle='rgba(0,0,0,.5)';
    ctx.beginPath();
    const rr=barH/2;
    ctx.moveTo(bx+rr,by); ctx.lineTo(bx+barW-rr,by); ctx.quadraticCurveTo(bx+barW,by,bx+barW,by+rr);
    ctx.lineTo(bx+barW,by+barH-rr); ctx.quadraticCurveTo(bx+barW,by+barH,bx+barW-rr,by+barH);
    ctx.lineTo(bx+rr,by+barH); ctx.quadraticCurveTo(bx,by+barH,bx,by+barH-rr);
    ctx.lineTo(bx,by+rr); ctx.quadraticCurveTo(bx,by,bx+rr,by); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.92)';
    ctx.fillText(text, bx+(barW-tw)/2, by+barH/2);
    ctx.restore();
    return c;
  }

  // 把取景器上由 CSS 叠加的视觉效果等价烘焙进 canvas，保证「看到什么就拍到什么」
  function bakeFx(base, ft, w, h){
    const c=makeCanvas(w,h), ctx=c.getContext('2d');
    const bright=clamp(1+ft.ev*0.09,0.5,1.6);
    const blur=ft.shake*2.2+ft.focusSoft*4;
    let hasFilter=false;
    try{ ctx.filter=`brightness(${bright.toFixed(2)}) blur(${blur.toFixed(1)}px)`; hasFilter=String(ctx.filter)!=='none'; }catch(e){}
    ctx.drawImage(base,0,0);
    ctx.filter='none';
    if(!hasFilter){ // 老浏览器降级：像素级亮度补偿
      const d=ctx.getImageData(0,0,w,h), p=d.data;
      for(let i=0;i<p.length;i+=4){ p[i]*=bright; p[i+1]*=bright; p[i+2]*=bright; }
      ctx.putImageData(d,0,0);
    }
    // 景深：周边虚化（对齐 .fx-bokeh 的 backdrop-filter + 椭圆遮罩）
    if(ft.bg>0.25){
      const layer=makeCanvas(w,h), lx=layer.getContext('2d');
      try{ lx.filter=`blur(${(ft.bg*9).toFixed(1)}px)`; }catch(e){}
      lx.drawImage(c,0,0); lx.filter='none';
      lx.globalCompositeOperation='destination-in';
      const cx=w*0.5, cy=h*0.46, rx=w*0.32, ry=h*0.30;
      lx.save(); lx.translate(cx,cy); lx.scale(1,ry/rx);
      const g=lx.createRadialGradient(0,0,0,0,0,rx);
      g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.58,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,1)');
      lx.fillStyle=g; lx.fillRect(-w*2,-h*2,w*4,h*4);
      lx.restore();
      lx.globalCompositeOperation='source-over';
      ctx.drawImage(layer,0,0);
    }
    // 色温：soft-light 覆盖（对齐 .fx-wb）
    if(Math.abs(ft.tint)>=0.08){
      ctx.save();
      ctx.globalCompositeOperation='soft-light';
      ctx.globalAlpha=Math.abs(ft.tint)*0.62;
      ctx.fillStyle=ft.tint<0?'rgb(70,140,255)':'rgb(255,165,70)';
      ctx.fillRect(0,0,w,h);
      ctx.restore();
    }
    // 噪点：screen 混合的程序化噪点（对齐 .fx-noise）
    if(ft.n>0.02){
      const d=ctx.getImageData(0,0,w,h), p=d.data, alpha=ft.n*0.35;
      for(let i=0;i<p.length;i+=4){
        const b=Math.random()*alpha;
        p[i]=255-(255-p[i])*(1-b);
        p[i+1]=255-(255-p[i+1])*(1-(Math.random()*alpha));
        p[i+2]=255-(255-p[i+2])*(1-(Math.random()*alpha));
      }
      ctx.putImageData(d,0,0);
    }
    return c;
  }
  // 对真实帧做亮度实测：只出提示，不影响参数评分
  function measureLight(base,w,h){
    const d=base.getContext('2d').getImageData(0,0,w,h).data;
    let sum=0, over=0, under=0, n=0;
    for(let i=0;i<d.length;i+=28){
      const y=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];
      sum+=y; if(y>235) over++; if(y<18) under++; n++;
    }
    const mean=sum/n, ov=Math.round(over/n*100), un=Math.round(under/n*100);
    let label,tone;
    if(mean>190){ label='现场偏亮 · 小心高光溢出'; tone='warn'; }
    else if(mean<55){ label='现场偏暗 · 小心欠曝噪点'; tone='warn'; }
    else { label='现场亮度正常'; tone='good'; }
    return { mean:Math.round(mean), over:ov, under:un, label, tone };
  }
  // 复现取景器「object-fit:cover + scale(zoom)」的可见区域，返回源帧裁剪矩形
  // 容器 aspect = vw/vh；cover 先在源帧里裁出容器比例的中心区，zoom 再取该区中心 1/z
  function visibleCrop(sw,sh,viewAspect,zoom){
    const z=Math.max(0.5,Math.min(ZMAX,zoom||1));
    // ① cover：从源帧裁出与容器同比例的中心区
    let cvw=sw, cvh=sh;
    if(sw/sh>viewAspect) cvw=sh*viewAspect; else cvh=sw/viewAspect;
    const cvx=(sw-cvw)/2, cvy=(sh-cvh)/2;
    // ② zoom：z>=1 取 cover 区中心 1/z；z<1 缩小留黑（draw 时按 pad 处理）
    let srcX=cvx, srcY=cvy, srcW=cvw, srcH=cvh, pad=1;
    if(z>=1){ srcW=cvw/z; srcH=cvh/z; srcX=cvx+(cvw-srcW)/2; srcY=cvy+(cvh-srcH)/2; pad=1; }
    else { pad=z; } // 输出画布仍是容器比例，内容只占中心 z 比例
    return { srcX,srcY,srcW,srcH, coverW:cvw,coverH:cvh, pad, aspect:viewAspect, zoom:z };
  }
  // 直接用取景器的视频帧：与预览完全同源同视野，杜绝静态图与预览的视场/时刻偏差
  // 摄像头请求分辨率已在 openCamera 拉到最高；这里不做降采样
  function getLiveFrame(){
    const v=$('previewVideo');
    if(v.readyState<2||!v.videoWidth||!v.videoHeight) return null;
    return {img:v,w:v.videoWidth,h:v.videoHeight};
  }
  async function grabLiveShot(ft){
    if(!state.camReady||!state.stream) return null;
    const frame=getLiveFrame();
    if(!frame) return null;
    try{
      const vf=$('previewVideo').parentElement; // viewfinder 容器
      const viewAspect=(vf.clientWidth&&vf.clientHeight)?(vf.clientWidth/vf.clientHeight):0.75;
      const c=visibleCrop(frame.w,frame.h,viewAspect,state.zoom);
      // 输出画布与取景器同比例 → 结果页 object-fit:cover 不再二次裁剪
      // 画布尺寸固定按 cover 可见区（不随变焦缩小），像真实相机一样任何焦段出片尺寸一致；
      // 变焦只改变采样区大小，高倍时细节自然下降但尺寸不缩水
      const baseSide=Math.max(c.coverW,c.coverH);
      const k=Math.min(1,1600/baseSide);
      let w,h;
      if(viewAspect>=1){ w=Math.max(1,Math.round(baseSide*k)); h=Math.max(1,Math.round(w/viewAspect)); }
      else { h=Math.max(1,Math.round(baseSide*k)); w=Math.max(1,Math.round(h*viewAspect)); }
      const base=makeCanvas(w,h), bx=base.getContext('2d');
      bx.imageSmoothingEnabled=true; bx.imageSmoothingQuality='high';
      bx.save();
      if(state.facing==='user'){ bx.translate(w,0); bx.scale(-1,1); }
      if(c.pad>=1){
        bx.drawImage(frame.img,c.srcX,c.srcY,c.srcW,c.srcH,0,0,w,h);
      }else{
        // z<1：内容缩到中心 c.pad 比例，四周补黑（与预览 scale<1 一致）
        bx.fillStyle='#000'; bx.fillRect(0,0,w,h);
        const dw=w*c.pad, dh=h*c.pad, dx=(w-dw)/2, dy=(h-dh)/2;
        bx.drawImage(frame.img,c.srcX,c.srcY,c.srcW,c.srcH,dx,dy,dw,dh);
      }
      bx.restore();
      const light=measureLight(base,w,h);
      // 参数水印：开关开启时把关键参数烘焙进成片画布
      const v=shootValues();
      const ztxt=state.zoom.toFixed(1)+'×';
      const wmText = wmEnabled()
        ? fmtF(v.f)+' · '+fmtShutter(v.sec)+' · ISO'+v.iso+' · '+v.K+'K · '+v.focus+' · '+ztxt
        : '';
      const fxCanvas=bakeFx(base,ft,w,h);
      return {
        raw:drawWatermark(base,wmText).toDataURL('image/jpeg',0.92),
        fx:drawWatermark(fxCanvas,wmText).toDataURL('image/jpeg',0.92),
        light,
        aspect:viewAspect,
        srcW:frame.w, srcH:frame.h,
        wmText, zoom:state.zoom
      };
    }catch(e){ return null; } // canvas 不可用/被污染 → 交由图库兜底
  }
  function setShotView(view){
    if(!shot.live) return;
    shot.view=view;
    $('resultImg').src = view==='raw' ? shot.raw : shot.fx;
    document.querySelectorAll('.shot-opt').forEach(b=>b.classList.toggle('on',b.dataset.view===view));
  }
  document.querySelectorAll('.shot-opt').forEach(b=>b.addEventListener('click',()=>setShotView(b.dataset.view)));

  /* ---------- 出片 ---------- */
  let capturing=false;
  async function capture(){
    if(capturing) return; // 防抖：出片处理期间拒绝重复点击
    capturing=true;
    const btn=$('captureBtn'); btn.disabled=true; const oldText=btn.textContent; btn.textContent='出片中…';
    try{ await doCapture(); }
    finally{ capturing=false; btn.disabled=false; btn.textContent=oldText; }
  }
  // 评分细项：逐项展示命中/偏离、实际值、目标值，让评分透明
  function renderScoreDetail(lv,v,r){
    const P=lv.params, box=$('sdList'); box.innerHTML='';
    const actual={ ap:fmtF(v.f), sh:fmtShutter(v.sec), iso:String(v.iso), wb:v.K+'K', focus:v.focus };
    ALL.forEach(k=>{
      const assessed=P[k]!==undefined;
      const hit=assessed?!!r.hits[k]:null;
      const row=document.createElement('div');
      row.className='sd-row '+(hit===true?'hit':hit===false?'miss':'na');
      const target=assessed?(k==='focus'?P.focus:fmtRange(P[k],k)):'本关不考核';
      const status=hit===true?'✓ 命中':hit===false?'✗ 偏离':'— 不考核';
      const valCls=hit===true?'ok':hit===false?'off':'na';
      const pct=hit===true?100:hit===false?30:100;
      row.innerHTML=
        '<div class="sd-line">'+
          '<span class="sd-name">'+PL[k]+'</span>'+
          '<span class="sd-bar"><i style="width:'+pct+'%"></i></span>'+
          '<span class="sd-head-right">实际 <b class="sd-val '+valCls+'">'+actual[k]+'</b> <em class="sd-mark">'+(hit===true?'✓':hit===false?'✗':'·')+'</em></span>'+
        '</div>'+
        '<div class="sd-status">'+status+' · 目标 '+target+'</div>';
      box.appendChild(row);
    });
    $('scoreDetail').hidden=false;
  }
  async function doCapture(){
    const lv=current.level, v=shootValues(), r=evaluate(lv,v), review=buildReview(r,lv);
    const ft=getFeatures(v);
    const live=await grabLiveShot(ft);
    shot.live=!!live; shot.view='fx';
    shot.raw=live?live.raw:''; shot.fx=live?live.fx:''; shot.light=live?live.light:null;
    shot.wmText=live?live.wmText:''; shot.zoom=live?live.zoom:state.zoom;
    const rimg=$('resultImg');
    if(live&&live.aspect) rimg.style.aspectRatio=live.aspect.toFixed(4); // 成片比例=取景器比例，杜绝二次裁剪
    else rimg.style.aspectRatio='';
    rimg.src = live ? live.fx : 'images/'+nearestSample(MODES[current.mode].prefix,ft)+'.jpg';
    const src=$('shotSource');
    src.textContent = live?'● 实时抓拍':'○ 样片参考（摄像头未开启）';
    src.className = 'shot-source '+(live?'live':'fallback');
    // 变焦角标：非标准视角时提示本次用了数字变焦（避免误以为画质变差）
    const z=$('shotZoom');
    if(live && Math.abs(shot.zoom-1)>0.05){ z.hidden=false; z.textContent=shot.zoom.toFixed(1)+'× 数字变焦'; }
    else z.hidden=true;
    $('shotSwitch').hidden=!live;
    if(live) setShotView('fx');
    renderScoreDetail(lv,v,r);
    $('watermarkRow').hidden=false; // 结果页显示水印开关（下次出片生效）
    const lr=$('resultLight');
    if(live){
      lr.hidden=false; lr.className='light-check card '+live.light.tone;
      $('resultLightText').textContent=`${live.light.label} · 平均亮度 ${live.light.mean}/255，高光 ${live.light.over}% / 暗部 ${live.light.under}%（实测仅供参考，不计入得分）`;
    } else lr.hidden=true;
    $('resultScore').textContent=r.score;
    $('resultTitle').textContent=review.title;
    $('resultText').textContent=review.text;
    const cc=$('resultCorrect');
    if(review.correct){ cc.textContent='正确做法：'+review.correct; cc.hidden=false; } else cc.hidden=true;
    const tags=$('resultTags'); tags.innerHTML='';
    const add=(t,c)=>{ const s=document.createElement('span'); s.className='rtag '+c; s.textContent=t; tags.appendChild(s); };
    if(r.perfect) add('完美曝光','good'); else r.misses.forEach(k=>add(PL[k]+' 偏离','bad'));
    r.notes.forEach(n=>add(n.text,'warn'));
    if(live && live.light.tone==='warn') add('实测：'+(live.light.mean>190?'高光溢出':'欠曝噪点'),'warn');
    // 构图复盘：把「学的」和「拍的」串起来
    const recKey=LEVEL_COMP[lv.id], usedKey=state.guide||recKey;
    const usedComp=COMPOSITIONS[usedKey], recComp=COMPOSITIONS[recKey];
    const used=usedKey===recKey;
    add('构图：'+usedComp.name, used?'good':'warn');
    $('recapTitle').textContent='构图复盘 · '+usedComp.name;
    $('recapText').textContent='本次使用了「'+usedComp.name+'」：'+usedComp.tip;
    $('recapNext').textContent = used
      ? '✓ 与本关推荐一致，做对了。保持这个思路，下一关再换一种构图练练手。'
      : '本关推荐的是「'+recComp.name+'」：'+recComp.tip+' 下次可以优先试这个。';
    commitResult(lv,r); go('result');
  }

  /* ---------- 事件 ---------- */
  document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{ renderLevels(b.dataset.mode); go('levels'); }));
  $('backHome').addEventListener('click',()=>{ stopCamera(); renderHome(); go('home'); });
  $('backLevels').addEventListener('click',()=>{ stopCamera(); renderLevels(current.mode); go('levels'); });
  $('captureBtn').addEventListener('click',capture);
  $('retryBtn').addEventListener('click',()=>{ state.focus='AF-S'; state.zoom=1; applyTransform(); renderPreview(); go('shoot'); openCamera(); });
  $('nextBtn').addEventListener('click',()=>{
    stopCamera();
    const ni=current.levelIdx+1;
    if(ni<3){ current.levelIdx=ni; openShoot(); }
    else { renderLevels(current.mode); go('levels'); }
  });

  /* ---------- 全屏看图灯箱：原图 dataURL，不重新编码、不掉画质 ---------- */
  const lb={ scale:1, x:0, y:0, min:1, max:4, startDist:0, startScale:1, dragging:false, sx:0, sy:0, ox:0, oy:0 };
  function lbApply(){
    $('lbImg').style.transform=`translate(${lb.x}px,${lb.y}px) scale(${lb.scale})`;
    $('lbScale').textContent=lb.scale.toFixed(1)+'×';
  }
  function lbReset(){ lb.scale=1; lb.x=0; lb.y=0; lbApply(); }
  function openLightbox(){
    if(!$('resultImg').getAttribute('src')) return;
    const src = shot.live ? (shot.view==='raw'?shot.raw:shot.fx) : $('resultImg').src;
    $('lbImg').src=src;
    $('lbTitle').textContent=shot.live?'成片预览（原图）':'样片参考预览';
    lbReset();
    $('lightbox').hidden=false;
  }
  function closeLightbox(){ $('lightbox').hidden=true; $('lbImg').src=''; lbReset(); }
  $('previewBtn').addEventListener('click',openLightbox);
  $('resultImg').addEventListener('click',openLightbox);
  $('lbClose').addEventListener('click',closeLightbox);
  $('lbReset').addEventListener('click',lbReset);
  $('lightbox').addEventListener('click',e=>{ if(e.target===$('lightbox')||e.target===$('lbStage')) closeLightbox(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('lightbox').hidden) closeLightbox(); });
  // 灯箱手势：双指缩放 + 单指拖拽 + 双击放大/复位
  function initLightboxGestures(){
    const stage=$('lbStage');
    const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    function clampPan(){
      const rect=stage.getBoundingClientRect();
      const maxX=rect.width*(lb.scale-1)/2, maxY=rect.height*(lb.scale-1)/2;
      lb.x=clamp(lb.x,-maxX,maxX); lb.y=clamp(lb.y,-maxY,maxY);
    }
    stage.addEventListener('touchstart',e=>{
      if(e.touches.length===2){ e.preventDefault(); lb.startDist=dist(e.touches); lb.startScale=lb.scale; lb.dragging=false; }
      else if(e.touches.length===1){ lb.dragging=true; lb.sx=e.touches[0].clientX; lb.sy=e.touches[0].clientY; lb.ox=lb.x; lb.oy=lb.y; }
    },{passive:false});
    stage.addEventListener('touchmove',e=>{
      if(e.touches.length===2&&lb.startDist>0){
        e.preventDefault();
        lb.scale=clamp(lb.startScale*(dist(e.touches)/lb.startDist),lb.min,lb.max);
        clampPan(); lbApply();
      }else if(e.touches.length===1&&lb.dragging){
        e.preventDefault();
        lb.x=lb.ox+(e.touches[0].clientX-lb.sx);
        lb.y=lb.oy+(e.touches[0].clientY-lb.sy);
        clampPan(); lbApply();
      }
    },{passive:false});
    stage.addEventListener('touchend',e=>{ if(e.touches.length<2) lb.startDist=0; if(e.touches.length===0) lb.dragging=false; });
    stage.addEventListener('touchcancel',()=>{ lb.startDist=0; lb.dragging=false; });
    stage.addEventListener('dblclick',e=>{
      if(e.target.closest('button')) return;
      if(lb.scale>1.05) lbReset();
      else{ lb.scale=2; lbApply(); }
    });
    // 桌面滚轮缩放（方便预览面板与电脑体验）
    stage.addEventListener('wheel',e=>{
      e.preventDefault();
      lb.scale=clamp(lb.scale+(e.deltaY<0?0.15:-0.15),lb.min,lb.max);
      clampPan(); lbApply();
    },{passive:false});
  }

  /* ---------- 水印开关 ---------- */
  function syncWmSwitch(){ $('wmSwitch').setAttribute('aria-checked',wmEnabled()?'true':'false'); }
  $('wmSwitch').addEventListener('click',()=>{ wmOn=!wmEnabled(); saveJSON(K_WM,wmOn); syncWmSwitch(); });

  /* ---------- 首次操作气泡引导 ---------- */
  function maybeShowFirstTip(){
    if(firstTipDone) return;
    $('firstTip').hidden=false;
  }
  function dismissFirstTip(){
    $('firstTip').hidden=true;
    if(!firstTipDone){ firstTipDone=true; saveJSON(K_FIRSTTIP,true); }
  }
  $('ftClose').addEventListener('click',dismissFirstTip);
  $('ftOk').addEventListener('click',dismissFirstTip);

  /* ---------- PWA 安装引导 ---------- */
  let deferredPrompt=null;
  const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
  function initPWA(){
    const btn=$('installBtn');
    if(isStandalone()){ btn.hidden=true; return; }
    window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferredPrompt=e; btn.hidden=false; });
    if(isIOS()) btn.hidden=false;
    else setTimeout(()=>{ if(!deferredPrompt) btn.hidden=false; },1200);
    btn.addEventListener('click',async()=>{
      if(deferredPrompt){
        deferredPrompt.prompt(); await deferredPrompt.userChoice;
        deferredPrompt=null; btn.hidden=true;
      } else {
        const steps = isIOS()
          ? [['1','点击底部中间的 <b>分享按钮</b> ⬆'],['2','向下找到 <b>添加到主屏幕</b>'],['3','点右上角 <b>添加</b>，桌面出现图标']]
          : [['1','点击浏览器 <b>菜单</b>（⋮ 或 ≡）'],['2','选择 <b>添加到主屏幕 / 安装应用</b>'],['3','确认后即可全屏打开']];
        const box=$('installSteps'); box.innerHTML='';
        steps.forEach(([n,html])=>{
          const row=document.createElement('div'); row.className='sheet-step';
          const badge=document.createElement('i'); badge.textContent=n;
          const txt=document.createElement('span'); txt.innerHTML=html;
          row.appendChild(badge); row.appendChild(txt); box.appendChild(row);
        });
        $('installTitle').textContent=isIOS()?'添加到主屏幕':'安装到桌面';
        $('installOverlay').hidden=false;
      }
    });
    $('installClose').addEventListener('click',()=>{ $('installOverlay').hidden=true; });
    $('installOverlay').addEventListener('click',e=>{ if(e.target===$('installOverlay')) $('installOverlay').hidden=true; });
  }

  /* ---------- 初始化 ---------- */
  /* native-shell: service worker disabled */
  /* native-shell: LIB already inlined via library-inline.js */
  renderHome();
  initGuide();
  initPinch();
  initLightboxGestures();
  syncWmSwitch();
  initPWA();
})();
