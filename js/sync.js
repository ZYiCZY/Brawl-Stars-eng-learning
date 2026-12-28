// 帳號同步的規則。這個檔案不碰網路，tests/engine.test.mjs 可以直接測。
import {hash} from './engine.js';
// 這些是這支手機自己的設定或每天會自動重設的東西，不算「進度有變」
const SKIP=new Set(['quest','week','rivals','room','mode','exam','diff','map','mute','quiet']);
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
export const mark=s=>hash(JSON.stringify(sorted(Object.fromEntries(Object.entries(s).filter(([k])=>!SKIP.has(k))))));
export const blank=s=>!s.name||(!s.games&&!Object.keys(s.kinds).length&&!Object.keys(s.flash).length);
// meta 是上次同步的紀錄 {uid,rev,mark}。回傳要做什麼：up 上傳、down 下載、same 記下就好、ask 讓人選、none 不用動
export function decide({local,remote,remoteState,meta,uid}){
 const known=meta?.uid===uid&&meta.rev>0;
 if(!remote)return meta?.uid&&meta.uid!==uid&&!blank(local)?'ask':local.name?'up':'none';
 if(mark(remoteState)===mark(local))return known&&meta.rev===remote.rev?'none':'same';
 if(blank(local))return 'down';
 if(!known)return 'ask';
 const here=mark(local)!==meta.mark,there=remote.rev!==meta.rev;
 return here&&there?'ask':there?'down':'up';
}
