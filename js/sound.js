// 音效和聽力。聽力播 assets/voice 裡錄好的音檔，載不到才用手機內建的語音。
let ctx;const beep=(f,t,d,type='square',v=.06)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+t+d);o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+d);};
const S={hit:[[440,0,.08],[880,.07,.14]],hurt:[[160,0,.22,'sawtooth']],super:[[330,0,.1],[494,.08,.1],[659,.16,.1],[988,.24,.3]],win:[[523,0,.12],[659,.12,.12],[784,.24,.12],[1047,.36,.4]],lose:[[330,0,.2,'triangle'],[262,.2,.2,'triangle'],[196,.4,.4,'triangle']],down:[[700,0,.07],[350,.07,.07],[175,.14,.2]]};
export function sfx(name,mute){if(mute)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();S[name].forEach(x=>beep(...x));}catch{}}
const canSpeak=()=>'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
// 全部共用一個播放器：iPhone 只要按過一次按鈕，之後就能播
const player=new Audio();player.preload='auto';
let stop=()=>{};
export function hush(){stop();player.pause();if(canSpeak())speechSynthesis.cancel();}
// 播完回 true，沒有出聲回 false
export async function speak(id,text,lang,rate=1){
 hush();let live=true;const cut=new Promise(r=>stop=()=>{live=false;r(false);});
 const ok=await Promise.race([cut,record(id,rate)]);
 if(ok||!live||!canSpeak())return ok;
 return Promise.race([cut,robot(text,lang,rate)]);
}
function record(id,rate){
 return new Promise(done=>{
  const end=ok=>{clearTimeout(wait);player.onended=player.onerror=player.onplaying=null;done(ok);};
  const wait=setTimeout(()=>{player.pause();end(false);},8000);
  player.onplaying=()=>clearTimeout(wait);player.onended=()=>end(true);player.onerror=()=>end(false);
  player.src=`assets/voice/${id}.mp3`;player.defaultPlaybackRate=player.playbackRate=rate;player.preservesPitch=true;
  player.play().catch(()=>end(false));
 });
}
function robot(text,lang,rate){
 return new Promise(done=>{
  const u=new SpeechSynthesisUtterance(text),voices=speechSynthesis.getVoices(),tag=v=>v.lang.replace('_','-');
  u.lang=lang;u.rate=rate*.95;const v=voices.find(v=>tag(v)===lang)||voices.find(v=>tag(v).startsWith('en'));if(v)u.voice=v;
  let began=false;const end=ok=>{clearTimeout(a);clearTimeout(b);done(ok);};
  const a=setTimeout(()=>{if(!began)end(false);},3500),b=setTimeout(()=>end(began),30000);
  u.onstart=()=>began=true;u.onend=()=>end(true);u.onerror=()=>end(false);speechSynthesis.speak(u);
 });
}
