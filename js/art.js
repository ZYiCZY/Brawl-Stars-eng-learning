// 原創角色和場景，全部是 SVG。光從左上來，每個造型都有暗面和亮邊。
const K='#241a2e';
const eyes=(x,y,gap=22,r=6)=>`<g fill="#fff" stroke="${K}" stroke-width="3"><ellipse cx="${x-gap/2}" cy="${y}" rx="${r+2}" ry="${r+3}"/><ellipse cx="${x+gap/2}" cy="${y}" rx="${r+2}" ry="${r+3}"/></g><g fill="${K}"><circle cx="${x-gap/2+2}" cy="${y+1}" r="${r-2}"/><circle cx="${x+gap/2+2}" cy="${y+1}" r="${r-2}"/></g>`;
const svg=(body,label)=>`<svg viewBox="0 0 140 150" overflow="visible" role="img" aria-label="${label}"><ellipse cx="70" cy="142" rx="44" ry="7" fill="${K}" opacity=".28"/><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const O=`stroke="${K}" stroke-width="4.5"`;
const legs=(c)=>`<path d="M54 122v14h-10M86 122v14h10" fill="none" stroke="${K}" stroke-width="11"/><path d="M54 122v13h-9M86 122v13h9" fill="none" stroke="${c}" stroke-width="4"/>`;
const HERO_ART={
 boba:svg(`${legs('#ff5a3c')}
  <path d="M88 8 74 44" stroke="${K}" stroke-width="15"/><path d="M88 8 74 44" stroke="#ff5a3c" stroke-width="7"/>
  <path d="M36 42h68l-8 78q-26 10-52 0z" fill="#e9b98a" ${O}/><path d="M80 44h22l-8 75q-9 4-18 5z" fill="#c98f5e"/>
  <g fill="#3b2230"><circle cx="52" cy="108" r="7"/><circle cx="67" cy="113" r="7"/><circle cx="83" cy="109" r="7"/><circle cx="59" cy="96" r="6"/><circle cx="76" cy="99" r="6"/></g>
  <path d="M30 36q40-20 80 0v10q-40 8-80 0z" fill="#fff3d6" ${O}/><path d="M38 38q14-7 28-8" stroke="#fff" stroke-width="4" fill="none"/>
  ${eyes(68,64)}<path d="M60 80q9 8 18-1" fill="none" ${O}/>
  <path d="M98 78l24 2" stroke="${K}" stroke-width="13"/><path d="M98 78l24 2" stroke="#e9b98a" stroke-width="5"/><rect x="112" y="68" width="24" height="15" rx="6" fill="#19a99a" ${O}/>
  <path d="M41 78 24 92" stroke="${K}" stroke-width="13"/><path d="M41 78 24 92" stroke="#e9b98a" stroke-width="5"/>`,'珍奶手'),
 tofu:svg(`${legs('#19a99a')}
  <rect x="26" y="36" width="88" height="88" rx="14" fill="#d9963b" ${O}/><path d="M92 38h10q10 0 10 12v60q0 12-12 12H52q30-4 40-34z" fill="#b06f24"/>
  <path d="M38 50q8-7 20-7" stroke="#ffd58a" stroke-width="5" fill="none"/><g fill="#a5631d"><circle cx="40" cy="104" r="4"/><circle cx="54" cy="112" r="3"/><circle cx="98" cy="56" r="4"/></g>
  <path d="M30 40q8-24 40-24t40 24q-16 9-30 1-12 9-24 0-12 7-26-1z" fill="#8fbf4d" ${O}/><path d="M42 32q8-9 24-9" stroke="#cfe88f" stroke-width="4" fill="none"/>
  <path d="M46 58l16 6M96 58l-16 6" ${O}/>${eyes(71,73,26)}<path d="M58 94h26" ${O}/><path d="M62 94v7M72 94v7M80 94v6" stroke="${K}" stroke-width="3"/>
  <circle cx="20" cy="90" r="13" fill="#d9963b" ${O}/><circle cx="121" cy="90" r="13" fill="#b06f24" ${O}/>
  <path d="M18 34q-8-8 0-16t0-14M124 30q8-8 0-15t0-12" stroke="#8fbf4d" stroke-width="5" fill="none"/>`,'臭豆腐哥'),
 crisp:svg(`${legs('#ffc62e')}
  <path d="M40 74 14 60l10 22-14 12 32 2z" fill="#e23b2e" ${O}/>
  <path d="M42 34q10-18 28-12 16-10 28 6 16 6 10 24 10 14-2 26 2 22-16 26-8 20-28 14-20 4-24-16-14-10-6-26-10-14 4-24-4-12 6-18z" fill="#e88b2a" ${O}/>
  <path d="M100 40q12 10 4 24 9 13-3 24 2 18-14 20-7 14-20 11 26-26 33-79z" fill="#bd6114"/>
  <g fill="#ffcf7a"><circle cx="54" cy="38" r="5"/><circle cx="74" cy="32" r="4"/><circle cx="50" cy="102" r="4"/><circle cx="66" cy="110" r="3"/></g><g fill="#3f8f3a"><path d="M88 34l12-6 0 9zM46 92l-8 6 9 3z"/></g>
  <path d="M34 54q36-10 74 2l-2 18q-36-8-71 0z" fill="#e23b2e" ${O}/>${eyes(71,63,26,5)}<path d="M60 88q14 10 24-4" fill="none" ${O}/>
  <path d="M104 84l14-6" stroke="${K}" stroke-width="13"/><path d="M104 84l14-6" stroke="#e88b2a" stroke-width="5"/><path d="M114 86 130 22" stroke="${K}" stroke-width="8"/><path d="M114 86 130 22" stroke="#f0d9a8" stroke-width="3"/>`,'鹽酥雞俠'),
 lamp:svg(`<circle cx="70" cy="72" r="64" fill="#ffd34d" opacity=".25"/>
  <path d="M32 40q38-34 76 0l-9 70H41z" fill="#ff7a45" ${O}/><path d="M92 28q10 5 16 12l-9 70H76q18-40 16-82z" fill="#d94a2a"/><path d="M42 42q10-11 22-14" stroke="#ffc39c" stroke-width="5" fill="none"/>
  <path d="M41 110h58l-5 12H46z" fill="#ffd34d" ${O}/><path d="M70 140q-13-8 0-22 13 14 0 22z" fill="#fff0a8" ${O}/>
  ${eyes(68,66,26)}<path d="M61 84q8 9 16 0z" fill="#fff" ${O}/><g fill="#ffb08a"><circle cx="46" cy="80" r="5"/><circle cx="92" cy="80" r="5"/></g>
  <path d="M38 88 18 78M102 88l20-12" stroke="${K}" stroke-width="13"/><path d="M38 88 18 78M102 88l20-12" stroke="#ff7a45" stroke-width="5"/>
  <path d="M122 70l4-14 4 14 10 4-10 4-4 12-4-12-9-4z" fill="#ffd34d" stroke="${K}" stroke-width="3"/>`,'天燈妹'),
 mango:svg(`${legs('#ffc62e')}
  <path d="M30 78q-4-34 22-36 4-22 26-18 24 0 22 24 16 8 10 30z" fill="#fff" ${O}/><path d="M92 40q22 12 16 38H88q12-18 4-38z" fill="#cfe3ea"/>
  <path d="M38 60q-2-16 12-18M52 40q4-16 22-14 16 2 20 16-20 10-42-2z" fill="#ffb21f" ${O}/><path d="M80 27q12 3 14 15-8 4-16 5 6-10 2-20z" fill="#e8860f"/>
  <path d="M24 78h92q0 44-46 46-46-2-46-46z" fill="#3aa7c9" ${O}/><path d="M98 80h16q-2 40-40 43 24-14 24-43z" fill="#22789a"/><path d="M34 88q2 14 10 22" stroke="#a6e2f2" stroke-width="5" fill="none"/>
  ${eyes(70,66,26,5)}<path d="M62 94q8 8 16 0" fill="none" ${O}/><path d="M44 28l-8-12M40 34l-14-4" stroke="${K}" stroke-width="4"/><circle cx="92" cy="22" r="7" fill="#e23b2e" ${O}/>
  <path d="M114 88l14-12" stroke="${K}" stroke-width="13"/><path d="M114 88l14-12" stroke="#3aa7c9" stroke-width="5"/><path d="M130 50v28M118 57l24 14M142 57l-24 14" stroke="${K}" stroke-width="7"/><path d="M130 50v28M118 57l24 14M142 57l-24 14" stroke="#fff" stroke-width="3"/>`,'芒果冰妹'),
 ball:svg(`${legs('#8a4fa0')}
  <circle cx="98" cy="102" r="22" fill="#ffb347" ${O}/><path d="M106 82q18 10 10 28-6 12-22 13 20-16 12-41z" fill="#d97f1c"/><g fill="${K}"><circle cx="94" cy="100" r="3"/><circle cx="106" cy="100" r="3"/></g>
  <circle cx="64" cy="76" r="46" fill="#9b5fb5" ${O}/><path d="M84 36q30 16 24 48-8 32-40 37 40-34 16-85z" fill="#74418c"/><path d="M30 64q6-20 24-24" stroke="#d3a7e4" stroke-width="6" fill="none"/><g fill="#d3a7e4"><circle cx="40" cy="96" r="3"/><circle cx="54" cy="108" r="3"/></g>
  ${eyes(64,70,28,7)}<path d="M48 92q16 16 32 0z" fill="#fff" ${O}/><path d="M20 84 6 72M6 72l2 12" stroke="${K}" stroke-width="9" fill="none"/>`,'地瓜球弟'),
 squid:svg(`<path d="M44 96q-16 18-26 12M54 104q-4 28-20 28M68 106v32M84 104q4 28 20 28M96 96q14 18 26 10" stroke="${K}" stroke-width="15" fill="none"/><path d="M44 96q-16 18-26 12M54 104q-4 28-20 28M68 106v32M84 104q4 28 20 28M96 96q14 18 26 10" stroke="#f0785a" stroke-width="7" fill="none"/>
  <path d="M70 6 24 48h92z" fill="#e05a44" ${O}/><path d="M40 40q30-22 60 0l6 60q-36 16-72 0z" fill="#ff9478" ${O}/><path d="M92 36q8 3 10 8l5 56q-10 6-22 7 14-34 7-71z" fill="#d9614a"/>
  <path d="M50 38q8-8 18-8" stroke="#ffd0c0" stroke-width="5" fill="none"/><path d="M44 58h52" stroke="#a53c2c" stroke-width="4" stroke-dasharray="7 6"/>
  ${eyes(70,72,28,6)}<path d="M50 60l10 3M90 60l-10 3" ${O}/><path d="M64 92q6-5 12 0" fill="none" ${O}/>`,'魷魚姐'),
 corn:svg(`${legs('#8a5a2a')}
  <path d="M42 60q0-50 28-50t28 50v46q-28 18-56 0z" fill="#ffc62e" ${O}/><path d="M84 18q14 12 14 42v46q-8 6-18 8 12-48 4-96z" fill="#d9921a"/>
  <g stroke="#c98a12" stroke-width="3" fill="none"><path d="M56 18v92M70 12v104M84 20v92M44 40h52M42 102h56"/></g>
  <path d="M40 124q-24-22-14-62 18 12 24 58zM100 124q24-22 14-62-18 12-24 58z" fill="#6fae3f" ${O}/><path d="M108 74q8 28-10 46-6-24 10-46z" fill="#4a8230"/>
  ${eyes(70,54,26,6)}<path d="M50 42l14 4M90 42l-14 4" stroke="#fff" stroke-width="6"/><path d="M46 74q12-10 24 0 12-10 24 0-10 14-24 6-14 8-24-6z" fill="#fff" ${O}/>
  <path d="M112 96l12-4" stroke="${K}" stroke-width="13"/><path d="M112 96l12-4" stroke="#6fae3f" stroke-width="5"/><path d="M126 60v76" stroke="${K}" stroke-width="9"/><path d="M126 60v76" stroke="#8a5a2a" stroke-width="4"/>`,'玉米爺'),
};
export const FOE_ART={
 suitcase:svg(`<path d="M52 30V8h36v22" fill="none" stroke="${K}" stroke-width="9"/><rect x="26" y="28" width="88" height="98" rx="14" fill="#2f7fb5" ${O}/><path d="M94 30h8q12 0 12 12v70q0 14-12 14H74q26-30 20-96z" fill="#1f5c88"/>
  <path d="M44 34v88M96 34v88" stroke="#1a4a70" stroke-width="5"/><circle cx="42" cy="132" r="7" fill="${K}"/><circle cx="98" cy="132" r="7" fill="${K}"/><path d="M50 56l12 6M90 56l-12 6" ${O}/><circle cx="58" cy="70" r="6" fill="#fff" ${O}/><circle cx="82" cy="70" r="6" fill="#fff" ${O}/>
  <path d="M46 90h48v16H46z" fill="${K}"/><path d="M50 92l5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7" fill="#fff"/><path d="M104 46l18 6-6 14-16-6z" fill="#ffc62e" ${O}/>`,'迷路行李箱'),
 gate:svg(`<path d="M30 78 4 58v42zM110 78l26-20v42z" fill="#ff5a3c" ${O}/><rect x="28" y="20" width="84" height="114" rx="16" fill="#c9d3da" ${O}/><path d="M92 22h4q16 0 16 16v80q0 16-16 16H76q24-40 16-112z" fill="#93a3af"/>
  <path d="M34 26 44 4h52l10 22z" fill="#1f5c88" ${O}/><path d="M70 6l4 7 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1z" fill="#ffc62e"/><rect x="40" y="38" width="60" height="38" rx="8" fill="${K}"/><path d="M48 46l14 6M92 46l-14 6" stroke="#ff5a3c" stroke-width="5"/><circle cx="58" cy="60" r="6" fill="#ff5a3c"/><circle cx="82" cy="60" r="6" fill="#ff5a3c"/>
  <rect x="48" y="86" width="44" height="14" rx="5" fill="#58b947" ${O}/><path d="M48 116h44M56 110v12M70 110v12M84 110v12" ${O}/>`,'閘門將軍'),
 receipt:svg(`<path d="M34 134q-16-26 14-32t26-24-20-22-12-34" fill="none" stroke="${K}" stroke-width="41"/><path d="M34 134q-16-26 14-32t26-24-20-22-12-34" fill="none" stroke="#fffdf6" stroke-width="32"/><path d="M28 120l26-6M46 104l24-2M66 86l26 4M52 66l24-16" stroke="#b9ada0" stroke-width="4"/>
  <path d="M26 10h72q16 0 16 20t-16 22H40q-16-4-14-42z" fill="#fffdf6" ${O}/><path d="M90 12h8q14 2 14 18T98 50H74q22-10 16-38z" fill="#d9cfc0"/><path d="M44 18l12 6M78 18l-12 6" ${O}/><circle cx="50" cy="30" r="4" fill="${K}"/><circle cx="72" cy="30" r="4" fill="${K}"/><path d="M42 40l6 6 6-6 6 6 6-6 6 6 6-6" fill="none" ${O}/><path d="M108 42l20 2M128 44l8-7M128 44l8 8" stroke="#e23b2e" stroke-width="5" fill="none"/>`,'發票蛇'),
 micro:svg(`<path d="M34 126v10M106 126v10" ${O}/><rect x="10" y="34" width="120" height="92" rx="12" fill="#f3eee4" ${O}/><path d="M112 36h6q12 0 12 12v64q0 14-12 14H98q18-30 14-90z" fill="#c2b8a8"/>
  <path d="M42 32q-10-8 0-16t0-14M70 30q-10-8 0-16t0-14M98 32q-10-8 0-16t0-14" stroke="#ff5a3c" stroke-width="6" fill="none"/><rect x="20" y="46" width="76" height="66" rx="8" fill="${K}"/><path d="M26 52h64v54H26z" fill="#ff8a2e"/><path d="M34 62l16 8M82 62l-16 8" ${O}/><circle cx="46" cy="78" r="6" fill="${K}"/><circle cx="70" cy="78" r="6" fill="${K}"/><path d="M38 94l7 7 7-7 7 7 7-7 7 7 7-7" fill="none" ${O}/>
  <circle cx="113" cy="60" r="8" fill="#e23b2e" ${O}/><circle cx="113" cy="82" r="8" fill="#ffc62e" ${O}/><path d="M106 104h14" ${O}/>`,'微波爐大王'),
 pigeon:svg(`<path d="M58 118v20M78 118v20" stroke="#e8643c" stroke-width="7"/><path d="M104 92l32 12-30 10z" fill="#5f7386" ${O}/>
  <path d="M30 88q0-26 24-30 0-34 20-34t22 26q24 18 16 48-8 24-40 24-42 0-42-34z" fill="#8ea5b5" ${O}/><path d="M96 54q22 16 14 44-8 22-36 23 34-22 22-67z" fill="#6c8294"/>
  <path d="M50 60q20 14 44 0l2 12q-24 12-46 0z" fill="#3fae8c"/><path d="M66 92q22-10 36 4-10 18-30 12z" fill="#5f7386" ${O}/>
  <path d="M54 42 32 48l22 8z" fill="#ffc62e" ${O}/><circle cx="66" cy="42" r="8" fill="#fff" ${O}/><circle cx="64" cy="43" r="3.5" fill="${K}"/><path d="M56 30l16 5" ${O}/>`,'搶食鴿'),
 bag:svg(`<path d="M46 40q-14-30 4-32t12 32M80 40q-6-32 12-32t2 32" fill="none" stroke="${K}" stroke-width="13"/><path d="M46 40q-14-30 4-32t12 32M80 40q-6-32 12-32t2 32" fill="none" stroke="#ff8b8b" stroke-width="5"/>
  <path d="M34 38q36 10 72 0 16 50 10 92-12-10-20 0-12-10-24 0-14-10-24 0-12-10-22 0-6-46 8-92z" fill="#ff8b8b" ${O}/><path d="M92 41l13-3q15 48 10 88-9-6-17 1 6-46-6-86z" fill="#d95a68"/>
  <path d="M46 52q-6 24-6 44M62 52v14" stroke="#ffd0d0" stroke-width="5" fill="none"/>
  <path d="M46 62l20 8M100 60l-18 9" ${O}/><circle cx="58" cy="78" r="6" fill="${K}"/><circle cx="90" cy="78" r="6" fill="${K}"/><path d="M54 104l8-8 8 8 8-8 8 8 8-8" fill="none" ${O}/>`,'塑膠袋怪'),
 claw:svg(`<rect x="22" y="22" width="96" height="112" rx="12" fill="#19a99a" ${O}/><path d="M104 24q12 0 12 12v84q0 12-12 12H84V24z" fill="#0f7c75"/>
  <path d="M20 26 34 6l14 12L70 0l22 18 14-12 14 20z" fill="#ffc62e" ${O}/><rect x="32" y="34" width="76" height="56" rx="6" fill="#bff0ea" ${O}/>
  <path d="M38 40h20L40 66z" fill="#fff" opacity=".8"/><path d="M70 34v12M58 58q0-12 12-12t12 12l-6 6M58 58l6 6" fill="none" ${O}/>
  <g stroke="${K}" stroke-width="3"><circle cx="46" cy="82" r="8" fill="#ff8b8b"/><circle cx="64" cy="84" r="7" fill="#ffc62e"/><circle cx="82" cy="82" r="8" fill="#e88b2a"/><circle cx="98" cy="84" r="6" fill="#fff"/></g>
  <path d="M44 50l14 7M96 50l-14 7" stroke="#e23b2e" stroke-width="6"/><circle cx="54" cy="64" r="5" fill="${K}"/><circle cx="86" cy="64" r="5" fill="${K}"/>
  <path d="M36 102h40v22H36z" fill="${K}"/><path d="M38 104l6 8 6-8 6 8 6-8 6 8 6-8" fill="#fff"/><circle cx="96" cy="108" r="8" fill="#e23b2e" ${O}/>`,'夾娃娃機王'),
 ink:svg(`<path d="M28 126q-14-10 4-22-8-40 26-48 4-20 18-6 36 2 34 46 20 14 4 30-10 10-20 0-10 12-22 0-12 12-22 0-12 10-22 0z" fill="#5b3a78" ${O}/><path d="M94 56q18 10 16 40 18 14 4 28-8 6-14 2 8-40-6-70z" fill="#432858"/>
  <path d="M44 70q6-9 16-10" stroke="#a884c8" stroke-width="5" fill="none"/><g stroke="#ffc62e" stroke-width="7"><path d="M48 78l14 14M62 78 48 92M80 78l14 14M94 78 80 92"/></g><path d="M56 112q14-12 28 0" fill="none" stroke="#fff" stroke-width="5"/>`,'錯題小怪'),
};
// 配件畫在 (0,0)，HEAD 是每個角色的頭頂位置
const HAT={
 cap:`<path d="M-26 4q2-24 26-24T26 4z" fill="#1f7fc4" ${O}/><path d="M18 0q26 0 30 9-20 3-50-1z" fill="#155e94" ${O}/>`,
 crown:`<path d="M-24 6v-26l12 10L0-26l12 16 12-10V6z" fill="#ffc62e" ${O}/><g fill="#e23b2e"><circle cy="-4" r="4"/><circle cx="-14" cy="-2" r="3"/><circle cx="14" cy="-2" r="3"/></g>`,
 leaf:`<path d="M0 6V-8M0-6q-24 2-22-16 18-4 22 10 4-18 22-12 0 18-22 18z" fill="#58b947" ${O}/>`,
 glasses:`<g transform="translate(0 40)"><path d="M-30-6h60" ${O}/><path d="M-30-8h26v8q-4 10-13 10T-30 0zM4-8h26v8q-4 10-13 10T4 0z" fill="${K}"/><path d="M-24-3l8-1M10-3l8-1" stroke="#fff" stroke-width="3"/></g>`,
 bow:`<path d="M0-6-22-20v26zM0-6l22-14v26z" fill="#ff6f91" ${O}/><circle cy="-6" r="6" fill="#d9476c" ${O}/>`,
 chef:`<path d="M-20 6v-14q-16-4-10-18 8-10 18-4 12-12 24 0 14-4 18 6 2 14-10 16V6z" fill="#fff" ${O}/><path d="M-20-4h40" stroke="#cfc4b4" stroke-width="4"/>`,
 star:`<path d="M20-24l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#ffc62e" ${O}/>`,
 helmet:`<path d="M-32 8q0-34 32-34T32 8z" fill="#e23b2e" ${O}/><path d="M-32 4h64" stroke="#fff" stroke-width="6"/><path d="M-8-24q8-3 16 0V2H-8z" fill="#fff4dc"/>`,
};
const HEAD={boba:[64,32],tofu:[70,20],crisp:[70,26],lamp:[70,28],mango:[72,26],ball:[62,34],squid:[70,30],corn:[70,16]};
export const heroArt=(id,hat='')=>hat&&HAT[hat]?HERO_ART[id].replace('</svg>',`<g transform="translate(${HEAD[id].join(' ')})" stroke-linejoin="round" stroke-linecap="round">${HAT[hat]}</g></svg>`):HERO_ART[id];
export const hatArt=id=>`<svg viewBox="-42 -34 88 88" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" transform="translate(0 ${id==='glasses'?-26:14})">${HAT[id]}</g></svg>`;
const stall=(x,y,w,a,b)=>{const n=6,s=w/n;return `<g transform="translate(${x} ${y})"><rect x="6" y="24" width="${w-12}" height="70" fill="#5a2430"/><rect x="12" y="30" width="${w-24}" height="26" fill="#ffd98a"/><rect x="0" y="62" width="${w}" height="34" fill="${b}"/><rect y="62" width="${w}" height="6" fill="#fff" opacity=".35"/>${[...Array(n)].map((_,i)=>`<path d="M${i*s} 0h${s}v26a${s/2} ${s/2} 0 0 1-${s} 0z" fill="${i%2?'#fff4dc':a}"/>`).join('')}</g>`;};
const MARKET=`<svg class="scene" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0f8f8c"/><stop offset="1" stop-color="#f6b65a"/></linearGradient></defs>
 <rect width="400" height="260" fill="url(#sky)"/><circle cx="318" cy="52" r="24" fill="#fff0c2"/>
 <path d="M0 150V96h36V70h34v30h30V58h44v46h34V84h40v26h36V64h46v40h32V78h34v24h34v60H0z" fill="#0b7472" opacity=".65"/>
 <path d="M0 26q100 40 200 8t200-4" fill="none" stroke="#5a2430" stroke-width="3"/>
 ${[[36,36],[92,46],[150,42],[208,31],[262,24],[330,22],[380,26]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><ellipse cy="13" rx="13" ry="11" fill="${i%2?'#ffc62e':'#ff5a3c'}"/><path d="M4 3q8 9 0 20 9-3 9-10T4 3z" fill="#5a2430" opacity=".25"/><path d="M-6 1h12M-6 25h12" stroke="#5a2430" stroke-width="4"/></g>`).join('')}
 ${stall(-20,108,120,'#e23b2e','#c22f2c')}${stall(118,116,104,'#19a99a','#0f7c75')}${stall(240,104,130,'#f08a24','#c8641a')}
 <path d="M0 196h400v64H0z" fill="#b5483a"/><path d="M0 196h400v7H0z" fill="#e0775a"/><path d="M40 260l40-57M150 260l14-57M262 260l-14-57M372 260l-44-57" stroke="#973529" stroke-width="3"/>
</svg>`;
const wrap=(body)=>`<svg class="scene" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${body}</svg>`;
const METRO=wrap(`<rect width="400" height="260" fill="#e9e2d2"/><path d="M0 0h400v34H0z" fill="#3f6f8f"/><path d="M0 34h400v6H0z" fill="#28495f"/>${[40,150,260,370].map(x=>`<path d="M${x-24} 14h48" stroke="#fff6cf" stroke-width="9" stroke-linecap="round"/>`).join('')}
 <rect x="-10" y="82" width="420" height="104" rx="14" fill="#f7f7f2"/><path d="M-10 150h420v14H-10z" fill="#1f7fc4"/>${[14,150,286].map(x=>`<rect x="${x}" y="96" width="44" height="42" rx="6" fill="#7fc0d8"/><path d="M${x+4} 100h18l-16 28z" fill="#fff" opacity=".6"/><rect x="${x+58}" y="94" width="58" height="92" fill="#cfd8dc"/><rect x="${x+62}" y="100" width="23" height="48" fill="#7fc0d8"/><rect x="${x+89}" y="100" width="23" height="48" fill="#7fc0d8"/><path d="M${x+87} 94v92" stroke="#8a979e" stroke-width="3"/>`).join('')}
 <g><rect x="120" y="46" width="160" height="26" rx="6" fill="#1f5c88"/><circle cx="138" cy="59" r="8" fill="#ffc62e"/><path d="M156 59h84M232 51l9 8-9 8" stroke="#fff" stroke-width="5" fill="none"/></g>
 <path d="M0 186h400v10H0z" fill="#ffc62e"/><path d="M0 196h400v64H0z" fill="#8c9aa3"/><path d="M50 260l34-64M150 260l14-64M262 260l-14-64M360 260l-34-64" stroke="#6f7d86" stroke-width="3"/>`);
const shelf=(x,y,c)=>`<rect x="${x}" y="${y}" width="110" height="7" fill="#7a5a48"/>${[0,1,2,3,4,5].map(i=>`<rect x="${x+5+i*17}" y="${y-24-(i%3)*4}" width="13" height="${24+(i%3)*4}" rx="3" fill="${c[i%c.length]}"/><path d="M${x+8+i*17} ${y-13}h7" stroke="#fff" stroke-width="4"/>`).join('')}`;
const STORE=wrap(`<rect width="400" height="260" fill="#ffe9b8"/><path d="M0 0h400v30H0z" fill="#ef7d22"/><path d="M0 30h400v8H0z" fill="#fff"/><path d="M0 38h400v7H0z" fill="#1e8a5a"/>
 ${[['#e23b2e','#ffc62e','#2f7fb5'],['#58b947','#ff8b8b','#fff4dc']].map((c,r)=>shelf(14,102+r*52,c)+shelf(276,102+r*52,[...c].reverse())).join('')}
 <rect x="142" y="58" width="116" height="140" rx="8" fill="#5c7f8c"/><rect x="149" y="66" width="48" height="126" fill="#c9eef2"/><rect x="203" y="66" width="48" height="126" fill="#c9eef2"/>${[0,1,2].map(r=>[0,1,2].map(i=>`<rect x="${153+i*14}" y="${74+r*40}" width="10" height="26" rx="4" fill="${['#1e8a5a','#ef7d22','#8a4fa0'][(i+r)%3]}"/><rect x="${207+i*14}" y="${74+r*40}" width="10" height="26" rx="4" fill="${['#e23b2e','#2f7fb5','#ffc62e'][(i+r)%3]}"/>`).join('')+`<path d="M149 ${102+r*40}h48M203 ${102+r*40}h48" stroke="#5c7f8c" stroke-width="4"/>`).join('')}<path d="M153 70l20 0-20 40z" fill="#fff" opacity=".5"/>
 <path d="M0 198h400v62H0z" fill="#f3f0ea"/>${[0,1,2,3,4].map(i=>`<path d="M${i*100-60+20} 260l30-62h48l-18 62z" fill="#d9d2c6"/>`).join('')}<path d="M0 198h400v5H0z" fill="#b9ad9b"/>`);
export const SCENES=[MARKET,METRO,STORE];
const ic=(p,label='')=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
export const IC={
 cup:ic('<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v4M7 21h10" fill="#ffc62e" stroke="#241a2e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'),
 coin:ic('<circle cx="12" cy="12" r="9" fill="#ffc62e" stroke="#241a2e" stroke-width="2"/><path d="M12 7v10" stroke="#a5631d" stroke-width="3" stroke-linecap="round"/>'),
 box:ic('<path d="M3 9h18v12H3zM2 5h20v5H2zM10 5h4v16h-4z" fill="#ff7a45" stroke="#241a2e" stroke-width="2" stroke-linejoin="round"/>'),
 play:ic('<path d="M4 9v6h4l6 5V4L8 9zM17 8q4 4 0 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'),
 fight:ic('<path d="M4 4l13 13M20 4 7 17M4 16l4 4M20 16l-4 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
 hero:ic('<circle cx="12" cy="8" r="4.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M4 21q1-7 8-7t8 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
 book:ic('<path d="M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zv14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>'),
 learn:ic('<path d="M4 20l3-1L20 6l-2-2L5 17z M14 8l3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'),
 lock:ic('<path d="M5 11h14v10H5zM8 11V7q0-4 4-4t4 4v4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>'),
 tick:ic('<path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'),
 pals:ic('<circle cx="8" cy="9" r="3.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="17" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M2 20q0-6 6-6t6 6M16 14q6 0 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
};
