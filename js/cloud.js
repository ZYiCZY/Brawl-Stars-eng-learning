// 帳號備份和雲端房間：用原本學習網站的 Firebase 專案。
// 不登入也能玩。規則在 firebase/firestore.rules。
import {cleanCard} from './store.js';
// 這是公開的網頁識別碼，不是密碼，權限由 Firestore 規則控制。
const CONFIG={apiKey:'AIzaSyAmeoXXUO8YVD91Hzf6wUw6l6L0AqZjZZ0',authDomain:'ecu-english-island.firebaseapp.com',projectId:'ecu-english-island',appId:'1:94303503027:web:428b904f5580aa7d0026c6'};
const SDK='https://www.gstatic.com/firebasejs/11.10.0/firebase-';
export const CODE=/^[A-HJ-NP-Z2-9]{8}$/;
let fb,stop;
async function boot(){
 if(fb)return fb;
 const [app,auth,db]=await Promise.all(['app','auth','firestore'].map(x=>import(SDK+x+'.js')));
 const a=app.initializeApp(CONFIG,'night-market');
 fb={auth,db,a:auth.getAuth(a),d:db.getFirestore(a)};await fb.a.authStateReady();return fb;
}
export const why=e=>({'permission-denied':'雲端還沒開通：要先在 Firebase 貼上規則（只要一次）。進度還在這支手機裡，沒有不見。','auth/popup-blocked':'登入視窗被擋住了，再按一次登入。還是不行的話，請用 Safari 或 Chrome 開。','auth/popup-closed-by-user':'登入視窗關掉了，還沒登入。','auth/cancelled-popup-request':'登入視窗關掉了，還沒登入。','auth/unauthorized-domain':'這個網址還沒加進 Firebase 的授權網域。',full:'這個房間滿了（最多 4 人）。',none:'找不到這個房間，檢查一下房號。'}[e?.code]||'連不上雲端，檢查網路後再試一次。');
const fail=code=>Object.assign(new Error(code),{code});
export async function login(){const f=await boot();if(!f.a.currentUser)await f.auth.signInWithPopup(f.a,new f.auth.GoogleAuthProvider());return who();}
const who=()=>{const u=fb?.a.currentUser;return u?{uid:u.uid,mail:u.email||u.displayName||''}:null;};
export async function signedIn(){await boot();return who();}
// 先載好，按下登入時視窗才不會被 Safari 擋掉
export const ready=()=>boot().then(()=>true,()=>false);
export async function logout(){const f=await boot();stop?.();stop=null;await f.auth.signOut(f.a);}
const mine=f=>f.db.doc(f.d,'brawlSaves',f.a.currentUser.uid);
export async function pull(){const f=await boot(),s=await f.db.getDocFromServer(mine(f));return s.exists()?{rev:s.data().rev,value:s.data().value}:null;}
// 雲端版本和 from 不同就不寫，避免蓋掉另一支手機剛存的
export async function store(value,from){const f=await boot();return f.db.runTransaction(f.d,async t=>{const s=await t.get(mine(f)),now=s.exists()?s.data().rev:0;if(now!==from)throw fail('moved');t.set(mine(f),{value,rev:now+1,at:f.db.serverTimestamp()});return now+1;});}
const room=(f,code)=>f.db.doc(f.d,'brawlRooms',code);
export async function create(){
 const f=await boot(),uid=f.a.currentUser.uid,abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const code=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>abc[x%32]).join('');
 await f.db.setDoc(room(f,code),{uids:[uid],at:f.db.serverTimestamp()});return code;
}
export async function join(code){
 const f=await boot(),uid=f.a.currentUser.uid;
 await f.db.runTransaction(f.d,async t=>{const s=await t.get(room(f,code));if(!s.exists())throw fail('none');const u=s.data().uids;if(u.includes(uid))return;if(u.length>=4)throw fail('full');t.update(room(f,code),{uids:[...u,uid]});});
}
export async function publish(code,card){const f=await boot(),uid=f.a.currentUser?.uid;if(uid)await f.db.setDoc(f.db.doc(room(f,code),'cards',uid),{card,at:f.db.serverTimestamp()});}
export async function watch(code,seen,lost){const f=await boot();stop?.();stop=f.db.onSnapshot(f.db.collection(room(f,code),'cards'),s=>seen(s.docs.map(d=>cleanCard(d.data().card)).filter(Boolean)),lost);}
export async function leave(code){const f=await boot();stop?.();stop=null;const uid=f.a.currentUser?.uid;if(uid)await f.db.deleteDoc(f.db.doc(room(f,code),'cards',uid)).catch(()=>{});}
