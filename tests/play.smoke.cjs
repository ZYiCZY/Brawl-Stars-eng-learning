// 用手機尺寸真的玩一輪：node tests/play.smoke.cjs http://127.0.0.1:8123/ 截圖資料夾
const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
 const [,,url,out]=process.argv,br=await chromium.launch(),errs=[];
 const phone=async(size)=>{const c=await br.newContext({viewport:size||{width:390,height:844},hasTouch:true,isMobile:true,permissions:['clipboard-read','clipboard-write']});
  await c.addInitScript(()=>{delete Navigator.prototype.share;delete window.speechSynthesis;let clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{clip=t;},readText:async()=>clip}});const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__clip=this.src.split('/').pop().replace('.mp3','');this.addEventListener('playing',()=>window.__heard=(window.__heard||0)+1,{once:true});return play.call(this);};});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));return p;};
 const shot=(p,n)=>out&&p.screenshot({path:`${out}/${n}.png`});
 const wide=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'畫面太寬');
 const enter=async(p,n,s)=>{await p.fill('#name',n);await p.fill('#score',String(s));await p.click('#start .btn');};
 const seen={};
 // 打一場。miss：第幾題故意答錯
 const fight=async(p,miss=[],tag='')=>{
  const bank=await p.evaluate(async()=>{const E=await import('./js/engine.js');window.__E=E;return true;});
  for(let i=0;i<60;i++){
   if(await p.locator('text=這場的錯題').count()||await p.locator('[data-a=share]').count())return i;
   // 搶珍珠要守 15 秒，測試作答太快，直接跳到最後一秒
   if(await p.evaluate(async()=>{const b=(await import('./js/battle.js')).live?.b;if(b?.owner!=='me')return false;b.hold=14.9;return true;})){await p.waitForSelector('[data-a=share]');return i;}
   const k=await p.locator('.kind span').first().textContent();await wide(p);
   if(!seen[k]){seen[k]=1;await shot(p,`q-${tag}-${Object.keys(seen).length}`);}
   if(await p.locator('.super.ready').count()){const over=await p.evaluate(async()=>{document.querySelector('.super').click();return !!(await import('./js/battle.js')).live.b.over;});if(over){await p.waitForSelector('[data-a=share]');return i;}}
   const ans=await p.evaluate(()=>{const E=window.__E,stem=document.querySelector('.stem').textContent,clip=window.__clip,ps=document.querySelector('.passage b')?.textContent;
    const q=[...E.BANK.toeic,...E.BANK.ielts].find(q=>q.stem===stem&&(!q.say||q.id===clip)&&(!ps||q.title===ps));return q&&{a:E.answerOf(q),type:!!q.accept};});assert.ok(ans,'找不到題目');
   if(await p.locator('[data-a=replay]').count()){await p.waitForFunction(()=>window.__heard,null,{timeout:5000});assert.equal(await p.locator('[data-a=skiplisten]').count(),0,'音檔放不出來');}
   const wrong=miss.includes(i);
   if(ans.type){await p.fill('#typed',wrong?'zzz':ans.a);await p.click('#fill .btn');}
   else{const bs=p.locator('.opts button'),n=await bs.count();for(let j=0;j<n;j++){const t=await bs.nth(j).textContent();if((t===ans.a)!==wrong){await bs.nth(j).click();break;}}}
   await p.waitForSelector('.sheet');assert.equal(await p.locator('.sheet.good').count(),wrong?0:1);if(wrong&&i===miss[0])await shot(p,'wrong-'+tag);
   await p.click('[data-a=next]');
  }
  throw Error('打不完');
 };
 const edit=(p,f)=>p.evaluate(f=>{const k='night-market-rumble-v1',s=JSON.parse(localStorage[k]);Object.assign(s,f);localStorage[k]=JSON.stringify(s);},f).then(()=>p.reload());
 const read=p=>p.evaluate(()=>JSON.parse(localStorage['night-market-rumble-v1']));
 const duelRun=async()=>{
  const a=await phone(),b=await phone({width:360,height:640});
  await a.goto(url);await shot(a,'1-setup');await enter(a,'阿吉',650);await wide(a);await shot(a,'2-home');assert.match(await a.textContent('#app'),/多益 B1–B2/);
  await a.click('[data-a=mode][data-v=boss]');await a.click('[data-a=fight]');await fight(a,[1,2],'toeic');await a.waitForTimeout(300);await shot(a,'3-result');assert.match(await a.textContent('h1'),/贏/);
  await a.click('[data-a=share]');await a.waitForTimeout(200);const msg=await a.evaluate(()=>navigator.clipboard.readText());assert.match(msg,/#d=/);
  await b.goto(msg.split('\n')[1]);await enter(b,'<b>小魚</b>',830);assert.match(await b.textContent('.note'),/阿吉/);assert.match(await b.textContent('#app'),/多益 B2–C1/);await shot(b,'4-duel');
  await b.click('[data-a=duel]');await fight(b,[0],'small');assert.match(await b.textContent('.vs'),/阿吉/);await shot(b,'5-duel-result');await b.click('[data-a=share]');await b.waitForTimeout(200);const back=await b.evaluate(()=>navigator.clipboard.readText());
  await a.click('#tabs [data-v=pals]');await a.fill('#paste',back);await a.click('[data-a=paste]');assert.match(await a.textContent('.note'),/<b>小魚/);await shot(a,'6-home-rival');
 };
 const modesRun=async()=>{
  const p=await phone();await p.goto(url);await enter(p,'小玉',700);
  // 舊版存檔升級，再用後期角色把四種模式打完
  await edit(p,{peak:240,trophies:240,coins:900,hero:'corn',levels:{corn:6},kinds:undefined,quest:undefined});await p.click('[data-a=exam][data-v=ielts]');
  for(const m of ['pearl','last','knock','boss']){await p.click(`[data-a=mode][data-v=${m}]`);await p.click('[data-a=map][data-v="1"]');await p.click('[data-a=fight]');await p.waitForTimeout(150);await shot(p,'m-'+m);if(m==='knock')await p.click('[data-a=gadget]');await fight(p,m==='boss'?[0]:[],m);assert.match(await p.textContent('h1'),/贏|最後一攤/);await p.click('.card [data-v=home]');}
  const s=await read(p);assert.deepEqual(Object.keys(s.modeWins).sort(),['boss','knock','last','pearl']);assert.ok(s.badges.includes('modes'));
  await p.click('.go2');await wide(p);const n=await p.locator('[data-a=claim]').count();assert.ok(n>=5);for(let i=0;i<n;i++)await p.locator('[data-a=claim]').first().click();assert.equal(await p.locator('[data-a=claim]').count(),0);await shot(p,'7-road');
  await p.click('#tabs [data-v=home]');await p.click('[data-a=box]');await shot(p,'8-box');for(let i=0;i<5&&await p.locator('.crate').count();i++)await p.click('.crate');await shot(p,'9-box-open');assert.ok((await read(p)).cards.length>=1);
  await p.click('#tabs [data-v=heroes]');await wide(p);await shot(p,'10-heroes');await p.click('[data-a=sub-heroes][data-v=hats]');await p.click('[data-a=buy][data-v=glasses]');await wide(p);await shot(p,'11-hats');assert.equal((await read(p)).hat,'glasses');
 };
 const meRun=async()=>{
  const p=await phone(),c=await phone({width:320,height:568});await p.goto(url);await enter(p,'阿吉',650);
  await p.click('#tabs [data-v=me]');await p.fill('#nick','吉吉');await p.fill('#toeic-now','830');await p.fill('#toeic-goal','900');const d=new Date(Date.now()+30*864e5),iso=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');await p.fill('#toeic-date',iso);await p.fill('#ielts-now','5.5');await p.click('#profile .btn');await wide(p);
  let s=await read(p);assert.equal(s.name,'吉吉');assert.equal(s.rating.toeic,2.7);assert.equal(s.rating.ielts,2.7);await p.click('#tabs [data-v=home]');assert.match(await p.textContent('#app'),/目標 900：還有 30 天/);
  await p.click('#tabs [data-v=learn]');await p.click('[data-a=practice][data-v=p6]');await fightPractice(p,5);await p.click('[data-a=endpractice]');assert.match(await p.textContent('.num'),/4\/5/);await p.click('.card [data-v=learn]');assert.match(await p.textContent('#app'),/80%/);await shot(p,'12-learn');
  await p.click('[data-a=practicewrong]');await fightPractice(p,1,true);await p.click('[data-a=next]').catch(()=>{});await p.waitForSelector('text=練習結束');await p.click('.card [data-v=learn]');
  await p.click('[data-a=flash]');for(let i=0;i<10;i++){await p.click('[data-a=peek]');if(!i)await shot(p,'13-flash');await p.click(`[data-a=card][data-v="${i%2}"]`);}assert.match(await p.textContent('.num'),/5\/10/);assert.equal(Object.keys((await read(p)).flash).length,10);
  await p.click('#tabs [data-v=me]');await shot(p,'14-me');await p.click('[data-a=backup]');await p.waitForTimeout(150);const code=await p.evaluate(()=>navigator.clipboard.readText());
  await c.goto(url);await enter(c,'新手機',400);for(const v of ['home','learn','heroes','pals','me']){await c.click(`#tabs [data-v=${v}]`);await wide(c);}await shot(c,'15-320');await c.fill('#code2',code);await c.click('[data-a=restore]');assert.equal((await read(c)).name,'新手機');await c.click('[data-a=dorestore]');assert.equal((await read(c)).name,'吉吉');
  // 暫停和離開
  await c.click('[data-a=fight]');await c.waitForTimeout(100);await c.evaluate(()=>document.querySelector('[data-a=replay]')&&0);await c.click('[data-a=quit]');const t=await c.textContent('#clock');await c.waitForTimeout(1200);assert.equal(await c.textContent('#clock'),t);await c.click('[data-a=giveup]');assert.match(await c.textContent('h1'),/輸|名/);
 };
 const fightPractice=async(p,n,last)=>{for(let i=0;i<n;i++){const a=await p.evaluate(async()=>{const E=await import('./js/engine.js'),stem=document.querySelector('.stem').textContent,t=document.querySelector('.passage b')?.textContent,q=[...E.BANK.toeic,...E.BANK.ielts].find(q=>q.stem===stem&&(!t||q.title===t));return E.answerOf(q);});if(i===0&&!last)await p.click('[data-a=reveal]');else{const bs=p.locator('.opts button');for(let j=0;j<await bs.count();j++)if(await bs.nth(j).textContent()===a){await bs.nth(j).click();break;}}await p.waitForSelector('.sheet');if(i<n-1)await p.click('[data-a=next]');}};
 await Promise.all([duelRun(),modesRun(),meRun()]);
 assert.deepEqual(errs,[]);console.log('全部通過，看過的題型：',Object.keys(seen).join('、'));await br.close();
})().catch(e=>{console.error(e);process.exit(1);});
