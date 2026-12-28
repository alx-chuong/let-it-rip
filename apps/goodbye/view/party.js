import { passenger, witness, glasses, launch, microphone } from './launch.js';
import { g, P, L, fit, paintOn, wrap, font, slow } from './art.js';

const ink = '#211436', gold = '#ffcf62', cream = '#fff4c7';
const progress = n => Math.max(0, Math.min(1, n));
const colors = [gold, '#ff769a', '#62f6e0', cream];
const dot = (x, y, r, c) => P(c, () => g.arc(x, y, r, 0, 7));

function burst(x, y, radius, c, p) {
  g.save(); g.translate(x, y);
  for (let i = 0; i < 24; i++) {
    g.rotate(Math.PI / 12);
    const r = radius * slow(p) * (i % 2 ? .66 : 1);
    L(c, 1.6, () => { g.moveTo(r * .32, 0); g.lineTo(r * .82, 0); });
    dot(r, 0, 2, i % 2 ? cream : c);
  }
  g.restore();
}

// Respect the vertical space too. A multiword name can fit the width at four large lines.
export function lettering(text, sign) {
  const width = sign ? 174 : 360, height = sign ? 84 : 96, limit = sign ? 4 : 6;
  let size = sign ? 54 : 42;
  for (;;) {
    const result = wrap(text, width, size, limit, 12);
    if (result.lines.length * result.px <= height) return result;
    size = Math.floor(height / result.lines.length);
  }
}

// Text metrics are stable between frames. Invalidate after the embedded font loads.
let sign;
function marquee(title) {
  const ready = document.fonts?.status;
  if (sign?.title !== title || sign.ready !== ready)
    sign = { title, ready, ...lettering(title, true) };
  font(sign.px);
  return sign;
}

// Keep the sky and rooftop full bleed, fitting the characters to the shorter axis.
function curtains(w,h,cord,open) {
  for(const side of [-1,1]) {
    g.save(); g.scale(side,1);g.translate(w*open*.53,0);
    for(let i=0;i<9;i++) {
      const x=i*w/17;
      const cloth=g.createLinearGradient(x,0,x+w/16,0);
      cloth.addColorStop(0,'#641037');cloth.addColorStop(.52,'#b31f49');cloth.addColorStop(1,'#720f35');
      const edge=h*(.11+.02*Math.cos(i));
      P(cloth,()=>g.roundRect(x,-h,w/16+1,h+edge,13));
      L('#ffc452',3,()=>{g.moveTo(x,edge-14);g.lineTo(x+w/16,edge-14);});
    }
    g.restore();
  }
  if (open===0) {
    const end = -h*.49+cord*54;
    L(gold,4,()=>{g.moveTo(132,-h);g.lineTo(132,end);});
    dot(132,end,11,gold);dot(129,end-3,4,cream);
    for (let i=-2;i<=2;i++) L(gold,3,()=>{g.moveTo(132,end+8);g.lineTo(132+i*4,end+26);});
  }
}

function seats(i) { return {side:i%2?1:-1, x:(i%2?1:-1)*(i<2?145:157), y:i<2?-23:-128}; }

export function micPosition(cue,count) {
  if (cue.act==='entrance') return [-74,-45];
  const {side,x,y}=seats(cue.index%count);
  return [x-side*43,y-16];
}

function cast(data,cue,age,t,dance,photo) {
  const {act,index}=cue, speaker=index%data.guests.length;
  const brace=act==='fuse' || act==='flight' && age<.65;
  const kick=act==='stall' ? Math.sin(progress((age-2.05)/.45)*Math.PI) : 0;
  data.guests.forEach((v,i)=>{
    const active=act==='roast' && i===speaker;
    const {side,x,y}=seats(i);
    const laugh=act==='roast' && !active ? Math.sin(progress((age-.42-i*.12)/.6)*Math.PI) : 0;
    const hop=photo || brace ? 0 : Math.abs(Math.sin(t*(dance?7:4)+side+i))*(dance?19:active?11:3)+laugh*10;
    g.save();g.translate(x+(i===0?kick*46:0),y);
    if (i>=2) {
      P('#291a4a',()=>g.roundRect(-40,6,80,9,4));L(gold,2,()=>{g.moveTo(-39,6);g.lineTo(39,6);});
    }
    g.save();
    const scale=(i>=2?.55:.72)*(active?1.16:1);
    g.scale(scale,scale);
    witness(v,side,active,t,hop,dance,brace,side*(brace?.26:laugh*.22));
    g.restore();
    if(i===0 && kick>0) {
      L(ink,6,()=>{g.moveTo(8,-4);g.lineTo(16+kick*36,-4-kick*48);});
      P('#ed3b58',()=>g.roundRect(12+kick*36,-14-kick*48,25,12,5));
    }
    if (act==='entrance' || active || photo) {
      if (i>=2) g.translate(-side*11,0);
      P(active?gold:ink,()=>g.roundRect(-42,5,84,18,8));
      g.fillStyle=active?ink:cream;g.textAlign='center';fit(v.label,0,18,79,14,10);
    }
    g.restore();
  });
  if(act==='entrance' || act==='roast') {
    const from=act==='entrance' ? [0,-76] : micPosition({act:index?'roast':'entrance',index:index-1},data.guests.length);
    const to=micPosition(cue,data.guests.length);
    const q=slow(progress(age/.75)), arc=Math.sin(Math.PI*q);
    const hand=data.pointer;
    microphone(hand?hand.x:from[0]+(to[0]-from[0])*q,hand?hand.y:from[1]+(to[1]-from[1])*q-arc*55,arc*6.28+(to[0]<0?-.38:.38));
  }
}

export function rooftop(w, h, total, data, cue, age, t, drag = 0) {
  const { act, index } = cue, title = data.name;
  const photo = act === 'photo', cheer = act === 'cheer' || photo;
  const finale = cheer ? 6 + age : act === 'show' ? age : -1;

  const s = Math.min(w / 400, h / 300), floor = h - 34 * s;
  const sky = g.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, '#161541');
  sky.addColorStop(.5, finale>=0 ? '#362269' : '#643994');
  sky.addColorStop(1, finale>=0 ? '#9f4981' : '#ff8275');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 64; i++) dot(w * (i * .618 % 1), floor * (i * .373 % 1), i % 3 ? .7 : 1.4, cream);
  for (let i = 0; i < 17; i++) {
    const x = i * w / 17, y = floor - s * (36 + i * 47 % 78);
    g.fillStyle = i % 2 ? '#32205b' : '#432967';
    g.fillRect(x, y, w / 17 + 1, floor - y);
    g.fillRect(x + 4, y - 7, 9, 8);
    for (let j = 0; j < 10 && y + 12 * j + 10 < floor; j++)
      for (let k = 5; k < w / 17 - 3; k += 8) if ((i + j * k) % 4) {
        g.fillStyle = (j + i) % 3 ? '#ffc878' : '#b286da'; g.fillRect(x + k, y + 6 + j * 12, 3, 5);
      }
  }
  g.fillStyle = ink; g.fillRect(0, floor, w, total - floor);
  g.fillStyle = '#bc6286'; g.fillRect(0, floor, w, 5);
  const cord = u => s * (9 + 32 * Math.sin(Math.PI * u));
  L(ink, 2, () => { for (let i = 0; i <= 60; i++) g.lineTo(w * i / 60, cord(i / 60)); });
  g.save(); g.shadowBlur = 14 * s; g.shadowColor = gold;
  for (let i = 1; i < 18; i++) dot(w * i / 18, cord(i / 18) + 4 * s, 4 * s, colors[i % 4]);
  g.restore();
  if (finale >= 0) {
    const wave = Math.min(3, Math.floor(finale / 2));
    for (const [u, v, r, color, delay] of [[.2,.34,54,0,0],[.79,.39,61,2,.45],[.52,.28,40,1,.85]]) {
      const phase = finale - wave * 2 - delay;
      if (phase <= 0) continue;
      g.globalAlpha = wave === 3 ? 1 : progress((1.95 - phase - delay) * 2);
      burst(w * (wave % 2 ? u : 1-u), floor * v, r * s, colors[(color+wave+1)%4], progress(phase));
    }
    g.globalAlpha = 1;
    for(const fire of data.bursts) {
      const q=photo || !t ? 1 : progress((t-fire.time)/.85);
      const x=fire.x*w,y=fire.y*h;
      burst(x,y,(29+fire.k%3*9)*s,colors[fire.k%4],q);
      if(q<1) for(let j=0;j<15;j++){
        const a=j*2.4;
        dot(x+Math.cos(a)*q*83*s,y+(Math.sin(a)*q*83+q*q*54)*s,2*s,colors[j%4]);
      }
    }
    for (let i = 0; i < 84; i++) {
      g.save(); g.translate(w * (i * .754 % 1), floor * ((i * .379 + finale * .24) % 1));
      g.rotate(i + finale * 4); g.fillStyle = colors[i % 4]; g.fillRect(0, 0, 3 * s, 8 * s); g.restore();
    }
  }
  g.save(); g.translate(w/2, floor); g.scale(s,s);
  const stage = ['welcome','entrance','roast','toast','clink'].includes(act);
  if (stage) {
    const open = act === 'entrance' ? slow(progress(age / 2)) : 1;
    for (const side of [-1,1]) {
      P('#ffffff18', () => {
        g.moveTo(side * 175,-285); g.lineTo(-82+30*Math.sin(t*1.7),0); g.lineTo(82+30*Math.sin(t*1.7),0);
      });
    }
    P('#e43561', () => { g.moveTo(-48,-40*open); g.lineTo(48,-40*open); g.lineTo(89,10); g.lineTo(-89,10); });
    for (const side of [-1,1]) L(gold,3,()=>{ g.moveTo(side*43,-40*open); g.lineTo(side*78,10); });
  }
  if (act === 'entrance' || act === 'welcome') {
    // The pennants catch the breeze as the carpet unrolls.
    for (let i = -5; i <= 5; i++) {
      const x = i * 29, y = -floor / s + cord((w/2+x*s)/w) / s + 8;
      P(colors[(i+5)%4], () => {
        g.moveTo(x-9,y); g.lineTo(x+9,y); g.lineTo(x+4*Math.sin(t*3+i),y+19);
      });
    }
  }
  if (act==='welcome') curtains(w/s,floor/s,drag,0);
  if (act!=='welcome') cast(data,cue,age,t,finale>=0 && !photo,photo);
  if (stage || cheer) {
    const entry = act === 'entrance' ? slow(progress(age/3)) : 1;
    const big = act === 'welcome' || cheer;
    if (big || act === 'entrance' || act === 'roast') {
      g.save(); g.translate(0, act==='welcome' ? -112 : big ? -53 : -158); g.scale(big ? 1 : .85,big ? 1 : .85);
      const { lines, px } = marquee(title);
      const height = lines.length * px + 30;
      P('#451a50', () => g.roundRect(-98, -height / 2, 196, height, 16));
      L(gold, 3, () => g.roundRect(-98, -height / 2, 196, height, 16));
      for (const side of [-1, 1]) for (let i = -5; i <= 5; i++) dot(i * 16, side * (height / 2 - 7), 2, cream);
      g.textAlign = 'center'; g.fillStyle = cream;
      lines.forEach((l, i) => g.fillText(l, 0, (i - lines.length / 2 + .82) * px));
      g.restore();
    }
    if (act === 'toast' || act === 'clink') glasses(act === 'clink', age, drag);
    if (photo) {
      // Their last transmission, complete with the bag and stickers they took along.
      g.save();g.translate(0,-99);g.scale(.55,.55);
      launch(data,{act:'portrait'},2,0,0);g.restore();
    } else if (act==='welcome') {
      g.fillStyle=cream;g.textAlign='center';font(16);g.fillText('✦   T O N I G H T   ✦',0,-187);
    } else if (act !== 'cheer') {
      passenger(data, (entry-1)*310, big ? -113 : -9 - 45*Math.sin(entry*Math.PI), big ? .8 : 1, t, (1-entry)*-.6);
    } else {
      // A last distant fly-by above the crowd, before the souvenir group shot.
      const fly = progress(age/6);
      g.save(); g.translate(-240+480*fly,-112-46*Math.sin(fly*Math.PI)); g.rotate((fly-.5)*.8);
      P(gold, () => { g.moveTo(-20,-5); g.lineTo(-48,0); g.lineTo(-20,5); });
      P(cream, () => g.ellipse(0,0,24,10,0,0,7));
      dot(2,0,7,ink); passenger(data,2,5,.13,t);
      P('#fb4960', () => { g.moveTo(14,-9); g.lineTo(33,0); g.lineTo(14,9); });
      g.restore();
    }
  } else if (act !== 'show') launch(data, cue, age, t, drag);
  if (act==='entrance' && age<1.2) curtains(w/s,floor/s,0,slow(age/1.2));
  g.restore();
  if (photo) {
    L('#ffe8aa', 2, () => g.roundRect(7,7,w-14,h-14,12));
    L('#ffe8aa88', 1, () => g.roundRect(11,11,w-22,h-22,9));
  }
}

export function partyCard(c, data) {
  const previous = g;
  try {
    paintOn(c.getContext('2d')); g.scale(2.7, 2.7);
    rooftop(400, 340, 500, data, { act: 'photo' }, 2, 0);
    g.textAlign = 'center'; g.fillStyle = gold; font(19);
    fit(data.stamp || 'ONE WAY · NO RETURNS',200,361,352,22,13);
    g.fillStyle = cream;
    const { lines, px } = lettering(data.finale, false);
    lines.forEach((l, i) => g.fillText(l, 200, 421 + (i - lines.length / 2 + .82) * px * 1.1));
    return c;
  } finally { paintOn(previous); }
}
