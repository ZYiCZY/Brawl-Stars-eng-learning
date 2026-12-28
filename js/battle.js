// 對戰和練習的畫面。規則都在 engine.js。
import * as E from './engine.js';
import {S,keep,$,app,tabs,esc,EXAM,sfx,toast,me,quests,wrongItem,copy} from './ui.js';
import {FOE_ART,SCENES,heroArt,IC} from './art.js';
import {monday,bump,played,newBadges} from './store.js';
import {challengeLink} from './share.js';
import {hush,speak} from './sound.js';
export let live=null;
let afterFight=()=>{};export const onFinish=f=>afterFight=f;
export const quit=()=>{hush();live=null;};
export const busy=()=>!!live&&!live.done;
export const pauseSound=()=>{if(live?.talking){hush();live.talking=false;}};

const begin=(o)=>({used:new Set(),queue:[],q:null,mode:'ask',streak:0,last:'',learned:0,quit:false,right:0,n:0,...o});
export function startFight(against=null){
 const exam=against?.exam||S.exam,diff=against?.diff??S.diff,mode=against?.mode||S.mode,map=against?.map??S.map,r=S.rating[exam];
 live=begin({exam,against,startRating:r,b:E.newBattle({exam,diff,mode,map,hero:S.hero,lv:S.levels[S.hero],hints:r<2.5?4:2})});
 tabs.hidden=true;app.className='battle';shownFoe='';
 app.innerHTML=`<div class="hud"><time id="clock"></time><span>${E.MODES[mode].zh}<br><small>${EXAM[exam]}・${E.DIFF[diff].zh}</small></span><b id="side"></b><button data-a="quit">離開</button></div>
 <div class="stage">${SCENES[map]}<div class="me" id="me">${me()}</div><div class="you" id="foe"></div><p id="call" hidden></p>
 <div class="hp l"><span id="myname"></span><div class="meter"><i id="myhp"></i></div></div><div class="hp r"><span id="foename"></span><div class="meter"><i id="foehp"></i></div><div class="meter thin"><i id="gauge"></i></div></div></div>
 <section class="ask" id="ask"></section>`;
 nextQ();live.prev=performance.now();requestAnimationFrame(loop);
}
export function startPractice(kind,wrong=false){
 live=begin({exam:S.exam,only:kind,wrong,b:null});tabs.hidden=true;app.className='battle';
 app.innerHTML=`<div class="hud"><b id="side" style="margin:0"></b><button data-a="endpractice">結束練習</button></div><section class="ask" id="ask"></section>`;nextQ();
}
function loop(now){
 const L=live;if(!L?.b||L.b.over)return;
 const dt=Math.min(.25,(now-L.prev)/1000);L.prev=now;
 // 看解析、聽錄音、切到別的 App 時，時間都會停
 if(L.mode==='ask'&&!L.talking&&!L.quit&&!document.hidden){const ev=E.tick(L.b,dt,L.q.limit);if(ev.length)show(ev);if(L.b.over)return finish();}
 hud();requestAnimationFrame(loop);
}
let shownFoe='';
function hud(){
 const L=live;if(!L)return;
 if(!L.b){$('#side').textContent=`答對 ${L.right}/${L.n}`;return;}
 const b=L.b,f=E.foeOf(b),t=Math.ceil(b.t),c=$('#clock');if(!c)return;
 const s=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');if(c.textContent!==s){c.textContent=s;c.className=t<=30?'low':'';}
 const bar=(id,x)=>$(id).style.transform=`scaleX(${Math.max(0,Math.min(1,x))})`,name=E.HEROES[b.hero].zh,foe=E.FOE[f.id],extra=(b.shield||b.guard?'・有護盾':'')+(b.double?'・加倍':'');
 if(b.mode==='pearl'){
  bar('#myhp',b.me/10);bar('#foehp',b.you/10);$('#myname').textContent=`你 ${Math.floor(b.me)}/10 顆${extra}`;$('#foename').textContent=`${foe} ${Math.floor(b.you)}/10`;
  const call=$('#call');call.hidden=!b.owner;if(b.owner)call.textContent=(b.owner==='me'?'守住！':'快搶回來！')+Math.ceil(15-b.hold)+' 秒';
 }else{bar('#myhp',b.hp/b.max);bar('#foehp',f.hp/f.max);$('#myname').textContent=`${name} ${b.hp}${extra}`;$('#foename').textContent=(L.q?.back?'錯題小怪':foe)+(b.mode==='boss'?` ${b.foe+1}/3`:'');}
 $('#side').textContent=b.mode==='knock'?`${b.wins} : ${b.losses}`:b.mode==='last'?`剩 ${b.left} 人`:'';
 const g=$('#gauge');g.parentNode.classList.toggle('ice',b.freeze>0);bar('#gauge',b.freeze?1:b.gauge);
 const id=L.q?.back&&b.mode!=='pearl'?'ink':f.id;if(shownFoe!==id){$('#foe').innerHTML=FOE_ART[id];shownFoe=id;}
}
function pop(text,side){const e=document.createElement('span');e.className='pop '+side;e.textContent=text;$('.stage')?.append(e);setTimeout(()=>e.remove(),900);}
function jolt(sel,cls){const e=$(sel);if(!e)return;e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls);}
function show(ev){
 for(const x of ev){
  if(x.type==='hit'){pop('-'+x.n,'r');jolt('#me','lunge');jolt('#foe','shake');sfx('hit');}
  if(x.type==='gain'){if(x.n)pop('+'+x.n+' 顆','l');jolt('#me','lunge');sfx('hit');}
  if(x.type==='hurt'||x.type==='drop'){pop('-'+x.n+(x.type==='drop'?' 顆':''),'l');jolt('#foe','lunge');jolt('#me','shake');sfx('hurt');}
  if(x.type==='block')pop('擋下','l');if(x.type==='heal'&&x.n)pop('+'+x.n,'l');if(x.type==='super')sfx('super');if(x.type==='down')sfx('down');
  if(x.type==='cube')pop('變強了','l');if(x.type==='out')toast('又有一攤收了');if(x.type==='round'&&!live.b.over)toast(x.won?'拿下這一回合':'掉了一回合，下一回合扳回來');
 }
 hud();
}
export function nextQ(){
 const L=live;if(!L||L.b?.over)return;
 if(!L.queue.length){
  const seen=new Set(L.b?L.b.log.map(x=>x.id):[...L.used]),due=E.dueIds(S.book,L.exam).filter(id=>!seen.has(id));
  if(L.wrong){const q=E.question(due[0]);if(!q)return endPractice();L.queue=[{...E.deal(q),back:true}];}
  else L.queue=E.nextQuestions({exam:L.exam,rating:S.rating[L.exam],used:L.used,due:L.b?due:[],listen:!S.mute,last:L.last,only:L.only||''});
 }
 L.q=L.queue.shift();L.used.add(L.q.id);L.last=L.q.kind;L.mode='ask';L.hint='';L.hinted=false;L.gone=[];L.talking=false;L.deaf=false;
 ask();hud();scrollTo(0,0);if(L.q.say)listen();
}
export async function listen(rate){
 const L=live,q=L.q,take=L.take=(L.take||0)+1;L.talking=true;L.deaf=false;const ok=await speak(q.id,q.say,q.voice,rate);
 if(live!==L||L.q!==q||L.take!==take)return;if(!ok&&L.mode==='ask'&&!L.quit){L.deaf=true;ask();}L.talking=false;
}
function passage(q){
 let t=esc(q.passage);if(q.blank)t=t.replace(/\((\d)\)/g,(m,n)=>+n===q.blank?`<mark>(${n}) ＿＿</mark>`:`(${n}) ＿＿`);
 return `<div class="passage" lang="en" tabindex="0"><b>${esc(q.title)}</b>\n${t}</div>`;
}
function tools(L){
 const b=L.b;if(!b)return `<div class="tools"><button class="btn" data-a="hint" ${L.hinted?'disabled':''}>看提示</button><button class="btn" data-a="reveal">不會，看答案</button></div>`;
 const full=E.chargeOf(b),ready=b.charge>=full,h=E.HEROES[b.hero],noGad=!b.gadgets||(b.hero==='lamp'&&(!L.q.options||L.q.options.length<3||L.gone.length));
 return `<div class="tools"><button class="btn" data-a="hint" ${b.hints&&!L.hinted?'':'disabled'}>提示 ${b.hints}</button><button class="btn gad" data-a="gadget" ${noGad?'disabled':''} title="${h.gad[1]}">${h.gad[0]} ${b.gadgets}</button><button class="btn super ${ready?'ready':''}" data-a="super" ${ready?'':'disabled'}>${ready?h.superZh:`大招 ${b.charge}/${full}`}</button></div>`;
}
function ask(){
 const L=live,{q,b}=L,done=L.mode!=='ask',keepScroll=$('.passage')?.scrollTop||0,typed=$('#typed')?.value||'';
 $('#ask').innerHTML=`<div class="kind"><span>${E.KIND[q.kind]}</span>${q.back?`<span class="back">錯題小怪${b?'，傷害提高':''}</span>`:''}<b style="margin-left:auto">${L.streak>1?`連對 ${L.streak}`:''}</b></div>
 ${q.passage?passage(q):''}${q.ask?`<small>${q.ask}</small>`:''}
 ${q.say?`<div class="row"><button class="btn" data-a="replay">${IC.play}再聽一次</button><button class="btn" data-a="slow">慢速</button></div>${L.deaf&&!done?'<p class="hint">沒聽到聲音嗎？再按一次播放。還是沒有的話，<button class="btn" data-a="skiplisten">關掉聽力題</button></p>':''}`:''}
 <p class="stem ${q.kind==='word'?'word':''}" ${/[\u4e00-\u9fff]/.test(q.stem)?'':'lang="en"'}>${esc(q.stem)}</p>${q.kind==='word'?`<small lang="en">${esc(q.sub)}</small>`:''}
 ${q.accept?`<form id="fill" class="row"><input id="typed" aria-label="你聽到的答案" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${done?'disabled':''} value="${esc(done?L.said:typed)}"><button class="btn go" ${done?'disabled':''}>送出</button></form>`
 :`<div class="opts ${!q.fixed&&q.options.every(o=>o.length<15)&&q.options.length===4?'two':''}">${q.options.map((o,i)=>`<button data-a="pick" data-v="${i}" ${done||L.gone.includes(i)?'disabled':''} class="${done&&i===q.answer?'yes':done&&i===L.said?'no':''} ${L.gone.includes(i)?'gone':''}">${esc(o)}</button>`).join('')}</div>`}
 ${L.hint&&!done?`<p class="hint">${esc(L.hint)}</p>`:''}
 ${done?`<div class="sheet ${L.ok?'good':''}" role="status"><h3>${L.ok?(L.note==='learned'?'打贏了！這題學會了':L.note==='hurt'?'答對！明天再贏一次就學會':'答對！'):`答案是 ${esc(E.answerOf(q))}`}</h3>${q.say?`<p lang="en">${esc(q.say)}</p>`:''}<p>${esc(q.why)}</p>${q.passage||q.kind==='word'||q.kind==='cloze'?'':`<small>${esc(q.zh)}</small>`}<button class="btn go" data-a="next">${b?.over?'看結果':'繼續'}</button></div>`:tools(L)}`;
 const p=$('.passage');if(p)p.scrollTop=keepScroll;
 if(done)$('.sheet').scrollIntoView({block:'nearest'});
}
export function submit(said){
 const L=live;if(!L||L.mode!=='ask'||L.quit)return;
 const {q,b}=L,ok=E.isRight(q,said);hush();L.talking=false;L.said=said;L.ok=ok;L.mode='read';L.n++;if(ok)L.right++;
 L.streak=ok?L.streak+1:0;S.rating[L.exam]=E.nextRating(S.rating[L.exam],ok,L.streak);
 L.note=E.review(S.book,q.id,ok);if(L.note==='learned'){L.learned++;S.learned++;}
 const k=S.kinds[q.kind]||=[0,0];k[1]++;if(ok)k[0]++;
 if(S.week.from!==monday())S.week={from:monday(),right:0,total:0};
 S.week.total++;played(S);
 if(ok){
  S.week.right++;bump(S,'right');if(E.LISTEN.has(q.kind))bump(S,'listen');if(q.passage)bump(S,'read');if(q.back)bump(S,'back');if(b)bump(S,'combo',L.streak,true);else bump(S,'practice');
  if(++S.toBox>=10){S.toBox=0;S.boxes++;toast('拿到一個寶箱');}
 }
 quests();keep();if(b)show(E.answer(b,q,ok));else{sfx(ok?'hit':'hurt');hud();}ask();
}
const clue=q=>q.kind==='word'?'':q.accept?`開頭是「${q.accept[0][0]}」，${q.accept[0].length} 個字元`:q.zh;
function cut(q,n){return E.shuffle(q.options.map((_,i)=>i).filter(i=>i!==q.answer)).slice(0,n);}
export function hint(){
 const L=live,{q,b}=L;if(L.hinted||L.mode!=='ask'||(b&&!b.hints))return;
 if(b)b.hints--;L.hinted=true;if(q.options&&!q.fixed&&!L.gone.length)L.gone=cut(q,1);L.hint=clue(q);ask();
}
export function gadget(){
 const L=live;if(L.mode!=='ask'||!L.b)return;const r=E.useGadget(L.b,L.q);if(!r)return;sfx('super');show(r.events);
 if(r.type==='skip')return nextQ();
 if(r.type==='cut')L.gone=cut(L.q,L.q.options.length-2);if(r.type==='peek')L.hint=clue(L.q)||L.q.zh;
 toast(E.HEROES[L.b.hero].gad[1]);ask();
}
export function superMove(){const L=live;if(L.mode!=='ask'||!L.b)return;const ev=E.useSuper(L.b);if(!ev.length)return;show(ev);if(L.b.over){L.mode='end';setTimeout(finish,700);}else ask();}
export const askQuit=()=>{const L=live;L.quit=true;hush();L.talking=false;$('#ask').innerHTML='<h2>要離開這場嗎？</h2><p>離開算輸，會扣一點獎盃。答過的題目會留著。</p><button class="btn go" data-a="stay">繼續打</button><button class="btn" data-a="giveup">離開</button>';};
export const stay=()=>{live.quit=false;ask();};
export const giveUp=()=>{live.b.over='lose';finish();};
export function next(){if(live.b?.over)finish();else nextQ();}
export function endPractice(){
 const L=live;hush();const bad=Object.keys(S.book).length;
 app.className='';tabs.hidden=false;app.innerHTML=`<section class="card stack" style="text-align:center;margin-top:0"><h1>${L.n?'練習結束':'這裡暫時沒有題目'}</h1>${L.n?`<p class="num">${L.right}/${L.n}</p><p>${L.learned?`學會 ${L.learned} 題錯題。`:bad?`筆記裡還有 ${bad} 隻錯題小怪。`:'沒有留下任何錯題，厲害。'}</p>`:'<p>錯題要隔一天才會再出現，明天再來。</p>'}<button class="btn go" data-a="go" data-v="learn">回練習場</button></section>`;
 announce();live=null;scrollTo(0,0);
}
function announce(){const got=newBadges(S);keep();if(got.length)toast('拿到成就：'+got.map(b=>b[1]).join('、'));return got;}
function finish(){
 const L=live;if(!L?.b||L.done)return;L.done=true;hush();const b=L.b,won=b.over==='win',before=S.peak;L.score=E.score(b);
 const featured=E.featuredMode()===b.mode,r=E.rewards(b,featured);L.gain=Math.max(-S.trophies,r.trophies);L.coins=r.coins;L.featured=featured;
 S.trophies+=L.gain;S.peak=Math.max(S.peak,S.trophies);S.coins+=r.coins;S.games++;bump(S,'play');
 if(won){S.wins++;S.modeWins[b.mode]=(S.modeWins[b.mode]||0)+1;if(b.diff===2)S.kingWins++;bump(S,'win');}
 L.news=E.ROAD.filter(([t])=>t>before&&t<=S.peak);quests();announce();afterFight();sfx(won?'win':'lose');result();
}
export const roadText=([,type,v])=>type==='hero'?`新角色：${E.HEROES[v].zh}`:type==='map'?`新地圖：${E.MAPS[v].zh}`:type==='hat'?`配件：${E.HATS[v]}`:type==='box'?`寶箱 ${v} 個`:`金幣 ${v}`;
function result(){
 const L=live,b=L.b,a=L.against,n=b.right+b.wrong,bad=[...new Set(b.log.filter(x=>!x.ok).map(x=>x.id))].map(E.question),up=S.rating[b.exam]-L.startRating,won=b.over==='win';
 const title=b.mode==='last'?(won?'你是最後一攤！':`第 ${E.rankOf(b)} 名`):won?'你贏了！':b.over==='time'?'時間到，平手收場':'這場輸了';
 tabs.hidden=false;app.className='';
 app.innerHTML=`<h1 class="light" style="text-align:center">${title}</h1>
 <div class="stage" style="margin-top:12px">${SCENES[b.map]}<div class="me alone ${won?'cheer':''}">${won||b.mode==='last'?me():FOE_ART[E.foeOf(b).id]}</div></div>
 <section class="card stack">${a?`<div class="vs"><div><b>你</b><p class="num">${L.score}</p><small>答對 ${b.right}/${n}</small></div><b>對</b><div><b>${esc(a.card.n)}</b><p class="num">${a.score}</p><small>答對 ${a.right}/${a.right+a.wrong}</small></div></div><h2 style="text-align:center">${L.score>a.score?'你的分數比較高！':L.score===a.score?'同分！':'分數輸了，再來一場？'}</h2>`:`<div class="row between"><div><small>得分</small><p class="num">${L.score}</p></div><div style="text-align:right"><small>答對</small><p class="num">${b.right}/${n}</p></div></div>`}
 <div class="row" style="flex-wrap:wrap"><span class="pill">${IC.cup}${L.gain>=0?'+':''}${L.gain}</span><span class="pill">${IC.coin}+${L.coins}</span><span>最高連對 ${b.best}${L.featured?'・今日模式金幣加倍':''}</span></div>
 ${L.news.map(r=>`<p class="note" style="margin:0">獎盃路 ${r[0]}：<b>${roadText(r)}</b></p>`).join('')}${L.learned?`<p>打倒 ${L.learned} 隻錯題小怪，學會了。</p>`:''}${Math.abs(up)>=.1?`<p>${up>0?'答得不錯，接下來會多出一點難題。':'接下來的題目會簡單一點。'}</p>`:''}
 <button class="btn go wide" data-a="share">${a?'回敬戰帖':'下戰帖'}</button><div class="row"><button class="btn wide" data-a="again">再打一場</button><button class="btn wide" data-a="go" data-v="home">回首頁</button></div></section>
 ${bad.length?`<section class="card"><h2>這場的錯題</h2><p style="margin:4px 0 12px">下次會變成小怪回來。</p><ul class="list">${bad.map(q=>wrongItem(q)).join('')}</ul></section>`:''}`;
 scrollTo(0,0);
}
export async function share(){
 const L=live,b=L.b,url=challengeLink(S,{exam:b.exam,diff:b.diff,mode:b.mode,map:b.map,score:L.score,right:b.right,wrong:b.wrong},location.origin+location.pathname),text=`${S.name} 在夜市亂鬥的「${E.MODES[b.mode].zh}」拿了 ${L.score} 分，換你了！`;
 if(navigator.share){try{await navigator.share({text,url});return;}catch(e){if(e.name==='AbortError')return;}}
 copy(text+'\n'+url,'已複製，貼給朋友吧');
}
