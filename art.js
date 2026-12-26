'use strict';
/* All drawn artwork: rooms, card figures, start-screen pictures. Loaded before the games. */

/* One room per game. r1/r2: background top and bottom, g: the light in the middle, t1/t2: start-screen tile, b1/b2: card backs */
const ROOM = {
  klondike:{r1:'#12694F', r2:'#07362D', g:'#2CA57C', t1:'#37C08F', t2:'#0C6049', b1:'#E8476A', b2:'#A81C46'},
  spider:{r1:'#6B2358', r2:'#2F0D30', g:'#A8447F', t1:'#D9609F', t2:'#7A2660', b1:'#22A79B', b2:'#0E6168'},
  freecell:{r1:'#1F4C96', r2:'#0E2352', g:'#3F7FD6', t1:'#5C9DF2', t2:'#22509F', b1:'#E8476A', b2:'#A81C46'},
  tripeaks:{r1:'#2A2466', r2:'#5B2C63', g:'#5A3F9A', t1:'#F29A6B', t2:'#8C3A6E', b1:'#5A68E0', b2:'#2C2F94'},
  mahjong:{r1:'#7A4326', r2:'#371B0E', g:'#B06F41', t1:'#C98A55', t2:'#7C4425'},
  sudoku:{r1:'#4353B8', r2:'#232C72', g:'#6D80E6', t1:'#8496F5', t2:'#3E4DB3'},
  mines:{r1:'#0F7594', r2:'#08344F', g:'#22A9C0', t1:'#3CC3D6', t2:'#0E6A8C'},
  '2048':{r1:'#A9432F', r2:'#53192F', g:'#DA6C46', t1:'#F08A55', t2:'#A93F33'},
  blocks:{r1:'#5C37B8', r2:'#2A1768', g:'#8A60EA', t1:'#A684FA', t2:'#5A34B8'},
  bubble:{r1:'#8E2C86', r2:'#3A1259', g:'#C654B0', t1:'#EA78C4', t2:'#8E2C86'},
  bottles:{r1:'#3F3F7E', r2:'#1D1B44', g:'#6A69B4', t1:'#9BCB4C', t2:'#3E7A2E'},
  parking:{r1:'#2E7A55', r2:'#144036', g:'#4DA876', t1:'#F0776A', t2:'#A93650'}
};

/* vector suit shapes: crisp and the same on every phone, unlike the font glyphs */
const SUIT_PATH = {
  s:'M10 1C7.5 4.6 2 7.4 2 11.5c0 2.4 1.9 4.2 4.2 4.2 1.3 0 2.4-.5 3.1-1.3-.3 1.9-1.1 3.4-2.5 4.6h6.4c-1.4-1.2-2.2-2.7-2.5-4.6.7.8 1.8 1.3 3.1 1.3 2.3 0 4.2-1.8 4.2-4.2C18 7.4 12.5 4.6 10 1z',
  h:'M10 18.6C4.4 14.3 1.4 11.2 1.4 7c0-2.9 2.1-5 4.8-5 1.6 0 3 .8 3.8 2.2C10.8 2.8 12.2 2 13.8 2c2.7 0 4.8 2.1 4.8 5 0 4.2-3 7.3-8.6 11.6z',
  d:'M10 .8 17.4 10 10 19.2 2.6 10z',
  c:'M10 1.4a4 4 0 0 1 3.3 6.3 4 4 0 1 1-2.5 6.5c.3 2 1.1 3.5 2.5 4.6H6.7c1.4-1.1 2.2-2.6 2.5-4.6a4 4 0 1 1-2.5-6.5A4 4 0 0 1 10 1.4z'
};

/* ---------------- shared gradients (one hidden drawing at the top of the page) ---------------- */
const lg = (id, stops, dir = 'x2="0" y2="1"')=>`<linearGradient id="${id}" x1="0" y1="0" ${dir}>${stops.map(([o, c, a])=>`<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, stops, at = 'cx=".36" cy=".28" r=".85"')=>`<radialGradient id="${id}" ${at}>${stops.map(([o, c, a])=>`<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
function artDefs(){
  const el = document.createElement('div'); el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  const cars = CARC.concat(CAR_HID).map((c, i)=>lg('car' + i, [[0, shade(c, .74)], [.16, tint(c, .12)], [.5, tint(c, .3)], [.84, c], [1, shade(c, .68)]], 'x2="1" y2="0"') + lg('roof' + i, [[0, tint(c, .16)], [.4, tint(c, .55)], [1, tint(c, .12)]], 'x2="1" y2="0"')).join('');
  const balls = BUB.map((c, i)=>rg('ball' + i, [[0, tint(c, .55)], [.42, c], [1, shade(c, .62)]])).join('');
  el.innerHTML = `<svg width="0" height="0"><defs>${cars}${balls}
    ${lg('gold', [[0, '#FFE9A0'], [.5, '#FFC02E'], [1, '#D98500']])}${lg('goldh', [[0, '#D98500'], [.3, '#FFD65C'], [.55, '#FFF0B8'], [1, '#E39A0C']], 'x2="1" y2="0"')}
    ${lg('paper', [[0, '#FFFFFF'], [1, '#EDE6F7']])}${lg('ivory', [[0, '#FFFEF8'], [1, '#F1E3C4']])}${lg('jade', [[0, '#46C99A'], [1, '#157354']])}
    ${lg('robeR', [[0, '#F0506F'], [1, '#A31340']])}${lg('robeB', [[0, '#5B63D8'], [1, '#262A86']])}
    ${lg('skin', [[0, '#FFDDBF'], [1, '#F2B48E']])}${lg('glassy', [[0, '#FFFFFF', .85], [.3, '#FFFFFF', .12], [.75, '#FFFFFF', .05], [1, '#FFFFFF', .45]], 'x2="1" y2="0"')}
    ${lg('win', [[0, '#E9F8FF'], [1, '#8CC4E8']])}${lg('snow', [[0, '#FFFFFF'], [1, '#E3D6F5']])}
    ${rg('iron', [[0, '#8791B8'], [.35, '#3E4570'], [1, '#14142F']])}${rg('bug', [[0, '#7E62C9'], [.45, '#3B2673'], [1, '#170C38']])}
    ${lg('shine', [[0, '#FFFFFF', .6], [.5, '#FFFFFF', 0]])}${lg('flagr', [[0, '#FF7B8E'], [1, '#DB2450']], 'x2="1" y2="0"')}
  </defs></svg>`;
  document.body.prepend(el);
}

/* ---------------- court figures: king, queen, jack; red suits in crimson, black suits in indigo ---------------- */
function courtSVG(r, red){
  const robe = red ? 'url(#robeR)' : 'url(#robeB)', deep = red ? '#7F0D33' : '#1A1D66', gem = red ? '#3D6BE8' : '#E63C63', hair = r === 13 ? (red ? '#B9622B' : '#8E8AA6') : r === 12 ? (red ? '#6B3322' : '#2E2350') : (red ? '#E7A83B' : '#5A3422');
  const eyes = y=>`<circle cx="26" cy="${y}" r="1.55" fill="#2B1E4A"/><circle cx="34" cy="${y}" r="1.55" fill="#2B1E4A"/>`;
  const blush = y=>`<circle cx="23.2" cy="${y}" r="2" fill="#F07A7A" opacity=".45"/><circle cx="36.8" cy="${y}" r="2" fill="#F07A7A" opacity=".45"/>`;
  const body = `<path d="M3 60C3 46 14 40 30 40s27 6 27 20z" fill="${robe}"/>`;
  if(r === 13) return `<svg class="fig" viewBox="0 0 60 56" aria-hidden="true">${body}
    <path d="M12 44C20 41 40 41 48 44l3 5c-7 6-35 6-42 0z" fill="#FFF8EE"/><path d="M15 47l1 3M22 49l.6 3M30 49.6v3M38 49l-.6 3M45 47l-1 3" stroke="#2B1E4A" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M17.5 21h25v10c0 10-6 16.5-12.500 16.500S17.500 41 17.500 31z" fill="${hair}"/><path d="M20.500 18h19v11c0 5-4 8-9.500 8s-9.500-3-9.500-8z" fill="url(#skin)"/>
    <path d="M22.500 32.500c2.500-2.800 5.500-2.300 7.500-.6 2-1.700 5-2.200 7.500.6-2.500 2-5.500 1.800-7.500.6-2 1.200-5 1.400-7.500-.6z" fill="${hair}"/>${eyes(26)}${blush(29.500)}
    <path d="M16.500 19.500L13.500 5l8.300 6L30 1.500 38.200 11l8.300-6-3 14.500z" fill="url(#gold)"/><path d="M16.500 19.500h27v-3.200h-27z" fill="#C67A00" opacity=".55"/><circle cx="30" cy="12.500" r="2.300" fill="${gem}"/><circle cx="13.500" cy="4.500" r="1.900" fill="#FFF0B8"/><circle cx="30" cy="2" r="2" fill="#FFF0B8"/><circle cx="46.500" cy="4.500" r="1.900" fill="#FFF0B8"/></svg>`;
  if(r === 12) return `<svg class="fig" viewBox="0 0 60 56" aria-hidden="true"><path d="M30 9c11 0 17 7 17 17 0 9 1 14 5 19H8c4-5 5-10 5-19 0-10 6-17 17-17z" fill="${hair}"/>${body}
    <path d="M20 41c3 6 17 6 20 0l3 1.500C39 52 21 52 17 42.500z" fill="#FFF8EE"/><path d="M26 34h8v7c-2 3-6 3-8 0z" fill="#EBA880"/><path d="M20 21c0-6 20-6 20 0v7c0 6-5 10-10 10s-10-4-10-10z" fill="url(#skin)"/>
    <path d="M19.500 25c0-9 4-12 10.500-12s10.500 3 10.500 12c-3-1.500-6-4-7-7.500-2.500 4-8 6.500-14 7.500z" fill="${hair}"/>${eyes(27.500)}${blush(31)}<path d="M27.300 33c1.500 1.600 3.900 1.600 5.400 0" stroke="#D0355A" stroke-width="1.900" fill="none" stroke-linecap="round"/>
    <path d="M20 13l-2-8 6 3.500L30 1l6 7.500L42 5l-2 8c-6-2.500-14-2.500-20 0z" fill="url(#gold)"/><circle cx="30" cy="7.800" r="2.100" fill="${gem}"/><circle cx="30" cy="46.500" r="2.400" fill="url(#gold)"/><circle cx="30" cy="46.500" r="1.100" fill="${gem}"/></svg>`;
  return `<svg class="fig" viewBox="0 0 60 56" aria-hidden="true"><path d="M17 20h26v13c0 4-1 7-3 9H20c-2-2-3-5-3-9z" fill="${hair}"/>${body}
    <path d="M22 41l8 9 8-9 4 2-7 13H25l-7-13z" fill="#FFF8EE"/><path d="M26 35h8v7l-4 4-4-4z" fill="#EBA880"/><path d="M20.500 20h19v9c0 6-4.500 9.500-9.500 9.500s-9.500-3.500-9.500-9.500z" fill="url(#skin)"/>${eyes(27)}${blush(30.500)}<path d="M27.300 33c1.500 1.300 3.900 1.300 5.400 0" stroke="#A4483F" stroke-width="1.600" fill="none" stroke-linecap="round"/>
    <path d="M41 13C49 11 54 6 54 0c-8 0-14 4-15 12z" fill="url(#gold)"/><path d="M42 11c4-2 8-5 10-9" stroke="#C67A00" stroke-width="1.100" fill="none"/><path d="M14 20C12 9 20 5 30 5s18 4 16 15c-10-4-22-4-32 0z" fill="${robe}"/><path d="M13.500 21c10-5 23-5 33 0l-.6-4c-10-4.500-22-4.500-31.800 0z" fill="${deep}"/><circle cx="40" cy="14" r="2.200" fill="${gem}"/></svg>`;
}

/* ---------------- small helpers for the pictures ---------------- */
/* soft shadow from three stacked shapes; SVG filters come out blurry in Safari */
const shadow = (w, h, r)=>[[2.6, .1], [1.4, .13], [.3, .17]].map(([g, o])=>`<rect x="${-g}" y="${3 - g}" width="${w + g*2}" height="${h + g*2}" rx="${r + g}" fill="#0C0524" opacity="${o}"/>`).join('');
const suitAt = (s, x, y, size, fill)=>`<path d="${SUIT_PATH[s]}" transform="translate(${x - size/2} ${y - size/2}) scale(${size/20})" fill="${fill}"/>`;
const RED = '#E0294F', DARK = '#2B1E4A';
function cardArt(x, y, w, rot, rank, s){
  const h = w*1.4, c = s === 'h' || s === 'd' ? RED : DARK, court = {K:13, Q:12, J:11}[rank];
  const mid = court ? `<g transform="translate(${w*.09} ${h*.36})"><rect width="${w*.82}" height="${h*.58}" rx="${w*.08}" fill="${c === RED ? '#FFE3DE' : '#E3E4FF'}"/><svg x="${w*.02}" y="${h*.02}" width="${w*.78}" height="${h*.56}" overflow="hidden">${courtSVG(court, c === RED).replace('class="fig"', `width="${w*.78}" height="${h*.56}"`)}</svg></g>` : suitAt(s, w/2, h*.64, w*.6, c);
  return `<g transform="translate(${x} ${y}) rotate(${rot} ${w/2} ${h/2})">${shadow(w, h, w*.14)}<rect width="${w}" height="${h}" rx="${w*.14}" fill="url(#paper)"/><text x="${w*.1}" y="${h*.29}" font-family="Rubik,sans-serif" font-weight="800" font-size="${w*.4}" fill="${c}">${rank}</text>${suitAt(s, w*.76, h*.17, w*.27, c)}${mid}</g>`;
}
function backArt(x, y, w, rot, a, b){
  const h = w*1.4; return `<g transform="translate(${x} ${y}) rotate(${rot} ${w/2} ${h/2})">${shadow(w, h, w*.14)}<rect width="${w}" height="${h}" rx="${w*.14}" fill="#fff"/><rect x="${w*.08}" y="${w*.08}" width="${w*.84}" height="${h - w*.16}" rx="${w*.09}" fill="${a}"/><path d="M${w/2} ${h*.2}L${w*.8} ${h/2} ${w/2} ${h*.8} ${w*.2} ${h/2}z" fill="${b}"/><path d="M${w/2} ${h*.33}L${w*.67} ${h/2} ${w/2} ${h*.67} ${w*.33} ${h/2}z" fill="#fff" opacity=".85"/></g>`;
}
const ballArt = (x, y, r, i)=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ball${i})"/><path d="${SYM[i]}" transform="translate(${x - r*.5} ${y - r*.5}) scale(${r/20})" fill="${shade(BUB[i], .5)}" opacity=".6" fill-rule="evenodd"/><ellipse cx="${x - r*.32}" cy="${y - r*.5}" rx="${r*.32}" ry="${r*.2}" transform="rotate(-32 ${x - r*.32} ${y - r*.5})" fill="#fff" opacity=".85"/></g>`;
const gemArt = (x, y, s, c)=>`<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s*.2}" fill="${shade(c, .66)}"/><rect width="${s}" height="${s*.9}" rx="${s*.2}" fill="${c}"/><rect x="${s*.09}" y="${s*.07}" width="${s*.82}" height="${s*.4}" rx="${s*.14}" fill="#fff" opacity=".38"/><rect x="${s*.24}" y="${s*.24}" width="${s*.52}" height="${s*.44}" rx="${s*.12}" fill="${tint(c, .22)}"/></g>`;
const numArt = (x, y, s, rot, c, n)=>`<g transform="translate(${x} ${y}) rotate(${rot} ${s/2} ${s/2})">${shadow(s, s, s*.24)}<rect width="${s}" height="${s}" rx="${s*.24}" fill="${shade(c, .68)}"/><rect width="${s}" height="${s*.91}" rx="${s*.24}" fill="${c}"/><rect x="${s*.07}" y="${s*.05}" width="${s*.86}" height="${s*.42}" rx="${s*.18}" fill="#fff" opacity=".34"/><text x="${s/2}" y="${s*.67}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="${s*.56}" fill="${DARK}">${n}</text></g>`;
function tubeArt(x, y, w, h, cols){
  const r = w/2, seg = (h*.86 - r)/4; let s = '', top = y + h;
  const id = 'tb' + x; s += `<clipPath id="${id}"><path d="M${x} ${y}h${w}v${h - r}a${r} ${r} 0 0 1-${w} 0z"/></clipPath><path d="M${x} ${y}h${w}v${h - r}a${r} ${r} 0 0 1-${w} 0z" fill="#fff" opacity=".28"/><g clip-path="url(#${id})">`;
  cols.forEach((c, k)=>{ const hh = seg + (k ? 0 : r); top -= hh; s += `<rect x="${x}" y="${top}" width="${w}" height="${hh + 1}" fill="${c}"/>${k ? `<ellipse cx="${x + r}" cy="${top + hh}" rx="${r}" ry="2.600" fill="${c}"/>` : ''}`; });
  if(cols.length) s += `<ellipse cx="${x + r}" cy="${top}" rx="${r}" ry="2.800" fill="${tint(cols[cols.length - 1], .4)}"/>`;
  return s + `</g><path d="M${x} ${y}h${w}v${h - r}a${r} ${r} 0 0 1-${w} 0z" fill="url(#glassy)" stroke="#fff" stroke-opacity=".75" stroke-width="1.600"/><rect x="${x - 2.5}" y="${y - 3}" width="${w + 5}" height="5.500" rx="2.700" fill="#fff"/>`;
}
const MINE_BODY = `<g stroke="#20224A" stroke-width="7" stroke-linecap="round"><path d="M50 8v84M8 50h84M20.300 20.300l59.400 59.400M20.300 79.700l59.400-59.400"/></g><g fill="#8791B8"><circle cx="50" cy="8" r="5"/><circle cx="50" cy="92" r="5"/><circle cx="8" cy="50" r="5"/><circle cx="92" cy="50" r="5"/><circle cx="20.300" cy="20.300" r="5"/><circle cx="79.700" cy="79.700" r="5"/><circle cx="20.300" cy="79.700" r="5"/><circle cx="79.700" cy="20.300" r="5"/></g><circle cx="50" cy="50" r="31" fill="url(#iron)"/><ellipse cx="39" cy="36" rx="9" ry="5.500" transform="rotate(-35 39 36)" fill="#fff" opacity=".8"/>`;
const MINE_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true">${MINE_BODY}</svg>`;
const FLAG_BODY = `<path d="M34 90V12" stroke="#FFF4DC" stroke-width="8" stroke-linecap="round"/><path d="M36 14c16-9 28 8 48 0v36c-20 8-32-9-48 0z" fill="url(#flagr)"/><path d="M36 14c16-9 28 8 48 0v9c-20 8-32-9-48 0z" fill="#fff" opacity=".3"/>`;
const FLAG_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 90V10" stroke="#2B1E4A" stroke-width="10" stroke-linecap="round"/><path d="M35 12L88 34 35 57z" fill="#D01238" stroke="#D01238" stroke-width="6" stroke-linejoin="round"/></svg>`;
const TROPHY_SVG = `<svg class="cup" viewBox="0 0 120 104" aria-hidden="true"><g><path d="M34 20H16c-2 20 8 32 24 34M86 20h18c2 20-8 32-24 34" fill="none" stroke="url(#gold)" stroke-width="7" stroke-linecap="round"/><path d="M52 60h16l3 20H49z" fill="#D98500"/><path d="M30 10h60c1 32-10 54-30 54S29 42 30 10z" fill="url(#goldh)"/><rect x="26" y="5" width="68" height="10" rx="5" fill="url(#gold)"/><rect x="36" y="78" width="48" height="16" rx="5" fill="#5A34B8"/><rect x="36" y="78" width="48" height="6" rx="3" fill="#8A60EA"/></g><path d="M60 21l4.700 9.500 10.500 1.500-7.600 7.400 1.800 10.400L60 44.900l-9.400 4.900 1.800-10.400-7.600-7.400 10.500-1.500z" fill="#fff" opacity=".92"/></svg>`;

/* ---------------- start-screen pictures (160 x 108) ---------------- */
const pic = s=>`<svg viewBox="0 0 160 108" aria-hidden="true">${s}</svg>`;
const ART = {
  klondike:()=>pic(backArt(22, 20, 50, -17, '#E8476A', '#A81C46') + cardArt(88, 20, 50, 16, 'Q', 'h') + cardArt(52, 8, 56, -1, 'A', 's')),
  spider:()=>`<svg class="corner" viewBox="60 -13 110 122" aria-hidden="true"><g stroke="#fff" stroke-opacity=".38" stroke-width="1.300" fill="none" transform="translate(9 -13) scale(1.03)"><path d="M160 0L40 2M160 0L74 52M160 0l-36 86M160 0l2 110"/><path d="M128-2c-1 8 1 12 4 17 6 1 10 6 15 15 5-2 9-1 14 2M104-3c-2 14 2 22 7 32 11 2 18 11 24 29 8-3 17-2 26 3M80-5c-3 20 2 36 12 46 16 4 26 18 36 38 10-3 22-2 34 3"/></g></svg>` + pic(`
    <path d="M78-4v34" stroke="#fff" stroke-opacity=".8" stroke-width="1.800"/><g fill="none" stroke="#2A1756" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"><path d="M60 58L38 40 24 52M58 66L34 62 20 78M60 74L42 80 34 98M66 52L52 30 38 26"/><path d="M96 58l22-18 14 12M98 66l24-4 14 16M96 74l18 6 8 18M90 52l14-22 14-4"/></g>
    <g><ellipse cx="78" cy="76" rx="29" ry="25" fill="#0C0524" opacity=".25"/><ellipse cx="78" cy="72" rx="28" ry="25" fill="url(#bug)"/><circle cx="78" cy="46" r="18.500" fill="url(#bug)"/></g>${suitAt('s', 78, 77, 24, '#FF7FB4')}<ellipse cx="66" cy="60" rx="8" ry="4.500" transform="rotate(-30 66 60)" fill="#fff" opacity=".35"/>
    <circle cx="70.500" cy="44" r="7.600" fill="#fff"/><circle cx="86" cy="44" r="7.600" fill="#fff"/><circle cx="72" cy="45.500" r="4" fill="${DARK}"/><circle cx="84.500" cy="45.500" r="4" fill="${DARK}"/><circle cx="73.400" cy="43.800" r="1.400" fill="#fff"/><circle cx="85.900" cy="43.800" r="1.400" fill="#fff"/><path d="M73 56c3 2.600 7 2.600 10 0" stroke="#FF9CC6" stroke-width="2.400" fill="none" stroke-linecap="round"/>`),
  freecell:()=>pic([0, 1, 2, 3].map(i=>`<rect x="${13 + i*35}" y="8" width="29" height="40" rx="5" fill="#0B2350" opacity=".45"/><rect x="${13 + i*35}" y="9.500" width="29" height="40" rx="5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.500"/>`).join('') + cardArt(13, 8, 29, 0, 'A', 'c') + cardArt(118, 8, 29, 0, '2', 'd') + cardArt(52, 22, 58, 5, 'K', 's')),
  tripeaks:()=>pic(`<circle cx="112" cy="30" r="17" fill="#FFE59A"/><circle cx="112" cy="30" r="26" fill="#FFE59A" opacity=".25"/>
    <path d="M-16 112L34 30l50 82z" fill="#7C3C80"/><path d="M34 30l12 20-6-3-5 6-5-6-8 4z" fill="url(#snow)"/><path d="M75 112l53-74 53 74z" fill="#7C3C80"/><path d="M128 38l12 17-6-2-5 6-6-6-7 3z" fill="url(#snow)"/>
    <path d="M28 108L80 8l52 100z" fill="#4D2A73"/><path d="M80 8l52 100H92z" fill="#371B5B"/><path d="M80 8l18 35-9-4-8 9-8-9-11 5z" fill="url(#snow)"/><path d="M-140 104c50-16 80 6 120-4 30-10 70-10 100-4s60 6 100-4 80 10 140-4v140h-460z" fill="#2B1550"/>` + cardArt(28, 54, 31, -9, '7', 'd') + cardArt(64, 58, 31, 2, '8', 's') + cardArt(100, 55, 31, 10, '9', 'h')),
  mahjong:()=>{
    const t = (x, y, r, face)=>`<g transform="translate(${x} ${y}) rotate(${r} 24 30)"><g><g transform="translate(6 7)">${shadow(48, 62, 9)}</g><rect x="6" y="7" width="48" height="62" rx="9" fill="url(#jade)"/><rect x="3" y="3.500" width="48" height="62" rx="9" fill="#D9C08C"/></g><rect width="48" height="62" rx="9" fill="url(#ivory)"/><rect x="1.500" y="1.500" width="45" height="59" rx="8" fill="none" stroke="#fff" stroke-width="2"/><svg x="5" y="5" width="38" height="52">${mjFace(face).replace('<svg ', '<svg width="38" height="52" ')}</svg></g>`;
    return pic(t(18, 30, -8, 6) + t(94, 28, 9, 34) + t(54, 12, 0, 31)); },
  sudoku:()=>{
    const n = [5, 0, 3, 0, 7, 0, 1, 0, 9]; let g = '';
    n.forEach((v, i)=>{ const x = 36 + (i%3)*28, y = 10 + (i/3|0)*28; g += `<rect x="${x}" y="${y}" width="26" height="26" rx="5" fill="${i === 4 ? '#FFC83D' : (i%2 ? '#E9E4FA' : '#FFFFFF')}"/>${v ? `<text x="${x + 13}" y="${y + 19.500}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="18" fill="${DARK}">${v}</text>` : ''}`; });
    return pic(`<g transform="rotate(-6 80 54)"><g transform="translate(29 4)">${shadow(96, 96, 12)}</g><rect x="29" y="4" width="96" height="96" rx="12" fill="#C9C0EC"/><rect x="29" y="3" width="96" height="94" rx="12" fill="#F6F3FF"/>${g}</g><g transform="translate(112 34) rotate(24)"><path d="M3 0h13v44L9.500 62 3 44z" fill="#0C0524" opacity=".2"/><rect width="13" height="44" fill="#FFC83D"/><rect x="4.300" width="4.300" height="44" fill="#FFE08A"/><rect y="-9" width="13" height="9" fill="#C9CEE6"/><path d="M0-9v-4a6.500 6.500 0 0 1 13 0v4z" fill="#FF7FA6"/><path d="M0 44h13L6.500 62z" fill="#FFE3C2"/><path d="M4 55h5L6.500 62z" fill="${DARK}"/></g>`); },
  mines:()=>pic(`<g transform="translate(22 4) scale(.86)">${MINE_BODY}</g><g transform="translate(88 6) scale(.78)">${FLAG_BODY}</g><path d="M-150 86c12-10 26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0v110h-480z" fill="#1291B3"/><path d="M-170 97c12-9 26-9 40 0s26 9 40 0s26-9 40 0s26 9 40 0s26-9 40 0s26 9 40 0s26-9 40 0s26 9 40 0s26-9 40 0s26 9 40 0s26-9 40 0s26 9 40 0s26-9 40 0v100h-520z" fill="#0A5E80"/><path d="M-150 86c12-10 26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0s26-10 40 0s26 10 40 0" fill="none" stroke="#C9F6FF" stroke-width="2.500" opacity=".85"/>`),
  '2048':()=>pic(numArt(14, 46, 46, -7, '#FFE9B0', 2) + numArt(56, 26, 50, 4, '#FFC83D', 4) + numArt(100, 6, 50, -4, '#FF7D9F', 8)),
  blocks:()=>{ const b = [[2, 0, 3], [0, 1, 0], [1, 1, 0], [2, 1, 3], [3, 1, 1], [0, 2, 0], [1, 2, 4], [2, 2, 3], [3, 2, 1], [4, 2, 1], [4, 1, 2]]; return pic(`<g>${b.map(([x, y])=>`<g transform="translate(${17 + x*25.5} ${14 + y*27})">${shadow(25, 25, 5)}</g>`).join('')}${b.map(([x, y, c])=>gemArt(17 + x*25.500, 14 + y*27, 25, BK_COL[c])).join('')}</g>`); },
  bubble:()=>pic(`<path d="M80 92L112 52" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 9" opacity=".8"/>` + [[22, 16, 0], [52, 16, 1], [82, 16, 3], [112, 16, 2], [142, 16, 0], [37, 42, 2], [67, 42, 0], [97, 42, 1], [127, 42, 1]].map(([x, y, c])=>ballArt(x, y, 14.700, c)).join('') + ballArt(78, 90, 16, 1)),
  bottles:()=>pic(`<rect x="8" y="94" width="144" height="10" rx="4" fill="#7A4323"/><rect x="8" y="94" width="144" height="4" rx="2" fill="#C98450"/>` + tubeArt(28, 14, 26, 81, [LIQ[0], LIQ[1], LIQ[10], LIQ[0]]) + tubeArt(67, 14, 26, 81, [LIQ[10], LIQ[10], LIQ[4]]) + tubeArt(106, 14, 26, 81, [LIQ[1], LIQ[5]])),
  parking:()=>{
    const car = (i, len, x, y, r, w)=>{ const h = (len*50 - 10)*w/39; return `<g transform="translate(${x} ${y}) rotate(${r} ${w/2} ${h/2})"><svg width="${w}" height="${h}" overflow="visible">${carSVG(i, len, r, 18).replace('class="car-svg"', `width="${w}" height="${h}" overflow="visible"`)}</svg></g>`; };
    return pic(`<rect x="8" y="4" width="144" height="100" rx="14" fill="#3C3A55"/><path d="M42 10v38M78 10v38M114 10v38M42 104V66M78 104V66M114 104V66" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" stroke-linecap="round"/>` + car(1, 2, 12, -5, 0, 27) + car(2, 2, 83, -5, 180, 27) + car(3, 2, 47, 51, 90, 27) + car(4, 2, 119, 38, 0, 27)); }
};

/* ---------------- scenery behind the table ---------------- */
const emblem = (s, extra = '')=>`<svg class="emblem" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="84" stroke-dasharray="2 7" stroke-linecap="round" stroke-width="3"/></g>${extra}${s ? suitAt(s, 100, 100, 92, '#fff') : ''}</svg>`;
const SCENE = {
  klondike:emblem('s'),
  freecell:emblem('', `<g fill="#fff">${suitAt('s', 100, 62, 44, '#fff')}${suitAt('h', 138, 100, 44, '#fff')}${suitAt('c', 100, 138, 44, '#fff')}${suitAt('d', 62, 100, 44, '#fff')}</g>`),
  spider:`<svg class="web" viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.600"><path d="M300 300L0 290M300 300L22 196M300 300L84 100M300 300L176 34M300 300L292 0"/>${[.24, .42, .6, .78, .95].map(k=>{ const p = [[0, 290], [22, 196], [84, 100], [176, 34], [292, 0]].map(([x, y])=>[300 + (x - 300)*k, 300 + (y - 300)*k]); let d = `M${p[0]}`; for(let i=1;i<p.length;i++){ const mx = (p[i-1][0] + p[i][0])/2, my = (p[i-1][1] + p[i][1])/2; d += `Q${mx + (300 - mx)*.13} ${my + (300 - my)*.13} ${p[i]}`; } return `<path d="${d}"/>`; }).join('')}</g></svg>`,
  tripeaks:`<svg class="hills" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${lg('dusk', [[0, '#2A2466'], [.38, '#6B3B8C'], [.62, '#D9617C'], [.8, '#F7A871'], [1, '#FFD08A']])}${lg('m1', [[0, '#A85A93'], [1, '#C96F86']])}${lg('m2', [[0, '#6D3A82'], [1, '#8E4682']])}${lg('m3', [[0, '#3C2264'], [1, '#2A1550']])}</defs><rect x="-800" width="2000" height="800" fill="url(#dusk)"/>
    <g fill="#fff">${[[40, 60, 1.4], [92, 130, 1], [150, 46, 1.2], [214, 104, 1.5], [268, 58, 1], [330, 120, 1.4], [372, 40, 1], [24, 190, 1], [352, 210, 1.1], [186, 176, .9]].map(([x, y, r])=>`<circle cx="${x}" cy="${y}" r="${r}" opacity=".75"/>`).join('')}</g><circle cx="288" cy="520" r="96" fill="#FFE3A0" opacity=".22"/><circle cx="288" cy="520" r="58" fill="#FFE9B5"/>
    <g id="hl"><path d="M-20 700L60 520l52 74 60-116 84 150 60-84 104 150v110H-20z" fill="url(#m1)"/><path d="M-20 760L40 610l58 74 92-158 96 160 58-66 80 130v60H-20z" fill="url(#m2)"/><path d="M190 526l34 57-15-5-14 15-14-17-20 10z" fill="url(#snow)" opacity=".9"/></g><use href="#hl" x="-420"/><use href="#hl" x="420"/><path d="M-700 800V700c120 34 200 20 300-6s240 40 380 22c60-34 120-12 176-30s110-30 264 24c130 30 250-40 400-14s200 20 300-6v110z" fill="url(#m3)"/></svg>`
};
