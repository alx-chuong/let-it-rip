import { g, P, L, thing, legs, font, slow } from './art.js';
const ink = '#261636', gold = '#ffce58', red = '#fb4960', white = '#fff4cc';
const disk = (x,y,r,c) => P(c, () => g.arc(x,y,r,0,7));
const box = (x,y,w,h,r,c) => P(c, () => g.roundRect(x,y,w,h,r));
const progress = n => Math.max(0, Math.min(1, n));

export function passenger(data, x, y, scale, t, turn = 0) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(scale, scale);
  thing(data, t, { happy: true, k: 1 });
  g.restore();
}

export function microphone(x,y,angle) {
  g.save(); g.translate(x,y); g.rotate(angle);
  box(-4,-25,8,34,4,ink); disk(0,-26,10,ink); disk(0,-28,8,'#dcd9ff');
  box(-8,-29,16,3,1,'#74699e'); g.restore();
}

export function witness(v, side, active, t, hop, dance, brace, lean) {
  g.save(); g.translate(0,-hop);
  g.rotate((dance ? .23 : .04) * Math.sin(t * 4 + side)+lean);
  legs();
  if (brace || dance) {
    for (const d of [-1,1]) {
      const x = d * (brace ? 31 : 48), y = brace ? -54 : -62+12*Math.sin(t*7+d);
      L(ink,5,()=>{ g.moveTo(d*18,-16); g.lineTo(x,y); });
      disk(x,y,7,white);
    }
  }
  thing(v,t,{happy: !brace,shut:brace || (!active && hop>10),k:2,gaze:[-side*2, dance?-3:-1]});
  const top = { mug: 63, laptop: 57, shoe: 37, phone: 83, plant: 86, sock: 84, bear: 81 }[v.look] || 75;
  g.translate(0,-top); g.rotate(-side * .18);
  P(side < 0 ? '#63f6da' : red, () => { g.moveTo(-16,0); g.lineTo(0,-34); g.lineTo(16,0); });
  for (let i=1;i<=3;i++) disk(0,-8*i,2,white);
  disk(0,-34,5,gold); box(-17,-2,34,4,2,white);
  g.restore();
}

export function glasses(clink, age, drag) {
  const touch = clink ? Math.min(1, age / .4) - .62 * slow(progress((age - .45) / .8)) : drag;
  for (const side of [-1,1]) {
    const x = side * (67 - 47 * touch), y = -137 - 16 * touch + (clink ? 0 : 70 * (1 - slow(progress(age / 1.4))));
    L(ink,6,()=>{ g.moveTo(side*122,-44); g.quadraticCurveTo(side*108,-56,x,y+11); });
    g.save(); g.translate(x,y);
    g.rotate(-side * (.15 + touch * .23));
    box(-2,0,4,26,2,white); box(-13,23,26,4,2,white);
    box(-14,-37,28,43,13,white); box(-11,-29,22,32,10,side < 0 ? '#ff9342' : '#ee5270');
    disk(0,11,8,white); disk(side*5,8,4,gold);
    for (let i=0;i<5;i++) disk(i*3-6,-4-(age*15+i*17)%23,1.6,white);
    g.restore();
  }
  if (clink && age > .4 && age < 1.4) {
    for (let i=0;i<9;i++) disk((i-4)*11*(age-.4), -194-25*Math.sin(i), 3, gold);
  }
}

export function sticker(x,y,k) {
  g.save(); g.translate(x,y);g.rotate((k%4-1.5)*.28);
  disk(0,0,9,white);disk(0,0,7.5,['#de3072','#3a61bd','#108374'][k%3]);
  if(k%3===0) P(gold,()=>{for(let i=0;i<10;i++){const a=i*Math.PI/5, r=i%2?3:7;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r);}});
  else if(k%3===1) L(white,2,()=>{g.moveTo(3,-5);g.lineTo(-3,0);g.lineTo(3,0);g.lineTo(-2,5);});
  else {disk(-3,-2,1,white);disk(3,-2,1,white);L(white,1.5,()=>g.arc(0,0,4,.3,2.84));}
  g.restore();
}

export const arrivalOffset = age => 330 * (1 - slow(progress(age / 1.25)));

export function launch(data, cue, age, t, drag) {
  const { act, index } = cue, flight = act === 'flight';
  const lift = flight ? progress(age / 2.2) ** 2 : 0;
  const stall = act==='stall' ? Math.sin(Math.min(1,age/.5)*Math.PI) : 0;
  const load = act === 'board' ? drag : act === 'loaded' ? drag + (1-drag) * slow(progress(age / 1.65)) : 1;
  const x = act === 'decorate' ? arrivalOffset(age) : 0;
  const y = -132 - lift * 420 - stall*13;
  if (flight || stall) {
    for (let i=0;i<24;i++) {
      const q = progress((age-i*.035)/2.1);
      g.globalAlpha = (1-q)*(stall?.3:.85);
      disk((i%2 ? -1 : 1)*q*(70+i*5), -12-q*(i*7%87), 9+q*28, i%3 ? white : '#fd9b66');
    }
    g.globalAlpha = 1;
  }
  g.save(); g.translate(x,y);
  if (act==='fuse') g.rotate(.025 * Math.sin(age * 38));
  if (act==='stall') g.rotate(-.09*stall);
  if (flight) {
    for (const r of [28,17,9]) P(r===28 ? red : r===17 ? gold : white, () => {
      g.moveTo(-r,55); g.lineTo(0,80+r*1.9+Math.sin(t*36)*8); g.lineTo(r,55);
    });
  }
  for (const side of [-1,1]) {
    g.save(); g.scale(side,1);
    P(red, () => { g.moveTo(28,10); g.quadraticCurveTo(66,27,64,86); g.lineTo(28,56); });
    g.restore();
  }
  box(-24,44,48,23,7,ink); box(-28,58,56,8,3,gold);
  P(white, () => { g.moveTo(-29,55); g.quadraticCurveTo(-66,-36,0,-89); g.quadraticCurveTo(66,-36,29,55); });
  P(red, () => { g.moveTo(-31,-50); g.quadraticCurveTo(-23,-70,0,-90); g.quadraticCurveTo(23,-70,31,-50); });
  box(-33,38,66,10,4,red); disk(0,-4,34,gold); disk(0,-4,29,ink);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    disk(31.5 * Math.cos(a), -4 + 31.5 * Math.sin(a), 1.35, '#9e4f39');
  }
  L('#ffffff99', 3, () => g.arc(0,-4,24,3.6,4.5));
  L('#ffab76', 4, () => { g.moveTo(-20,-58); g.lineTo(-10,-72); });
  for (const mark of data.stickers) sticker(mark.x,mark.y,mark.k);
  if (act!=='decorate') {
    g.save(); g.translate(45,40);g.rotate(.18);
    box(-7,-12,14,8,3,ink);box(-14,-8,28,22,4,ink);
    box(-12,-6,24,18,3,[gold,'#ff80ac','#65efec'][data.cargo]);
    if (data.cargo===0) {
      P(ink,()=>g.arc(0,2,7,Math.PI,0));
      L(ink,1.3,()=>{g.moveTo(-7,2);g.lineTo(0,9);g.lineTo(7,2);});
    } else if (data.cargo===1) {
      box(-8,0,16,9,2,white);box(-8,3,16,2,1,red);disk(0,-1,3,red);
    } else {
      L(ink,2,()=>{g.arc(-2,3,5,0,6);g.lineTo(8,3);});
      box(5,0,4,6,1,ink);
    }
    g.restore();
  }
  if (act === 'count') {
    g.fillStyle = ink; g.textAlign = 'center'; g.font="bold 24px sans-serif"; g.fillText(String(index),0,-53);
    for (let i=0;i<3;i++) disk((i-1)*14,43,3.4, i < index ? white : ink);
  }
  if (act === 'loaded' || act === 'count' || act==='fuse') {
    const end = 1 - (act==='fuse' ? progress(age/1.8) : act==='count' ? drag : 0);
    L(gold,4,()=>{ g.moveTo(0,64); g.lineTo(74*end,64+38*end); });
    if (index === 1 || act==='fuse') {
      for (let i=0;i<8;i++) {
        const a = i * Math.PI / 4, r = 13 + 17 * ((t*2 + i*.27) % 1);
        L(i%2 ? gold : white, 1.8, () => {
          g.moveTo(74*end+Math.cos(a)*r,64+38*end+Math.sin(a)*r);
          g.lineTo(74*end+Math.cos(a)*(r+5),64+38*end+Math.sin(a)*(r+5));
        });
      }
    }
    for (let i=0;i<10;i++) {
      const a = i * Math.PI / 5 + t*3;
      disk(74*end+Math.cos(a)*10,64+38*end+Math.sin(a)*10, 2.6, i%2 ? white : red);
    }
  }
  g.restore();
  if (act==='decorate' || act==='cargo') return;
  const hand = act==='board' && data.pointer;
  passenger(data, hand ? hand.x : 0, hand ? hand.y-3 : -3+load*(y+12), .7-.32*load, t, -.12*Math.sin(load*Math.PI));
}
