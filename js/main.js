import * as E from './engine.js';
import {WORDS,TOPICS} from './words.js';
import {heroArt,hatArt,FOE_ART,SCENES,IC} from './art.js';
import {S,setS,keep,$,app,tabs,esc,EXAM,sfx,toast,seg,me,pct,wide,quests,wrongItem,copy,onSave} from './ui.js';
import {cleanName,cardOf,keepRival,monday,setPlan,today,backup,restore,clean} from './store.js';
import {readChallenge} from './share.js';
import * as B from './battle.js';
import {decide,mark} from './sync.js';

let view='home',duel=null,sub={learn:'practice',heroes:'heroes'},room={busy:false,msg:''},acct={uid:'',mail:'',busy:false,msg:'',choice:null},deck=null,pending=null,box=null;
const rivals=()=>Object.values(S.rivals).sort((a,b)=>b.u-a.u);
const daysTo=d=>{const [y,m,x]=d.split('-').map(Number),n=new Date();return Math.round((new Date(y,m-1,x)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);};
const claimable=()=>E.ROAD.filter(([t,k])=>!['hero','map'].includes(k)&&t<=S.peak&&!S.road.includes(t));
const h1=t=>`<h1 class="light">${t}</h1>`;

/* 頁面 */
const planFields=(e,p)=>{const [lo,hi,st,eg]=e==='toeic'?[10,990,5,650]:[0,9,.5,5.5],f=(k,t,ph)=>`<div><label for="${e}-${k}">${t}</label><input id="${e}-${k}" type="number" inputmode="decimal" min="${lo}" max="${hi}" step="${st}" placeholder="${ph}" value="${p[k]??''}"></div>`;return `<fieldset><legend>${EXAM[e]}</legend><div class="two">${f('now','現在幾分','例如 '+eg)}${f('goal','目標','可不填')}</div><label for="${e}-date">考試日期</label><input id="${e}-date" type="date" value="${p.date}"></fieldset>`;};
const readPlan=e=>({now:$(`#${e}-now`).value,goal:$(`#${e}-goal`).value,date:$(`#${e}-date`).value});
function setup(){
 return `${h1('夜市亂鬥英文')}<p class="light" style="margin:6px 0 12px">三分鐘一場，用英文打倒夾娃娃機王。</p>
 <div class="stage">${SCENES[0]}<div class="me">${heroArt('boba')}</div><div class="you">${FOE_ART.claw}</div></div>
 <form class="card stack" id="start"><div><label for="name">你的暱稱</label><input id="name" maxlength="12" autocomplete="off" required></div>
 <div><label for="score">多益大概幾分？</label><input id="score" type="number" inputmode="numeric" min="10" max="990" step="5" placeholder="例如 650" required><small>用來決定題目難度，之後會看答對率自己調整，也隨時能在「我的」修改。</small></div>
 <button class="btn go big">進夜市</button></form>
 <section class="card stack"><h2>之前玩過？</h2><p>登入同一個 Google 帳號，把進度拿回來。</p><button class="btn" data-a="login" ${acct.busy?'disabled':''}>用 Google 登入</button><p role="status">${esc(acct.msg)}</p></section>`;
}
const top=()=>`<div class="bar"><button class="who" data-a="go" data-v="me"><span class="face">${me()}</span><b>${esc(S.name)}</b></button><button class="pill" data-a="go" data-v="road" aria-label="獎盃 ${S.trophies}，看獎盃路">${IC.cup}${S.trophies}</button><button class="pill" data-a="shop" aria-label="金幣 ${S.coins}，看配件">${IC.coin}${S.coins}</button></div>`;
function home(){
 const r=rivals()[0],feat=E.featuredMode(),qs=E.questsFor(),t=today(S),got=claimable().length,nextR=E.ROAD.find(x=>x[0]>S.peak),dates=Object.entries(S.plan).filter(([,p])=>p.date&&daysTo(p.date)>=0),map=E.MAPS[S.map];
 return top()+(duel?`<div class="note stack"><p><b>${esc(duel.card.n)}</b> 向你下戰帖：${E.MODES[duel.mode].zh}・${EXAM[duel.exam]}・${E.DIFF[duel.diff].zh}，得分 <b>${duel.score}</b></p><div class="row"><button class="btn go" data-a="duel">接受挑戰</button><button class="btn" data-a="noduel">先不要</button></div></div>`:'')+
 `<div class="stage">${SCENES[S.map]}${r?`<div class="me">${me()}</div><div class="you flip">${heroArt(r.h,r.x)}</div><span class="tag" style="left:12px">你 ${S.trophies}</span><span class="tag" style="right:12px">${esc(r.n)} ${r.t}</span>`:`<div class="me alone">${me()}</div>`}
 <button class="turn" style="left:8px" data-a="map" data-v="-1" aria-label="上一張地圖">‹</button><button class="turn" style="right:8px" data-a="map" data-v="1" aria-label="下一張地圖">›</button><span class="place">${map.zh}</span></div>
 <div class="modes" role="group" aria-label="模式">${Object.entries(E.MODES).map(([id,m])=>`<button data-a="mode" data-v="${id}" aria-pressed="${id===S.mode}"><b>${m.zh}</b>${id===feat?'<i>金幣加倍</i>':''}</button>`).join('')}</div>
 <p class="light" style="margin:8px 0 10px">${E.MODES[S.mode].text}</p>
 <div class="stack"><div class="two">${seg('exam',Object.entries(EXAM),S.exam,'考試')}${seg('diff',E.DIFF.map((d,i)=>[i,d.zh]),S.diff,'敵人強度')}</div>
 <button class="btn go big" data-a="fight">開打</button></div>
 ${S.boxes?`<button class="btn wide" style="margin-top:14px" data-a="box">${IC.box}打開寶箱（${S.boxes}）</button>`:''}
 <section class="card"><h2>今天的任務</h2><ul class="list" style="margin-top:10px">${qs.map(([k,n,txt],i)=>{const v=Math.min(n,t.n[k]||0),ok=t.paid.includes(i);return `<li class="quest"><div><b>${txt}</b>${wide(v/n*100,`${v}/${n}`)}</div><span>${ok?IC.tick:`${v}/${n}`}</span></li>`;}).join('')}</ul><small>每個 40 金幣，三個都完成多一個寶箱。每天換一批，沒做也沒關係。</small></section>
 <button class="card go2" data-a="go" data-v="road"><h2>獎盃路</h2>${nextR?`<p>再 ${nextR[0]-S.peak} 個獎盃：${B.roadText(nextR)}</p>${wide(S.peak/nextR[0]*100,`${S.peak}/${nextR[0]}`)}`:'<p>全部走完了！</p>'}${got?`<p><b>有 ${got} 個獎勵可以領</b></p>`:''}</button>
 <section class="card"><h2>考試準備</h2>${dates.length?dates.map(([e,p])=>`<p>${EXAM[e]}${p.goal!==null?`，目標 ${p.goal}`:''}：<b>${daysTo(p.date)?`還有 ${daysTo(p.date)} 天`:'就是今天，加油'}</b></p>`).join(''):'<p>還沒設定考試日期。</p>'}<p>你的題目：多益 ${E.bandName(S.rating.toeic)}，雅思 ${E.bandName(S.rating.ielts)}</p><button class="btn" style="margin-top:10px" data-a="go" data-v="me">修改我的資料</button></section>`;
}
function road(){
 return top()+h1('獎盃路')+`<section class="card"><p>你最高拿過 <b>${S.peak}</b> 個獎盃。輸了也不會收回獎勵。</p><ul class="list" style="margin-top:12px">${E.ROAD.map(r=>{const [t,k]=r,on=S.peak>=t,auto=k==='hero'||k==='map',got=S.road.includes(t);return `<li class="rank"><span class="pill ${on?'':'dim'}">${IC.cup}${t}</span><div class="row">${k==='hero'?`<span class="face">${heroArt(r[2])}</span>`:k==='hat'?`<span class="face">${hatArt(r[2])}</span>`:k==='box'?IC.box:k==='coins'?IC.coin:''}<b>${B.roadText(r)}</b></div>${!on?IC.lock:auto||got?IC.tick:`<button class="btn go" data-a="claim" data-v="${t}">領取</button>`}</li>`;}).join('')}</ul></section>`;
}
function heroes(){
 const shop=sub.heroes==='hats';
 return top()+h1('角色')+`<div style="margin:12px 0">${seg('sub-heroes',[['heroes','角色'],['hats','配件']],sub.heroes,'角色或配件')}</div>`+(shop?
 `<div class="heroes">${S.hats.length?`<article class="${S.hat?'':'on'}">${heroArt(S.hero)}<h3>不戴</h3><button class="btn" data-a="wear" data-v="" ${S.hat?'':'disabled'}>拿下來</button></article>`:''}${Object.entries(E.HATS).map(([id,zh])=>{const own=S.hats.includes(id);return `<article class="${S.hat===id?'on':''}">${heroArt(S.hero,id)}<h3>${zh}</h3>${own?`<button class="btn go" data-a="wear" data-v="${id}" ${S.hat===id?'disabled':''}>${S.hat===id?'戴著':'戴上'}</button>`:`<button class="btn" data-a="buy" data-v="${id}" ${S.coins<E.HATCOST[id]?'disabled':''}>${IC.coin}${E.HATCOST[id]}</button>`}</article>`;}).join('')}</div><p class="light" style="margin-top:12px">配件只改外觀，朋友也看得到。</p>`
 :`<div class="heroes">${Object.entries(E.HEROES).map(([id,h])=>{
  const lv=S.levels[id],st=E.heroStats(id,lv),open=S.peak>=h.need,cost=E.upgradeCost(lv);
  return `<article class="${id===S.hero?'on':''} ${open?'':'locked'}">${heroArt(id,open?S.hat:'')}<h3>${h.zh}</h3><small>${h.role}・等級 ${lv}<br>血 ${st.hp}・攻 ${st.atk}</small><dl><dt>大招 ${h.superZh}</dt><dd>${h.superText}</dd><dt>道具 ${h.gad[0]}</dt><dd>${h.gad[1]}</dd><dt>被動 ${h.pas[0]}${lv<5?'（5 級）':''}</dt><dd>${h.pas[1]}</dd></dl>${open?
   `<button class="btn ${id===S.hero?'':'go'}" data-a="hero" data-v="${id}" ${id===S.hero?'disabled':''}>${id===S.hero?'出場中':'選來出場'}</button><button class="btn" style="margin-top:4px" data-a="up" data-v="${id}" ${lv>=E.MAXLV||S.coins<cost?'disabled':''}>${lv>=E.MAXLV?'滿級':`升級 ${IC.coin}${cost}`}</button>`:`<button class="btn" disabled>${IC.cup}${h.need} 解鎖</button>`}</article>`;}).join('')}</div>`);
}
const kindsOf=e=>[...new Set(E.BANK[e].map(q=>q.kind))];
function learn(){
 const now=Date.now(),list=Object.entries(S.book).sort((a,b)=>a[1].due-b[1].due),have=new Set(S.cards),due=E.dueIds(S.book,S.exam).length,w=sub.learn;
 const flashDue=WORDS.filter(x=>S.flash[x[2]]?.due<=now).length,known=Object.values(S.flash).filter(f=>f.box>=3).length;
 const body=w==='practice'?`<section class="card stack"><h2>不限時練習</h2><p>沒有敵人，慢慢想，看完解析再繼續。</p>${seg('exam',Object.entries(EXAM),S.exam,'考試')}<ul class="list">${kindsOf(S.exam).map(k=>{const s=S.kinds[k]||[0,0];return `<li class="quest"><div><b>${E.KIND[k]}</b>${s[1]?wide(pct(s))+`<small>答對 ${s[0]}/${s[1]}，${pct(s)}%</small>`:'<br><small>還沒做過</small>'}</div><button class="btn go" data-a="practice" data-v="${k}">練</button></li>`;}).join('')}</ul></section>
 <section class="card stack"><h2>錯題複習</h2><p>${due?`${EXAM[S.exam]}有 ${due} 題可以複習。`:`${EXAM[S.exam]}現在沒有要複習的錯題。`}</p><button class="btn go" data-a="practicewrong" ${due?'':'disabled'}>開始複習</button></section>
 <section class="card stack"><h2>單字閃卡</h2><p>一次 10 張，忘記的會早點回來。${flashDue?`有 ${flashDue} 張該複習了。`:''}已經記熟 ${known}/${WORDS.length} 個。</p><button class="btn go" data-a="flash">翻卡片</button></section>`
 :w==='wrong'?`<div class="card">${list.length?`<ul class="list">${list.map(([id,x])=>wrongItem(E.question(id),`・錯 ${x.n} 次・${x.due<=now?'下一場可能出現':'明天再來一次就學會了'}`)).join('')}</ul>`:'<p>目前沒有錯題小怪。答錯的題目會跑來這裡，答對兩次才會消失。</p>'}</div>`
 :`<div class="card">${have.size?`<p style="margin-bottom:12px">點卡片看中文，可以拿給朋友互考。</p>${Object.entries(TOPICS).map(([t,zh])=>{const l=WORDS.filter(x=>x[1]===t&&have.has(x[2]));return l.length?`<h3 style="margin:12px 0 6px">${zh}</h3><div class="stack">${l.map(x=>`<button class="wcard" data-a="flip" aria-expanded="false"><b lang="en">${x[2]}</b> <small>${x[3]}</small><br><span lang="en">${esc(x[5])}</span><span hidden><br>${x[4]}：${esc(x[6])}</span></button>`).join('')}</div>`:'';}).join('')}`:'<p>還沒有單字卡。每答對 10 題有一個寶箱，裡面會有一張。</p>'}</div>`;
 return top()+h1('練習場')+`<div style="margin-top:12px">${seg('sub-learn',[['practice','練習'],['wrong',`錯題 ${list.length}`],['cards',`單字卡 ${have.size}`]],w,'練習分類')}</div>${body}`;
}
function pals(){
 const week=monday(),all=[cardOf(S),...rivals()],p=c=>c.m===week&&c.a?Math.round(c.r/c.a*100):null;
 return top()+h1('朋友')+`<section class="card"><h2>獎盃榜</h2><ul class="list" style="margin-top:10px">${all.sort((a,b)=>b.t-a.t).map(c=>`<li class="rank">${heroArt(c.h,c.x)}<div><b>${esc(c.n)}</b>${c.i===S.id?'（你）':''}<br><small>${p(c)===null?'這週還沒打':`本週答對 ${c.r} 題，正確率 ${p(c)}%`}</small></div><span class="pill">${IC.cup}${c.t}</span></li>`).join('')}</ul>${all.length<2?'<p style="margin-top:12px">還沒有對手。傳一張戰帖給朋友，對方打完回傳，你就會看到對方的獎盃。</p>':''}</section>
 <section class="card stack"><h2>戰帖</h2><p>打完一場，在結算畫面按「下戰帖」就能傳給朋友。對方會打同一關，但拿自己程度的題目。</p><div><label for="paste">收到的連結貼這裡</label><textarea id="paste" placeholder="把朋友傳來的整段訊息貼上"></textarea></div><button class="btn go" data-a="paste">讀取戰帖</button></section>
 <section class="card stack"><h2>雲端房間</h2><p>兩個人進同一個房間，獎盃和本週正確率會自動更新。要用 Google 登入。</p>${S.room?`<p>你們的房號</p><p class="num" style="font-size:34px" translate="no">${esc(S.room)}</p><div class="row"><button class="btn go" data-a="copyroom">複製房號</button><button class="btn" data-a="leave">離開房間</button></div>${acct.uid?'':'<button class="btn" data-a="relog">重新登入並同步</button>'}`:`<button class="btn go" data-a="make" ${room.busy?'disabled':''}>開一個房間</button><div><label for="code">或輸入朋友的房號</label><input id="code" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="8 個英文或數字"></div><button class="btn" data-a="join" ${room.busy?'disabled':''}>加入</button>`}<p role="status">${esc(room.msg)}</p></section>`;
}
const sum=s=>`獎盃 ${s.trophies}、贏 ${s.wins} 場、答對 ${E.total(s)[0]} 題`;
function account(){
 const c=acct.choice;
 return `<section class="card stack" id="account"><h2>帳號備份</h2>${c?`<p>${c.state?'這支手機和雲端的進度不一樣，要用哪一份？沒選的那份也會留在這支手機，可以再換回來。':'這支手機的進度是用另一個帳號存的。要存進現在這個帳號嗎？'}</p><button class="btn go" data-a="keepmine">用這支手機的<br>${sum(S)}</button>${c.state?`<button class="btn go" data-a="keepcloud">用雲端的（${esc(c.state.name)}）<br>${sum(c.state)}</button>`:''}`
 :acct.uid?`<p>已登入 <b>${esc(acct.mail)}</b>。打完一場會自動備份，換手機登入同一個帳號就會回來。</p><div class="row"><button class="btn wide" data-a="syncnow" ${acct.busy?'disabled':''}>立即同步</button><button class="btn wide" data-a="logout">登出</button></div>`
 :`<p>用 Google 登入，進度會自動備份。換手機、清掉瀏覽資料都不怕。現在的進度會留著。</p><button class="btn go" data-a="login" ${acct.busy?'disabled':''}>用 Google 登入並備份</button>`}<p role="status">${esc(acct.msg)}</p></section>`;
}
function mine(){
 const [r,n]=E.total(S),weak=Object.entries(S.kinds).filter(([,k])=>k[1]>=5).sort((a,b)=>pct(a[1])-pct(b[1]))[0],kinds=Object.entries(S.kinds).filter(([,k])=>k[1]),now=new Date(),days=[...Array(14)].map((_,i)=>E.dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-13+i)));
 return top()+h1('我的')+account()+`<form class="card stack" id="profile"><h2>個人資料</h2><div><label for="nick">暱稱</label><input id="nick" maxlength="12" autocomplete="off" required value="${esc(S.name)}"></div>${planFields('toeic',S.plan.toeic)}${planFields('ielts',S.plan.ielts)}<small>改了「現在幾分」，那個考試的題目難度會重新設定。目標和日期不影響題目。朋友看不到你的分數。</small><button class="btn go">儲存</button></form>
 <section class="card stack"><h2>學習紀錄</h2><div class="row between"><div><small>總共答對</small><p class="num">${r}</p></div><div><small>正確率</small><p class="num">${pct([r,n])}%</p></div><div><small>贏的場數</small><p class="num">${S.wins}</p></div></div>
 <div><small>最近 14 天</small><div class="days" role="img" aria-label="最近 14 天玩了 ${days.filter(d=>S.days.includes(d)).length} 天">${days.map(d=>`<i class="${S.days.includes(d)?'on':''}">${+d.slice(8)}</i>`).join('')}</div></div>
 ${kinds.length?`<ul class="list">${kinds.sort((a,b)=>pct(a[1])-pct(b[1])).map(([k,v])=>`<li class="quest"><div><b>${E.KIND[k]}</b>${wide(pct(v))}</div><span>${pct(v)}%</span></li>`).join('')}</ul>`:'<p>打一場之後，這裡會顯示各題型的正確率。</p>'}${weak&&pct(weak[1])<80?`<p>目前比較弱的是<b>${E.KIND[weak[0]]}</b>。</p>${kindsOf(S.exam).includes(weak[0])?`<button class="btn go" data-a="practice" data-v="${weak[0]}">去練這個</button>`:''}`:''}</section>
 <section class="card"><h2>成就 ${S.badges.length}/${E.BADGES.length}</h2><div class="badges">${E.BADGES.map(b=>`<div class="${S.badges.includes(b[0])?'on':''}">${S.badges.includes(b[0])?IC.cup:IC.lock}<b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}</div></section>
 <section class="card stack"><h2>設定</h2><button class="btn" data-a="quiet" aria-pressed="${!S.quiet}">音效：${S.quiet?'關':'開'}</button><button class="btn" data-a="mute" aria-pressed="${!S.mute}">對戰出聽力題：${S.mute?'關':'開'}</button></section>
 <section class="card stack"><h2>手動備份</h2><p>不想登入的話，複製備份碼存到記事本，換手機時貼上來。</p><button class="btn go" data-a="backup">複製備份碼</button>${pending?`<div class="note stack" style="margin:0"><p>要換成 <b>${esc(pending.name)}</b> 的進度嗎？獎盃 ${pending.trophies}、贏 ${pending.wins} 場。這支手機現在的進度會被蓋掉。</p><div class="row"><button class="btn go" data-a="dorestore">換成這份</button><button class="btn" data-a="norestore">取消</button></div></div>`:`<div><label for="code2">還原備份</label><textarea id="code2" placeholder="貼上備份碼"></textarea></div><button class="btn" data-a="restore">讀取備份</button>`}${oldSave()&&!pending?'<button class="btn" data-a="undo">拿回上次被換掉的進度</button>':''}</section>
 <p class="light" style="margin-top:14px">夜市亂鬥是原創遊戲，和 Supercell 沒有關係。題目都是自編，不是官方考題。聽力是 AI 配音。</p>`;
}
const VIEWS={home,road,heroes,learn,pals,me:mine};
function draw(){
 if(!S.name||view==='me'||view==='pals')cloud().then(c=>c.ready()).catch(()=>{});
 app.className='';tabs.hidden=!S.name;app.innerHTML=S.name?VIEWS[view]():setup();
 tabs.innerHTML=[['home','fight','對戰'],['learn','learn','練習'],['heroes','hero','角色'],['pals','pals','朋友'],['me','book','我的']].map(([v,i,t])=>`<button data-a="go" data-v="${v}" ${v===view||(v==='home'&&view==='road')?'aria-current="page"':''}>${IC[i]}${t}</button>`).join('');
}
const go=v=>{B.quit();deck=null;box=null;view=v;draw();scrollTo(0,0);};
const again=()=>{const y=scrollY;draw();scrollTo(0,y);};

/* 寶箱：獎勵一開始就決定並存好，敲的動作只是揭曉 */
function openBox(){
 if(!S.boxes)return go('home');
 S.boxes--;const r=E.rollBox(),lv=E.pickLevel(S.rating[S.exam]),left=WORDS.filter(w=>!S.cards.includes(w[2])),near=left.filter(w=>w[0]===lv),pool=near.length?near:left,w=pool[Math.floor(Math.random()*pool.length)],hats=Object.keys(E.HATS).filter(h=>!S.hats.includes(h)&&h!=='crown'),hat=hats.length&&(r===3||(r===2&&Math.random()<.4))?hats[Math.floor(Math.random()*hats.length)]:'';
 const c=E.RARE[r][2]+(w?0:40);S.coins+=c;if(w)S.cards.push(w[2]);if(hat)S.hats.push(hat);keep();box={r,step:0,c,w,hat};drawBox();
}
function drawBox(done=false){
 const {r,step,c,w,hat}=box;
 app.innerHTML=top()+`<section class="card stack chest r${step}" style="text-align:center"><h1>${E.RARE[step][0]}寶箱</h1>${done?`<p><span class="pill">${IC.coin}+${c}</span></p>${hat?`<div class="face big">${hatArt(hat)}</div><p>新配件：<b>${E.HATS[hat]}</b></p>`:''}${w?`<p class="num" lang="en">${w[2]}</p><p>${w[3]} ${w[4]}</p><p lang="en">${esc(w[5])}</p><small>${esc(w[6])}</small>`:'<p>單字卡全部收集完了！</p>'}${S.boxes?`<button class="btn" data-a="box">再開一個（${S.boxes}）</button>`:''}<button class="btn go" data-a="go" data-v="home">收下</button>`:`<button class="crate" data-a="tap" aria-label="敲寶箱">${IC.box}</button><p>敲敲看，運氣好會升級</p>`}</section>`;scrollTo(0,0);
}
/* 閃卡 */
const GAP=[0,1,3,7,16,30];
function startFlash(){
 const now=Date.now(),lv=S.rating[S.exam],due=WORDS.filter(w=>S.flash[w[2]]?.due<=now),fresh=E.shuffle(WORDS.filter(w=>!S.flash[w[2]])).sort((a,b)=>Math.abs(a[0]-lv)-Math.abs(b[0]-lv));
 deck={list:[...due,...fresh].slice(0,10),i:0,open:false,ok:0};drawFlash();
}
function drawFlash(){
 const d=deck,w=d.list[d.i];
 app.innerHTML=top()+(w?`<section class="card stack" style="text-align:center"><small>${d.i+1}/${d.list.length}・${TOPICS[w[1]]}</small><p class="num" lang="en">${w[2]}</p><p lang="en">${esc(w[5])}</p>${d.open?`<p><b>${w[3]} ${w[4]}</b></p><small>${esc(w[6])}</small><div class="row"><button class="btn wide" data-a="card" data-v="0">忘了</button><button class="btn go wide" data-a="card" data-v="1">記得</button></div>`:'<button class="btn go" data-a="peek">看中文</button>'}<button class="btn" data-a="go" data-v="learn">先到這裡</button></section>`
 :`<section class="card stack" style="text-align:center"><h1>${d.list.length?'這輪翻完了':'今天沒有要複習的單字'}</h1>${d.list.length?`<p class="num">${d.ok}/${d.list.length}</p><p>忘記的下次會先出現。</p>`:''}<button class="btn go" data-a="go" data-v="learn">回練習場</button></section>`);scrollTo(0,0);
}

/* 戰帖和雲端：雲端只有用過房間的人才會載入 */
function take(c){if(!c)return;keepRival(S,c.card);duel=c.card.i===S.id?null:c;keep();}
const cloud=()=>import('./cloud.js');
const LOGGED='night-market-rumble-login',META='night-market-rumble-sync',OLD='night-market-rumble-old';
const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));}catch{}};
const oldSave=()=>{const x=get(OLD);return x?.name?x:null;};
const calm=()=>!B.busy()&&!deck&&!box&&!document.activeElement?.matches('input,textarea');
const refresh=()=>{if(calm()&&!B.live&&(!S.name||view==='me'||view==='home'||view==='pals'))again();};
let syncing=null,later,rerun=false;
const synced=rev=>{put(META,{uid:acct.uid,rev,mark:mark(S)});acct.msg='已備份，'+new Date().toLocaleTimeString('zh-TW',{hour:'numeric',minute:'2-digit'});};
function sync(){if(!acct.uid)return Promise.resolve();if(syncing){rerun=true;return syncing;}clearTimeout(later);return syncing=doSync().finally(()=>{syncing=null;if(rerun){rerun=false;plan();}});}
async function doSync(){
 const c=await cloud(),before=acct.msg,hadChoice=!!acct.choice;
 try{
  const remote=await c.pull(),state=remote&&clean(JSON.parse(remote.value)),what=decide({local:S,remote,remoteState:state,meta:get(META),uid:acct.uid});acct.choice=null;
  if(what==='up')synced(await c.store(JSON.stringify(S),remote?.rev||0));
  if(what==='same'||(what==='none'&&remote))synced(remote.rev);
  if(what==='down'){if(!calm()||B.live){plan();return;}useCloud(state,remote.rev);toast('進度從雲端拿回來了');}
  if(what==='ask'){acct.choice={state,rev:remote?.rev||0};acct.msg='';if(!hadChoice){if(view==='me')scrollTo(0,0);toast('兩邊進度不同，到「我的」選一份');}}
 }catch(e){if(e?.code==='moved'){plan();return;}acct.msg=c.why(e);}
 if(acct.msg!==before||hadChoice!==!!acct.choice)refresh();
}
function plan(){if(!acct.uid)return;clearTimeout(later);later=setTimeout(sync,4000);}
onSave(plan);
function useCloud(state,rev){if(S.name&&mark(S)!==mark(state))put(OLD,S);const {mute,quiet,room:here,rivals:met}=S;state={...state,mute,quiet,room:here||state.room};for(const r of Object.values(met))keepRival(state,r);setS(state);synced(rev);clearTimeout(later);}
async function push(){sync();if(!S.room||!acct.uid)return;try{await (await cloud()).publish(S.room,cardOf(S));}catch{}}
async function connect(){
 const c=await cloud();await c.publish(S.room,cardOf(S));
 await c.watch(S.room,cards=>{let changed=false;for(const x of cards)changed=keepRival(S,x)||changed;if(changed){keep();refresh();}},()=>{room.msg='雲端連線斷了，重新整理會再試一次。';});
}
async function signIn(){const c=await cloud();if(!acct.uid){Object.assign(acct,await c.login());put(LOGGED,1);}return c;}
async function login(){
 if(acct.busy)return;acct.busy=true;acct.msg='登入中…';
 try{await signIn();await sync();if(!S.name&&!acct.choice)acct.msg='這個帳號還沒有進度，從上面開始玩就會自動備份。';}catch(e){acct.msg=(await cloud().catch(()=>null))?.why(e)||'連不上雲端，檢查網路後再試一次。';}
 acct.busy=false;if(!B.live&&!deck)again();if(acct.uid&&S.room)connect().catch(()=>{});
}
async function cloudDo(fn){
 if(room.busy)return;room.busy=true;room.msg='連線中…';let c;
 try{c=await signIn();await sync();await fn(c);keep();await connect();room.msg='已連線，獎盃會自動更新。';}catch(e){room.msg=c||e?.code?(await cloud()).why(e):'連不上雲端。';}
 room.busy=false;if(view==='pals'&&!B.live)again();
}
async function resume(){
 if(!get(LOGGED)&&!S.room)return;
 try{const u=await (await cloud()).signedIn();if(!u)return;Object.assign(acct,u);put(LOGGED,1);await sync();if(S.room){await connect();room.msg='已連線，獎盃會自動更新。';}}catch{acct.msg='雲端暫時連不上，之後會再試。';}
 refresh();
}
B.onFinish(push);

/* 按鈕 */
const act={
 go,shop:()=>{sub.heroes='hats';go('heroes');},
 exam:v=>{S.exam=v;keep();again();},diff:v=>{S.diff=+v;keep();again();},mode:v=>{S.mode=v;keep();again();},
 map:v=>{const open=E.MAPS.map((m,i)=>i).filter(i=>S.peak>=E.MAPS[i].need);if(open.length<2)return toast(`${E.MAPS[1].need} 個獎盃解鎖${E.MAPS[1].zh}`);S.map=open[(open.indexOf(S.map)+ +v+open.length)%open.length];keep();again();},
 'sub-heroes':v=>{sub.heroes=v;draw();},'sub-learn':v=>{sub.learn=v;draw();},
 hero:v=>{S.hero=v;keep();push();again();},
 up:v=>{const c=E.upgradeCost(S.levels[v]);if(S.coins<c||S.levels[v]>=E.MAXLV)return;S.coins-=c;S.levels[v]++;keep();sfx('super');toast(S.levels[v]===5?`學會被動技能「${E.HEROES[v].pas[0]}」`:`升到 ${S.levels[v]} 級`);again();},
 buy:v=>{const c=E.HATCOST[v];if(S.coins<c||S.hats.includes(v))return;S.coins-=c;S.hats.push(v);S.hat=v;keep();push();sfx('win');again();},wear:v=>{S.hat=v;keep();push();again();},
 claim:v=>{const r=E.ROAD.find(x=>x[0]===+v);if(!r||S.peak<r[0]||S.road.includes(r[0]))return;S.road.push(r[0]);if(r[1]==='coins')S.coins+=r[2];if(r[1]==='box')S.boxes+=r[2];if(r[1]==='hat'&&!S.hats.includes(r[2]))S.hats.push(r[2]);keep();sfx('win');toast('領到了：'+B.roadText(r));again();},
 fight:()=>B.startFight(),duel:()=>{const d=duel;duel=null;B.startFight(d);},noduel:()=>{duel=null;draw();},again:()=>B.startFight(),
 practice:v=>B.startPractice(v),practicewrong:()=>B.startPractice('',true),endpractice:B.endPractice,reveal:()=>B.submit(B.live.q.accept?'?':-1),
 pick:v=>B.submit(+v),next:B.next,hint:B.hint,gadget:B.gadget,super:B.superMove,share:B.share,quit:B.askQuit,stay:B.stay,giveup:B.giveUp,
 replay:()=>B.listen(),slow:()=>B.listen(.75),skiplisten:()=>{S.mute=true;keep();if(B.live.b){B.live.queue=[];B.nextQ();}else B.endPractice();},
 box:openBox,tap:()=>{if(box.step<box.r){box.step++;sfx('hit');drawBox();}else{sfx('win');drawBox(true);}},
 flash:startFlash,peek:()=>{deck.open=true;drawFlash();},
 card:v=>{const w=deck.list[deck.i][2],f=S.flash[w]||{box:0};f.box=+v?Math.min(5,f.box+1):0;f.due=Date.now()+GAP[f.box]*864e5;S.flash[w]=f;deck.ok+=+v;deck.i++;deck.open=false;keep();drawFlash();},
 flip:(v,e)=>{const s=e.lastElementChild;s.hidden=!s.hidden;e.setAttribute('aria-expanded',!s.hidden);},
 mute:()=>{S.mute=!S.mute;keep();again();},quiet:()=>{S.quiet=!S.quiet;keep();again();},
 login,syncnow:()=>{acct.msg='同步中…';again();sync();},logout:()=>{cloud().then(c=>c.logout()).catch(()=>{});clearTimeout(later);put(LOGGED,null);Object.assign(acct,{uid:'',mail:'',choice:null,msg:'登出了。進度還在這支手機裡。'});again();},
 keepcloud:()=>{const c=acct.choice;acct.choice=null;useCloud(c.state,c.rev);toast('換成雲端的進度了');again();},
 keepmine:async()=>{const c=acct.choice;acct.choice=null;acct.msg='備份中…';again();if(c.state)put(OLD,c.state);try{synced(await (await cloud()).store(JSON.stringify(S),c.rev));}catch(e){if(e?.code==='moved'){await sync();}else{acct.choice=c;acct.msg=(await cloud()).why(e);}}again();},
 undo:()=>{pending=clean(oldSave());again();},
 backup:()=>copy(backup(S),'已複製備份碼，貼到記事本存好'),
 restore:()=>{const x=restore($('#code2').value);if(!x)return toast('讀不到這段備份碼');pending=x;again();},dorestore:()=>{put(OLD,S);setS(pending);pending=null;toast('進度換好了');go('home');},norestore:()=>{pending=null;again();},
 paste:()=>{const c=readChallenge($('#paste').value);if(!c)return toast('讀不到戰帖，請貼上整段訊息');if(c.card.i===S.id)return toast('這是你自己的戰帖');take(c);go('home');},
 copyroom:()=>copy(S.room,'已複製房號'),make:()=>cloudDo(async c=>{const code=await c.create();S.room=code;}),
 join:()=>{const code=$('#code').value.trim().toUpperCase();cloud().then(c=>c.CODE.test(code)?cloudDo(async c=>{await c.join(code);S.room=code;}):toast('房號是 8 個英文或數字'));},
 relog:()=>cloudDo(async()=>{}),leave:()=>{const code=S.room;S.room='';room.msg='';keep();cloud().then(c=>c.leave(code)).catch(()=>{});again();},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled)act[t.dataset.a]?.(t.dataset.v,t);});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='fill'){const v=$('#typed').value;if(v.trim())B.submit(v);}
 if(e.target.id==='start'){const n=cleanName($('#name').value),s=+$('#score').value;if(!n)return toast('先取個暱稱吧');S.name=n;setPlan(S,'toeic',{now:s});S.rating.ielts=S.rating.toeic;keep();go('home');}
 if(e.target.id==='profile'){const n=cleanName($('#nick').value);if(!n)return toast('暱稱不能空白');S.name=n;for(const x of ['toeic','ielts'])setPlan(S,x,readPlan(x));keep();push();toast('存好了');again();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){B.pauseSound();if(later)sync();}else if(acct.uid)sync();});
function fromLink(){const c=readChallenge(location.hash);if(!c)return;take(c);history.replaceState(null,'',location.pathname+location.search);if(!B.live){view='home';draw();}}
addEventListener('hashchange',fromLink);
quests();draw();fromLink();resume();
