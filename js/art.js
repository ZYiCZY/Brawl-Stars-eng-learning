// 原創角色和場景，全部是 SVG。光從左上來，每個造型都有暗面和亮邊。
const K='#241a2e';
const eyes=(x,y,gap=22,r=6)=>`<g fill="#fff" stroke="${K}" stroke-width="3"><ellipse cx="${x-gap/2}" cy="${y}" rx="${r+2}" ry="${r+3}"/><ellipse cx="${x+gap/2}" cy="${y}" rx="${r+2}" ry="${r+3}"/></g><g fill="${K}"><circle cx="${x-gap/2+2}" cy="${y+1}" r="${r-2}"/><circle cx="${x+gap/2+2}" cy="${y+1}" r="${r-2}"/></g>`;
const svg=(body,label)=>`<svg viewBox="0 0 140 150" role="img" aria-label="${label}"><ellipse cx="70" cy="142" rx="44" ry="7" fill="${K}" opacity=".28"/><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const O=`stroke="${K}" stroke-width="4.5"`;
const legs=(c)=>`<path d="M54 122v14h-10M86 122v14h10" fill="none" stroke="${K}" stroke-width="11"/><path d="M54 122v13h-9M86 122v13h9" fill="none" stroke="${c}" stroke-width="4"/>`;
export const HERO_ART={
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
};
export const FOE_ART={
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
const stall=(x,y,w,a,b)=>{const n=6,s=w/n;return `<g transform="translate(${x} ${y})"><rect x="6" y="24" width="${w-12}" height="70" fill="#5a2430"/><rect x="12" y="30" width="${w-24}" height="26" fill="#ffd98a"/><rect x="0" y="62" width="${w}" height="34" fill="${b}"/><rect y="62" width="${w}" height="6" fill="#fff" opacity=".35"/>${[...Array(n)].map((_,i)=>`<path d="M${i*s} 0h${s}v26a${s/2} ${s/2} 0 0 1-${s} 0z" fill="${i%2?'#fff4dc':a}"/>`).join('')}</g>`;};
export const SCENE=`<svg class="scene" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0f8f8c"/><stop offset="1" stop-color="#f6b65a"/></linearGradient></defs>
 <rect width="400" height="260" fill="url(#sky)"/><circle cx="318" cy="52" r="24" fill="#fff0c2"/>
 <path d="M0 150V96h36V70h34v30h30V58h44v46h34V84h40v26h36V64h46v40h32V78h34v24h34v60H0z" fill="#0b7472" opacity=".65"/>
 <path d="M0 26q100 40 200 8t200-4" fill="none" stroke="#5a2430" stroke-width="3"/>
 ${[[36,36],[92,46],[150,42],[208,31],[262,24],[330,22],[380,26]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><ellipse cy="13" rx="13" ry="11" fill="${i%2?'#ffc62e':'#ff5a3c'}"/><path d="M4 3q8 9 0 20 9-3 9-10T4 3z" fill="#5a2430" opacity=".25"/><path d="M-6 1h12M-6 25h12" stroke="#5a2430" stroke-width="4"/></g>`).join('')}
 ${stall(-20,108,120,'#e23b2e','#c22f2c')}${stall(118,116,104,'#19a99a','#0f7c75')}${stall(240,104,130,'#f08a24','#c8641a')}
 <path d="M0 196h400v64H0z" fill="#b5483a"/><path d="M0 196h400v7H0z" fill="#e0775a"/><path d="M40 260l40-57M150 260l14-57M262 260l-14-57M372 260l-44-57" stroke="#973529" stroke-width="3"/>
</svg>`;
const ic=(p,label='')=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
export const IC={
 cup:ic('<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v4M7 21h10" fill="#ffc62e" stroke="#241a2e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'),
 coin:ic('<circle cx="12" cy="12" r="9" fill="#ffc62e" stroke="#241a2e" stroke-width="2"/><path d="M12 7v10" stroke="#a5631d" stroke-width="3" stroke-linecap="round"/>'),
 box:ic('<path d="M3 9h18v12H3zM2 5h20v5H2zM10 5h4v16h-4z" fill="#ff7a45" stroke="#241a2e" stroke-width="2" stroke-linejoin="round"/>'),
 play:ic('<path d="M4 9v6h4l6 5V4L8 9zM17 8q4 4 0 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'),
 fight:ic('<path d="M4 4l13 13M20 4 7 17M4 16l4 4M20 16l-4 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
 hero:ic('<circle cx="12" cy="8" r="4.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M4 21q1-7 8-7t8 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
 book:ic('<path d="M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zv14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>'),
 pals:ic('<circle cx="8" cy="9" r="3.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="17" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M2 20q0-6 6-6t6 6M16 14q6 0 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
};
