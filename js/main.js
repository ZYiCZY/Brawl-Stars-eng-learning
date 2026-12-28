import * as E from './engine.js';
import {WORDS,TOPICS} from './words.js';
import {HERO_ART,FOE_ART,SCENE,IC} from './art.js';
import {load,save,cleanName,cardOf,keepRival,monday} from './store.js';
import {challengeLink,readChallenge} from './share.js';
import {sfx,hush,speak} from './sound.js';

const $=s=>document.querySelector(s),app=$('#app'),tabs=$('#tabs');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=load();let view='home',duel=null,live=null,room={busy:false,msg:'',uid:''},bookTab='wrong';
const EXAM={toeic:'多益',ielts:'雅思'};
const keep=()=>save(S);
let toastT;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600);};
const seg=(act,items,on,label)=>`<div class="seg" role="group" aria-label="${label}">${items.map(([v,t])=>`<button data-a="${act}" data-v="${v}" aria-pressed="${String(v)===String(on)}">${t}</button>`).join('')}</div>`;
const rivals=()=>Object.values(S.rivals).sort((a,b)=>b.u-a.u);
const site=()=>location.origin+location.pathname;

/* 頁面 */
function setup(){
 return `<h1 class="light">夜市亂鬥英文</h1><p class="light" style="margin:6px 0 12px">三分鐘一場，用英文打倒夾娃娃機王。</p>
 <div class="stage">${SCENE}<div class="me">${HERO_ART.boba}</div><div class="you">${FOE_ART.claw}</div></div>
 <form class="card stack" id="start"><div><label for="name">你的暱稱</label><input id="name" maxlength="12" autocomplete="off" required value="${esc(S.name)}"></div>
 <div><label for="score">多益大概幾分？</label><input id="score" type="number" inputmode="numeric" min="10" max="990" step="5" placeholder="例如 650" required><small>用來決定你拿到的題目難度，之後會看答對率自己調整。不會給別人看。</small></div>
 <button class="btn go big">進夜市</button></form>`;
}
const top=()=>`<div class="bar"><b>${esc(S.name)}</b><span class="pill" aria-label="獎盃 ${S.trophies}">${IC.cup}${S.trophies}</span><span class="pill" aria-label="金幣 ${S.coins}">${IC.coin}${S.coins}</span></div>`;
function home(){
 const r=rivals()[0],due=E.dueIds(S.book,S.exam).length;
 return top()+(duel?`<div class="note stack"><p><b>${esc(duel.card.n)}</b> 向你下戰帖：${EXAM[duel.exam]}・${E.DIFF[duel.diff].zh}，得分 <b>${duel.score}</b></p><div class="row"><button class="btn go" data-a="duel">接受挑戰</button><button class="btn" data-a="noduel">先不要</button></div></div>`:'')+
 `<div class="stage">${SCENE}${r?`<div class="me">${HERO_ART[S.hero]}</div><div class="you" style="transform:scaleX(-1)">${HERO_ART[r.h]}</div><span class="tag" style="left:12px">你 ${S.trophies}</span><span class="tag" style="right:12px">${esc(r.n)} ${r.t}</span>`:`<div class="me alone">${HERO_ART[S.hero]}</div>`}</div>
 <div class="stack" style="margin-top:14px">${seg('exam',Object.entries(EXAM),S.exam,'考試模式')}${seg('diff',E.DIFF.map((d,i)=>[i,d.zh]),S.diff,'關卡難度')}
 <button class="btn go big" data-a="fight">開打</button>
 <p class="light" style="text-align:center">你的${EXAM[S.exam]}題目：${E.bandName(S.rating[S.exam])}${due?`・${due} 隻錯題小怪在等你`:''}</p>
 ${S.boxes?`<button class="btn wide" data-a="box">${IC.box}打開寶箱（${S.boxes}）</button>`:`<p class="light" style="text-align:center">再答對 ${10-S.toBox} 題就有寶箱</p>`}</div>`;
}
function heroes(){
 return top()+`<h1 class="light" style="margin-bottom:12px">角色</h1><div class="heroes">${Object.entries(E.HEROES).map(([id,h])=>{
  const lv=S.levels[id],st=E.heroStats(id,lv),open=S.peak>=h.need,cost=E.upgradeCost(lv);
  return `<article class="${id===S.hero?'on':''} ${open?'':'locked'}">${HERO_ART[id]}<h3>${h.zh}</h3><small>${h.role}・等級 ${lv}<br>血 ${st.hp}・攻 ${st.atk}</small><small><b>${h.superZh}</b><br>${h.superText}</small>${open?
   `<button class="btn ${id===S.hero?'':'go'}" data-a="hero" data-v="${id}" ${id===S.hero?'disabled':''}>${id===S.hero?'出場中':'選來出場'}</button><button class="btn" style="margin-top:4px" data-a="up" data-v="${id}" ${lv>=E.MAXLV||S.coins<cost?'disabled':''}>${lv>=E.MAXLV?'滿級':`升級 ${IC.coin}${cost}`}</button>`:`<button class="btn" disabled>${IC.cup}${h.need} 解鎖</button>`}</article>`;}).join('')}</div>`;
}
function wrongItem(q,extra=''){
 return `<li><small>${E.KIND[q.kind]}${extra}</small><p lang="en">${esc(q.blank?q.title+'：'+q.stem:q.say||q.stem)}</p>${q.passage?`<details><summary>看短文</summary><p class="passage" lang="en">${esc(q.passage)}</p></details>`:''}<p>答案：<b lang="en">${esc(E.answerOf(q))}</b></p><small>${esc(q.why)}</small></li>`;
}
function book(){
 const now=Date.now(),list=Object.entries(S.book).sort((a,b)=>a[1].due-b[1].due),have=new Set(S.cards);
 const body=bookTab==='wrong'?(list.length?`<ul class="list">${list.map(([id,w])=>wrongItem(E.question(id),`・錯 ${w.n} 次・${w.due<=now?'下一場可能出現':'明天再來一次就學會了'}`)).join('')}</ul>`:'<p>目前沒有錯題小怪。答錯的題目會跑來這裡，答對兩次才會消失。</p>')
 :(have.size?`<p style="margin-bottom:12px">點卡片看中文，可以拿給朋友互考。</p>${Object.entries(TOPICS).map(([t,zh])=>{const w=WORDS.filter(x=>x[1]===t&&have.has(x[2]));return w.length?`<h3 style="margin:12px 0 6px">${zh}</h3><div class="stack">${w.map(x=>`<button class="wcard" data-a="flip" aria-expanded="false"><b lang="en">${x[2]}</b> <small>${x[3]}</small><br><span lang="en">${esc(x[5])}</span><span hidden><br>${x[4]}：${esc(x[6])}</span></button>`).join('')}</div>`:'';}).join('')}`:'<p>還沒有單字卡。每答對 10 題有一個寶箱，裡面會有一張。</p>');
 return top()+`<h1 class="light" style="margin-bottom:12px">筆記</h1>${seg('book',[['wrong',`錯題小怪 ${list.length}`],['cards',`單字卡 ${have.size}/${WORDS.length}`]],bookTab,'筆記分類')}<div class="card">${body}</div>`;
}
function pals(){
 const week=monday(),all=[cardOf(S),...rivals()],pct=c=>c.m===week&&c.a?Math.round(c.r/c.a*100):null;
 return top()+`<h1 class="light">朋友</h1><section class="card"><h2>獎盃榜</h2><ul class="list" style="margin-top:10px">${all.sort((a,b)=>b.t-a.t).map(c=>`<li class="rank">${HERO_ART[c.h]}<div><b>${esc(c.n)}</b>${c.i===S.id?'（你）':''}<br><small>${pct(c)===null?'這週還沒打':`本週答對 ${c.r} 題，正確率 ${pct(c)}%`}</small></div><span class="pill">${IC.cup}${c.t}</span></li>`).join('')}</ul>${all.length<2?'<p style="margin-top:12px">還沒有對手。傳一張戰帖給朋友，對方打完回傳，你就會看到對方的獎盃。</p>':''}</section>
 <section class="card stack"><h2>戰帖</h2><p>打完一場，在結算畫面按「下戰帖」就能傳給朋友。對方會打同一關，但拿自己程度的題目。</p><div><label for="paste">收到的連結貼這裡</label><textarea id="paste" placeholder="把朋友傳來的整段訊息貼上"></textarea></div><button class="btn go" data-a="paste">讀取戰帖</button></section>
 <section class="card stack"><h2>雲端房間</h2><p>兩個人進同一個房間，獎盃和本週正確率會自動更新。要用 Google 登入。</p>${S.room?`<p>你們的房號</p><p class="num" style="font-size:34px" translate="no">${esc(S.room)}</p><div class="row"><button class="btn go" data-a="copyroom">複製房號</button><button class="btn" data-a="leave">離開房間</button></div>${room.uid?'':'<button class="btn" data-a="relog">重新登入並同步</button>'}`:`<button class="btn go" data-a="make" ${room.busy?'disabled':''}>開一個房間</button><div><label for="code">或輸入朋友的房號</label><input id="code" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="8 個英文或數字"></div><button class="btn" data-a="join" ${room.busy?'disabled':''}>加入</button>`}<p role="status">${esc(room.msg)}</p></section>
 <section class="card stack"><h2>設定</h2><button class="btn" data-a="mute" aria-pressed="${S.mute}">${S.mute?'靜音中：不出聽力題':'有聲音：會出聽力題'}</button><small>進度只存在這支手機的瀏覽器，清除瀏覽資料就會不見。夜市亂鬥是原創遊戲，和 Supercell 沒有關係。題目都是自編，不是官方考題。</small></section>`;
}
const VIEWS={home,heroes,book,pals};
function draw(){
 app.className='';tabs.hidden=!S.name;
 app.innerHTML=S.name?VIEWS[view]():setup();
 tabs.innerHTML=[['home','fight','對戰'],['heroes','hero','角色'],['book','book','筆記'],['pals','pals','朋友']].map(([v,i,t])=>`<button data-a="go" data-v="${v}" ${v===view?'aria-current="page"':''}>${IC[i]}${t}</button>`).join('');
}

/* 對戰 */
function startFight(against=null){
 const exam=against?.exam||S.exam,diff=against?.diff??S.diff,r=S.rating[exam];
 live={b:E.newBattle({exam,diff,hero:S.hero,lv:S.levels[S.hero],hints:r<2.5?4:2}),used:new Set(),queue:[],q:null,mode:'ask',streak:0,last:'',against,learned:0,startRating:r,prev:0,quit:false};
 tabs.hidden=true;app.className='battle';
 app.innerHTML=`<div class="hud"><time id="clock"></time><span>${EXAM[exam]}・${E.DIFF[diff].zh}</span><button data-a="quit">離開</button></div>
 <div class="stage">${SCENE}<div class="me" id="me">${HERO_ART[S.hero]}</div><div class="you" id="foe"></div>
 <div class="hp l"><span id="myname">${E.HEROES[S.hero].zh}</span><div class="meter"><i id="myhp"></i></div></div><div class="hp r"><span id="foename"></span><div class="meter"><i id="foehp"></i></div><div class="meter thin" title="敵人攻擊倒數"><i id="gauge"></i></div></div></div>
 <section class="ask" id="ask"></section>`;
 scrollTo(0,0);nextQ();live.prev=performance.now();requestAnimationFrame(loop);
}
function loop(now){
 const L=live;if(!L||L.b.over)return;
 const dt=Math.min(.25,(now-L.prev)/1000);L.prev=now;
 // 看解析、聽錄音、切到別的 App 時，時間都會停
 if(L.mode==='ask'&&!L.talking&&!L.quit&&!document.hidden){const ev=E.tick(L.b,dt,L.q.limit);if(ev.length)show(ev);if(L.b.over)return finish();}
 hud();requestAnimationFrame(loop);
}
let shownFoe='';
function hud(){
 const L=live,b=L.b,f=b.foes[b.foe],t=Math.ceil(b.t),c=$('#clock');if(!c)return;
 const s=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');if(c.textContent!==s){c.textContent=s;c.className=t<=30?'low':'';}
 $('#myhp').style.transform=`scaleX(${b.hp/b.max})`;$('#foehp').style.transform=`scaleX(${f.hp/f.max})`;$('#gauge').style.transform=`scaleX(${Math.min(1,b.gauge)})`;
 $('#myname').textContent=`${E.HEROES[b.hero].zh} ${b.hp}${b.shield?`・護盾 ${b.shield}`:''}`;
 const id=L.q?.back?'ink':f.id;$('#foename').textContent=(L.q?.back?'錯題小怪':f.zh)+` ${b.foe+1}/3`;
 if(shownFoe!==id||!$('#foe').firstChild){$('#foe').innerHTML=FOE_ART[id];shownFoe=id;}
}
function pop(text,side){const e=document.createElement('span');e.className='pop '+side;e.textContent=text;$('.stage')?.append(e);setTimeout(()=>e.remove(),900);}
function jolt(sel,cls){const e=$(sel);if(!e)return;e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls);}
function show(ev){
 for(const x of ev){
  if(x.type==='hit'){pop('-'+x.n,'r');jolt('#me','lunge');jolt('#foe','shake');sfx('hit',S.mute);}
  if(x.type==='hurt'){pop('-'+x.n,'l');jolt('#foe','lunge');jolt('#me','shake');sfx('hurt',S.mute);}
  if(x.type==='block')pop('擋下','l');if(x.type==='heal')pop('+'+x.n,'l');if(x.type==='super')sfx('super',S.mute);if(x.type==='down')sfx('down',S.mute);
 }
 hud();
}
function nextQ(){
 const L=live;if(!L||L.b.over)return;
 if(!L.queue.length){const seen=new Set(L.b.log.map(x=>x.id));L.queue=E.nextQuestions({exam:L.b.exam,rating:S.rating[L.b.exam],used:L.used,due:E.dueIds(S.book,L.b.exam).filter(id=>!seen.has(id)),listen:!S.mute,last:L.last});}
 L.q=L.queue.shift();L.used.add(L.q.id);L.last=L.q.kind;L.mode='ask';L.hinted=false;L.talking=false;L.deaf=false;L.b.gauge=0;
 ask();hud();scrollTo(0,0);if(L.q.say)listen();
}
async function listen(rate){
 const L=live,q=L.q,take=L.take=(L.take||0)+1;L.talking=true;L.deaf=false;const ok=await speak(q.id,q.say,q.voice,rate);
 if(live!==L||L.q!==q||L.take!==take)return;if(!ok&&L.mode==='ask'){L.deaf=true;ask();}L.talking=false;
}
function passage(q){
 let t=esc(q.passage);if(q.blank)t=t.replace(/\((\d)\)/g,(m,n)=>+n===q.blank?`<mark>(${n}) ＿＿</mark>`:`(${n}) ＿＿`);
 return `<div class="passage" lang="en" tabindex="0"><b>${esc(q.title)}</b>\n${t}</div>`;
}
function ask(){
 const L=live,{q,b}=L,done=L.mode!=='ask',ready=b.charge>=E.CHARGE;
 const keepScroll=$('.passage')?.scrollTop||0,typed=$('#typed')?.value||'';
 $('#ask').innerHTML=`<div class="kind"><span>${E.KIND[q.kind]}</span>${q.back?'<span class="back">錯題小怪，傷害 1.5 倍</span>':''}<b style="margin-left:auto">${b.combo>1?`連對 ${b.combo}`:''}</b></div>
 ${q.passage?passage(q):''}${q.ask?`<small>${q.ask}</small>`:''}
 ${q.say?`<div class="row"><button class="btn" data-a="replay">${IC.play}再聽一次</button><button class="btn" data-a="slow">慢速</button></div>${L.deaf&&!done?'<p class="hint">沒聽到聲音嗎？再按一次播放。還是沒有的話，<button class="btn" data-a="skiplisten">關掉聽力題</button></p>':''}`:''}
 <p class="stem ${q.kind==='word'?'word':''}" ${/[\u4e00-\u9fff]/.test(q.stem)?'':'lang="en"'}>${esc(q.stem)}</p>${q.kind==='word'?`<small lang="en">${esc(q.sub)}</small>`:''}
 ${q.accept?`<form id="fill" class="row"><input id="typed" aria-label="你聽到的答案" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${done?'disabled':''} value="${esc(done?L.said:typed)}"><button class="btn go" ${done?'disabled':''}>送出</button></form>`
 :`<div class="opts ${!q.fixed&&q.options.every(o=>o.length<15)&&q.options.length===4?'two':''}">${q.options.map((o,i)=>`<button data-a="pick" data-v="${i}" ${done?'disabled':''} class="${done&&i===q.answer?'yes':done&&i===L.said?'no':''} ${L.gone===i&&L.hinted?'gone':''}">${esc(o)}</button>`).join('')}</div>`}
 ${L.hinted&&!done&&L.hintText?`<p class="hint">${esc(L.hintText)}</p>`:''}
 ${done?`<div class="sheet ${L.ok?'good':''}" role="status"><h3>${L.ok?(L.note==='learned'?'打贏了！這題學會了':L.note==='hurt'?'答對！明天再贏一次就學會':'答對！'):`答案是 ${esc(E.answerOf({...q}))}`}</h3>${q.say?`<p lang="en">${esc(q.say)}</p>`:''}<p>${esc(q.why)}</p>${q.passage||q.kind==='word'||q.kind==='cloze'?'':`<small>${esc(q.zh)}</small>`}<button class="btn go" data-a="next">${b.over?'看結果':'繼續'}</button></div>`
 :`<div class="tools"><button class="btn" data-a="hint" ${b.hints&&!L.hinted?'':'disabled'}>提示 ${b.hints}</button><button class="btn super ${ready?'ready':''}" data-a="super" ${ready?'':'disabled'}>${ready?E.HEROES[b.hero].superZh:`大招 ${b.charge}/${E.CHARGE}`}</button></div>`}`;
 const p=$('.passage');if(p)p.scrollTop=keepScroll;
 if(done)$('.sheet').scrollIntoView({block:'nearest'});
}
function submit(said){
 const L=live;if(!L||L.mode!=='ask'||L.quit)return;
 const {q,b}=L,ok=E.isRight(q,said);hush();L.talking=false;L.said=said;L.ok=ok;L.mode='read';
 L.streak=ok?L.streak+1:0;S.rating[b.exam]=E.nextRating(S.rating[b.exam],ok,L.streak);
 L.note=E.review(S.book,q.id,ok);if(L.note==='learned')L.learned++;
 if(S.week.from!==monday())S.week={from:monday(),right:0,total:0};
 S.week.total++;if(ok){S.week.right++;if(++S.toBox>=10){S.toBox=0;S.boxes++;toast('拿到一個寶箱');}}
 keep();show(E.answer(b,q,ok));ask();
}
function hint(){
 const L=live,{q,b}=L;if(!b.hints||L.hinted||L.mode!=='ask')return;
 b.hints--;L.hinted=true;L.gone=-1;
 if(q.options&&!q.fixed){const bad=q.options.map((_,i)=>i).filter(i=>i!==q.answer);L.gone=bad[Math.floor(Math.random()*bad.length)];}
 L.hintText=q.kind==='word'?'':q.say&&q.accept?`開頭是「${q.accept[0][0]}」，${q.accept[0].length} 個字元`:q.zh;ask();
}
function finish(){
 const L=live,b=L.b;if(L.done)return;L.done=true;hush();L.score=E.score(b);
 const r=E.rewards(b);L.gain=Math.max(-S.trophies,r.trophies);L.coins=r.coins;
 S.trophies+=L.gain;S.peak=Math.max(S.peak,S.trophies);S.coins+=r.coins;S.games++;if(b.over==='win')S.wins++;
 L.unlocked=Object.values(E.HEROES).find(h=>h.need&&S.peak>=h.need&&S.peak-L.gain<h.need&&L.gain>0);
 keep();push();sfx(b.over==='win'?'win':'lose',S.mute);result();
}
function result(){
 const L=live,b=L.b,a=L.against,n=b.right+b.wrong,bad=[...new Set(b.log.filter(x=>!x.ok).map(x=>x.id))].map(E.question),up=S.rating[b.exam]-L.startRating;
 tabs.hidden=false;app.className='';
 app.innerHTML=`<h1 class="light" style="text-align:center">${b.over==='win'?'你拿下夜市了':b.over==='time'?'時間到，機台還站著':'被打趴了'}</h1>
 <div class="stage" style="margin-top:12px">${SCENE}<div class="me alone">${b.over==='win'?HERO_ART[S.hero]:FOE_ART[b.foes[b.foe].id]}</div></div>
 <section class="card stack">${a?`<div class="vs"><div><b>你</b><p class="num">${L.score}</p><small>答對 ${b.right}/${n}</small></div><b>對</b><div><b>${esc(a.card.n)}</b><p class="num">${a.score}</p><small>答對 ${a.right}/${a.right+a.wrong}</small></div></div><h2 style="text-align:center">${L.score>a.score?'你贏了！':L.score===a.score?'平手！':'這次輸了，再來一場？'}</h2>`:`<div class="row between"><div><small>得分</small><p class="num">${L.score}</p></div><div style="text-align:right"><small>答對</small><p class="num">${b.right}/${n}</p></div></div>`}
 <div class="row" style="flex-wrap:wrap"><span class="pill">${IC.cup}${L.gain>=0?'+':''}${L.gain}</span><span class="pill">${IC.coin}+${L.coins}</span><span>最高連對 ${b.best}</span></div>
 ${L.unlocked?`<p class="note" style="margin:0">解鎖新角色：<b>${L.unlocked.zh}</b></p>`:''}${L.learned?`<p>打倒 ${L.learned} 隻錯題小怪，學會了。</p>`:''}${Math.abs(up)>=.1?`<p>${up>0?'答得不錯，接下來會多出一點難題。':'接下來的題目會簡單一點。'}</p>`:''}
 <button class="btn go wide" data-a="share">${a?'回敬戰帖':'下戰帖'}</button><div class="row"><button class="btn wide" data-a="again">再打一場</button><button class="btn wide" data-a="go" data-v="home">回首頁</button></div></section>
 ${bad.length?`<section class="card"><h2>這場的錯題</h2><p style="margin:4px 0 12px">下次會變成小怪回來。</p><ul class="list">${bad.map(q=>wrongItem(q)).join('')}</ul></section>`:''}`;
 scrollTo(0,0);
}
async function copy(text,msg){try{await navigator.clipboard.writeText(text);toast(msg);}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();toast(ok?msg:'複製失敗，請再按一次');}}
async function share(){
 const L=live,b=L.b,url=challengeLink(S,{exam:b.exam,diff:b.diff,score:L.score,right:b.right,wrong:b.wrong},site()),text=`${S.name} 在夜市亂鬥拿了 ${L.score} 分，換你了！`;
 if(navigator.share){try{await navigator.share({text,url});return;}catch(e){if(e.name==='AbortError')return;}}
 copy(text+'\n'+url,'已複製，貼給朋友吧');
}
function take(c){if(!c)return false;keepRival(S,c.card);duel=c.card.i===S.id?null:c;keep();return true;}

/* 雲端：只有用過房間的人才會載入 */
const cloud=()=>import('./cloud.js');
async function push(){if(!S.room||!room.uid)return;try{await (await cloud()).publish(S.room,cardOf(S));}catch{}}
async function connect(){
 const c=await cloud();await c.publish(S.room,cardOf(S));
 await c.watch(S.room,cards=>{let changed=false;for(const x of cards)changed=keepRival(S,x)||changed;if(changed){keep();if(!live&&S.name&&(view==='home'||view==='pals')&&!document.activeElement?.matches('input,textarea'))draw();}},()=>{room.msg='雲端連線斷了，重新整理會再試一次。';});
}
async function cloudDo(fn){
 if(room.busy)return;room.busy=true;room.msg='連線中…';const c=await cloud().catch(()=>null);
 // 登入視窗要緊接在按鈕後面開，所以先不重畫
 try{if(!c)throw 0;room.uid=await c.login();await fn(c);keep();await connect();room.msg='已連線，獎盃會自動更新。';}catch(e){room.msg=c?c.why(e):'連不上雲端。';}
 room.busy=false;if(view==='pals'&&!live)draw();
}
async function resume(){if(!S.room)return;try{room.uid=await (await cloud()).signedIn();if(room.uid){await connect();room.msg='已連線，獎盃會自動更新。';}}catch{room.msg='雲端暫時連不上，重新整理會再試一次。';}if(view==='pals'&&!live)draw();}

/* 按鈕 */
const act={
 go:v=>{live=null;view=v;draw();scrollTo(0,0);},
 exam:v=>{S.exam=v;keep();draw();},diff:v=>{S.diff=+v;keep();draw();},book:v=>{bookTab=v;draw();},
 hero:v=>{S.hero=v;keep();push();draw();},
 up:v=>{const c=E.upgradeCost(S.levels[v]);if(S.coins<c||S.levels[v]>=E.MAXLV)return;S.coins-=c;S.levels[v]++;keep();sfx('super',S.mute);draw();},
 fight:()=>startFight(),duel:()=>{const d=duel;duel=null;startFight(d);},noduel:()=>{duel=null;draw();},again:()=>startFight(),
 pick:v=>submit(+v),next:()=>live.b.over?finish():nextQ(),hint,share,
 replay:()=>listen(),slow:()=>listen(.75),skiplisten:()=>{S.mute=true;keep();live.queue=[];nextQ();},
 super:()=>{const L=live;if(L.mode!=='ask')return;const ev=E.useSuper(L.b);if(!ev.length)return;show(ev);if(L.b.over)setTimeout(finish,700);else ask();},
 quit:()=>{const L=live;L.quit=true;hush();L.talking=false;$('#ask').innerHTML='<h2>要離開這場嗎？</h2><p>離開算輸，會扣一點獎盃。答過的題目會留著。</p><button class="btn go" data-a="stay">繼續打</button><button class="btn" data-a="giveup">離開</button>';},
 stay:()=>{live.quit=false;ask();},giveup:()=>{live.b.over='lose';finish();},
 box:()=>{
  S.boxes--;const lv=E.pickLevel(S.rating[S.exam]),left=WORDS.filter(w=>!S.cards.includes(w[2])),near=left.filter(w=>w[0]===lv),pool=near.length?near:left,w=pool[Math.floor(Math.random()*pool.length)],c=30+Math.floor(Math.random()*31)+(w?0:40);
  S.coins+=c;if(w)S.cards.push(w[2]);keep();sfx('win',S.mute);
  app.innerHTML=top()+`<section class="card stack" style="text-align:center"><h1>寶箱打開了</h1><p><span class="pill">${IC.coin}+${c}</span></p>${w?`<p class="num" lang="en">${w[2]}</p><p>${w[3]} ${w[4]}</p><p lang="en">${esc(w[5])}</p><small>${esc(w[6])}</small>`:'<p>單字卡全部收集完了！</p>'}${S.boxes?`<button class="btn" data-a="box">再開一個（${S.boxes}）</button>`:''}<button class="btn go" data-a="go" data-v="home">收下</button></section>`;scrollTo(0,0);},
 flip:(v,e)=>{const s=e.querySelector('[hidden],[data-x]');s.dataset.x=1;s.hidden=!s.hidden;e.setAttribute('aria-expanded',!s.hidden);},
 mute:()=>{S.mute=!S.mute;keep();draw();},
 paste:()=>{const c=readChallenge($('#paste').value);if(!c)return toast('讀不到戰帖，請貼上整段訊息');if(c.card.i===S.id)return toast('這是你自己的戰帖');take(c);view='home';draw();scrollTo(0,0);},
 copyroom:()=>copy(S.room,'已複製房號'),
 make:()=>cloudDo(async c=>{S.room=await c.create();}),
 join:()=>{const code=$('#code').value.trim().toUpperCase();cloud().then(c=>c.CODE.test(code)?cloudDo(async c=>{await c.join(code);S.room=code;}):toast('房號是 8 個英文或數字'));},
 relog:()=>cloudDo(async()=>{}),
 leave:()=>{const code=S.room;S.room='';room.msg='';keep();cloud().then(c=>c.leave(code)).catch(()=>{});draw();},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled)act[t.dataset.a]?.(t.dataset.v,t);});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='fill'){const v=$('#typed').value;if(v.trim())submit(v);}
 if(e.target.id==='start'){
  const n=cleanName($('#name').value),s=+$('#score').value;if(!n)return toast('先取個暱稱吧');
  // ETS 對照：聽讀合計約 550 起是 B1、785 起是 B2、945 起是 C1
  const r=s<350?1:s<550?1.4:s<785?2:s<945?2.7:3;S.name=n;S.rating={toeic:r,ielts:r};keep();view='home';draw();scrollTo(0,0);
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live?.talking){hush();live.talking=false;}});
function fromLink(){const c=readChallenge(location.hash);if(!c)return;take(c);history.replaceState(null,'',location.pathname+location.search);if(!live){view='home';draw();}}
addEventListener('hashchange',fromLink);
draw();fromLink();resume();
