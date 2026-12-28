// A small pit band. Beat positions are swung eighths, with rests for the dialogue.
// The audio clock only receives events within the scene's short lookahead.
const hz = n => 440 * 2 ** ((n - 69) / 12);
const D = [38,54,57,62], G = [43,55,59,62], A = [45,55,61,64], B = [35,54,59,62];
const theme = [74,78,81,83,0,81,78,76];
const answer = [71,0,74,76,79,0,78,74];
const turn = [73,76,79,81,0,79,76,73];
const lines = [
  [74,0,78,81,0,78,0,74], [0,71,74,0,76,74,71,0],
  [71,74,78,0,81,0,78,74], [76,0,73,69,0,67,0,64],
  [78,81,86,0,0,81,78,0], [79,76,73,69,0,0,73,0],
];
export function score(act, index) {
  const events = [];
  const put = (at, voice, f, v, len, end) => events.push({at,voice,f,v,len,end});
  const tone = (at,n,v=.052,len=.48,voice='bell') => put(at,voice,hz(n),v,len);
  const tap = (at,v=.03) => put(at,'noise',3900,v,.09,2100);
  function bar(start,chord,notes,lead='bell',strength=1) {
    const [root,third,fifth,top] = chord;
    for(let i=0;i<4;i++) {
      const at = start + i*.5;
      tone(at,[root,root+12,root+7,root+10][i],.104*strength,.68,'bass');
      if (i%2) put(at,'noise',1800,.05*strength,.14,650);
      else put(at,'sine',134,.078*strength,.18,52);
      tap(at+.31,.019*strength);
      for (const n of [third,fifth,top]) tone(at+.31,n,.024*strength,.22,'pluck');
    }
    notes.forEach((n,i) => {
      if (n) tone(start+Math.floor(i/2)*.5+(i%2)*.31,n,lead==='reed'?.042:.066,i%2 ? .4 : .67,lead);
    });
  }
  function clap(at) {
    put(at,'noise',1300,.055,.11,850);
    put(at+.025,'noise',2000,.035,.14,700);
  }
  if (act==='entrance') {
    bar(0,D,theme); bar(2,G,answer,'reed');
    for(const at of [.28,.32,.44,.58,.61,.73,.9,.98,1.16,1.27,1.31,1.39,1.65,1.74,1.93]) clap(at);
  }
  if (act==='roast') {
    bar(0,[D,G,B,A,D,A][index],lines[index],index%2?'reed':'bell',.78);
    if(index%2) { put(1.86,'sine',330,.08,.15,128); tap(1.88,.09); tap(2.05,.06); }
    else tone(2, index===2?71:74,.046,.8);
    // A soft answer keeps the pulse for a reader who lingers on a joke.
    const [low, third, fifth, high]=[D,G,B,A,D,A][index];
    tone(2,low,.078,1.1,'bass');
    tone(2.31,third,.04,.65,'pluck');
    tone(2.5,fifth,.028,.88,'pluck');
    tone(2.81,high,.023,.82,'pluck');
    tone(3,low+7,.055,1.1,'bass');
    tone(3.31,third+12,.025,.91,'bell');
  }
  if (act==='toast') {
    [55,59,62,66,71,74,78,83].forEach((n,i)=>tone(i*.22,n,.047,1.1));
  }
  if (act==='clink') {
    for (const [at,n] of [[.37,79],[.44,83]]) {
      tone(at,n,.059,1.2,'sine'); tone(at,n+12,.021,.6,'sine'); tap(at);
    }
    bar(.9,D,[78,0,76,74,69,0,74,0],'reed',.7);
  }
  if (act==='decorate') {bar(0,B,lines[2]);bar(2,G,answer,'pluck');}
  if (act==='cargo') bar(0,G,[67,71,74,0,79,0,74,71],'reed',.75);
  if (act==='board') bar(0,A,turn);
  if (act==='loaded') {
    put(0,'noise',1700,.06,.22,320); put(.17,'sine',160,.1,.22,54);
    tap(.23,.078); tone(.48,69);tone(.72,73);tone(1.05,76);
  }
  if (act==='count') {
    tone(0,45,.105,.9,'bass'); tone(0,[0,81,76,73][index],.073,.7);
    const hits=2**(4-index);
    for(let i=0;i<hits;i++) tap(i*.88/hits,.04+.025*i/hits);
  }
  if (act==='fuse') {
    put(0,'noise',6100,.09,1.8,2800);
    for(let i=0;i<20;i++) tap(i*.085,.035+i*.002);
    put(1.58,'saw',130,.055,.3,43);
  }
  if (act==='stall') {
    put(0,'saw',170,.062,.56,36); put(.28,'noise',680,.087,.2,140);
    tone(.66,55,.042,.38,'reed');tone(.99,49,.053,.56,'reed');
    tap(2.27,.13); put(2.27,'sine',194,.14,.19,47);
  }
  if (act==='flight') {
    put(0,'noise',280,.32,2.25,1300);
    put(0,'saw',48,.10,2.25,136);put(0,'sine',61,.16,1.5,39);
    [50,54,57,62,66,69,74,78,81,86].forEach((n,i)=>tone(.16+i*.19,n,.071,.67));
    put(1.34,'sine',320,.035,1.04,1510);
  }
  if (act==='show') {
    bar(0,D,theme,'reed');bar(2,G,[79,83,86,0,88,86,83,79]);bar(4,A,turn,'reed');
    for(const at of [0,.45,.85,2,2.45,2.85,4,4.45,4.85]) pop(at);
  }
  function pop(at) {
    put(at,'sine',135,.095,.43,42); put(at,'noise',850,.094,.51,360);
    for (const delay of [.065,.096,.15,.24,.258,.39,.56])
      put(at+delay,'noise',2450+delay*5200,.046-delay*.06,.08,1250);
    tone(at+.15,at%2===0?86:81,.019,1.04);
  }
  if (act==='pop') pop(0);
  if (act==='sticker') put(0,'sine',400,.081,.14,900);
  if (act==='cheer') {
    bar(0,D,[86,0,81,78,74,78,81,0]);bar(2,G,answer,'reed');bar(4,A,[73,76,79,81,85,81,79,76]);
    [38,50,57,66,74,81,86].forEach((n,i)=>tone(6+i*.044,n,.062,2.3));
    for (const at of [0,.05,.11,.3,.41,.5,.62,.73,.77,.91,1.1,1.35,1.42]) clap(6+at);
  }
  if (act==='photo') {
    tap(0,.14);put(.085,'noise',740,.15,.12,300);tone(.21,86,.045,.73);
  }
  return events.sort((a,b)=>a.at-b.at);
}

let noise;
export function instrument(ctx,out,{voice,f,v,len,end},delay) {
  const at=ctx.currentTime+delay;
  const amp=ctx.createGain();
  amp.gain.setValueAtTime(0,at);
  amp.gain.linearRampToValueAtTime(v,at+(voice==='reed'?.029:.006));
  amp.gain.exponentialRampToValueAtTime(.0001,at+len);
  amp.connect(out);
  const filter=ctx.createBiquadFilter();
  filter.type=voice==='noise'?'bandpass':'lowpass';
  filter.frequency.setValueAtTime(voice==='noise'?f:voice==='bass'?410:voice==='reed'?1900:1200,at);
  filter.Q.value=.58;
  filter.connect(amp);
  let source;
  if (voice==='noise') {
    if(!noise) {
      noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2.5),ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    }
    source=ctx.createBufferSource(); source.buffer=noise;
    filter.frequency.exponentialRampToValueAtTime(end,at+len);
  } else {
    source=ctx.createOscillator();
    source.type=voice==='bass' || voice==='pluck'?'triangle':voice==='sine'?'sine':'sawtooth';
    source.frequency.setValueAtTime(f,at);
    if(end) source.frequency.exponentialRampToValueAtTime(end,at+len);
  }
  source.connect(filter);source.start(at);source.stop(at+len);
}

