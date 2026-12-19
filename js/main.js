import * as optics from './lab-optics.js';
import * as circuits from './lab-circuits.js';
import * as kinetics from './lab-kinetics.js';

import * as flight from './lab-flight.js';
import * as challenges from './challenges.js';

import * as instruments from './instruments.js';
import * as investigations from './investigations.js';
import * as space from './space.js';
import * as handles from './handles.js';
import * as playgrounds from './playgrounds.js';
const labs = [optics,circuits,kinetics,flight,...instruments.labs,...playgrounds.createStations(instruments.station)];
labs[10].draw=(...args)=>space.paint(...args.slice(0,6),labs[10].measure);
challenges.list.push(...investigations.build(labs),...playgrounds.missions());
const rank=i=>challenges.list[i].difficulty??Math.floor(i/4);
const sequence=challenges.list.map((_,i)=>i).sort((a,b)=>rank(a)-rank(b));
const totalMysteries=labs.length*3;
const $ = selector => document.querySelector(selector);
const paths = {
  pause:'M8 5v14M16 5v14',
  pin:'M9 3h6l-1 7 4 4H6l4-4-1-7M12 14v7',
  random:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 5q6 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6l-6 6',
  share:'M9 11l7-4m-7 6 7 4 M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  scan:'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4 M3 12h18m-12-3h6m-6 6h6',
  play:'M6 4l13 8-13 8z',
  diamond:'M12 2l9 10-9 10-9-10z M12 8v5m0 3h.1',
  check:'M4 12l5 5L20 6',
  sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z',
  reset:'M4 5v6h6 M4 11a8 8 0 1 1 1 6',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  close:'M5 5l14 14M5 19L19 5',
  move:'M12 2v20m-3-3 3 3 3-3M9 5l3-3 3 3M2 12h20m-3-3 3 3-3 3M5 9l-3 3 3 3',
  angle:'M20 19H3L16 4 M12 19q0-5-3-7',
  bend:'M2 12h20M5 3l7 9 3 9 M12 2v5m0 10v5',
  target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 12h.1',
  bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
  wave:'M2 12q5-15 10 0t10 0',
  cloud:'M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9z M9 13l2 2 4-4',
  download:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

const drawings = {
  logo:'<path d="M11 4h10m-9 0v10L4 26q-1 3 3 3h18q4 0 3-3l-8-12V4" stroke="#eaf4f8" stroke-width="2.6"/><path d="M11 19h10l5 8H6z" fill="#55ddc4"/><path d="M12 9h3m-3 4h3" stroke="#eaf4f8"/><circle cx="18" cy="22" r="1.5" fill="#163738"/>',
  Optics:'<path d="M16 3 2 27h28Z" stroke="#63e2d0"/><path d="m1 16 10-2 11 2 9 5" stroke="#eef7fa"/><path d="m22 16 9 9" stroke="#63e2d0"/>',
  Circuits:'<path d="M1 16h6l3-7 4 14 4-14 4 14 3-7h6" stroke="#f7c56c"/>',
  Kinetics:'<g stroke="#c4affc"><circle cx="16" cy="8" r="5"/><circle cx="7" cy="24" r="5"/><circle cx="25" cy="24" r="5"/><path d="m13 12-4 7m10-7 4 7"/></g>',
  Flight:'<path d="M2 26h28M3 22Q15 -9 28 22" stroke="#83cbff" stroke-dasharray="3 4"/><circle cx="19" cy="9" r="4" fill="#83cbff"/>',
  trophy:'<g stroke="#edc26f"><path d="M8 4h16v7a8 8 0 0 1-16 0V4Zm0 3H3q0 9 7 9m14-9h5q0 9-7 9m-6 3v8m-6 1h12"/></g>'
};
function illustration(name,size){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+drawings[name]+'</svg>';
  const img=new Image(size,size);
  img.alt='';
  img.src='data:image/svg+xml,'+encodeURIComponent(svg);
  return img;
}
$('#logo').append(illustration('logo',35));
$('link[rel=icon]').href=$('#logo img').src;
$('#trophy').append(illustration('trophy',20));

const badgeInfo=[
  ['Chain Reaction','Light the optical sensor.'],
  ['Safety Inspector','Trip the thermal fuse.'],
  ['Molecule Maker','Make a product molecule.'],
  ['First Hypothesis','Test a prediction.'],
  ['Lab Explorer','Solve a mystery at each station.'],
  ['Master Scientist','Investigate all 48 mysteries.']
];
let progress={badges:[],solved:[],completed:[],sound:true,lens:false};
try {
  const saved=JSON.parse(localStorage.getItem('pocketlab-v1'));
  function ids(values,min,max){
    if(!Array.isArray(values))return [];
    return [...new Set(values.filter(id=>Number.isInteger(id)&&id>=min&&id<=max))];
  }
  progress.badges=ids(saved?.badges,0,badgeInfo.length-1);
  progress.solved=ids(saved?.solved,1,totalMysteries);
  progress.completed=ids(saved?.completed,0,challenges.list.length-1);
  for(const key of ['sound','lens','read']){
    if(typeof saved?.[key]==='boolean')progress[key]=saved[key];
  }
} catch {}
function save(){try{localStorage.setItem('pocketlab-v1',JSON.stringify(progress))}catch{}}
let timer;
function notify(message){
  $('#toast').textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').textContent='',3100);
}
function award(...ids){
  const fresh=ids.filter(id=>!progress.badges.includes(id));
  if(!fresh.length)return;
  progress.badges.push(...fresh);
  save();
  $('#count').textContent=progress.badges.length+'/6';
  notify('Badge earned! '+fresh.map(i=>badgeInfo[i][0]).join(' · '));
}
$('#count').textContent=progress.badges.length+'/6';
let audio;
function tone(notes,duration=.12,type='sine'){
  if(!progress.sound||!audio)return;
  notes.forEach((hz,i)=>{
    const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+.045*i;
    osc.type=type;osc.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.055,t+.01);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);osc.stop(t+duration);
  });
}
function unlockAudio(){
  if(!window.AudioContext)return;
  try{audio??=new AudioContext()}catch{return}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlockAudio,{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button'))tone([610],.07)});
function preferences(){
  $('#sound').innerHTML=icon(progress.sound?'sound':'mute');
  $('#sound').setAttribute('aria-label',progress.sound?'Mute sound':'Enable sound');
  $('#lens').setAttribute('aria-checked',String(progress.lens));
  $('#lens').title='X-Ray Math: '+(progress.lens?'ON':'OFF');
  $('#note').classList.toggle('unread',!progress.read);
  save();
}
preferences();
$('#sound').onclick=()=>{progress.sound=!progress.sound;if(!progress.sound)previousSound?.disconnect();preferences()};
$('#lens').onclick=()=>{progress.lens=!progress.lens;preferences()};
function modal(title,html){
  $('#modalTitle').textContent=title;
  $('#content').innerHTML=html;
  $('dialog').showModal();
}
$('#close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog'))e.target.close()};
$('#note').onclick=()=>{
  progress.read=true;preferences();
  modal("Brother’s Lab Note",`<p>Hey, Chief Explorer!</p><p>I made you a lab you can’t break. Go ahead and blow the virtual fuse. I put the reset button right there for a reason.</p><p>Here’s my challenge. Can you hit the gold sensor with the laser without moving the prism? Once you’ve got it, switch the prism to diamond and see where the light goes.</p><p>Try your own wild guesses, too. After the first visit, you can take the whole lab offline.</p><strong>Love,<br>Your brother</strong>`);
};
$('#model').onclick=()=>modal(lab.name+' · How the model works',lab.explanation);
$('#badges').onclick=()=>modal('Discovery Badges',badgeInfo.map(([title,hint],i)=>
  '<div class="row">'+(progress.badges.includes(i)?illustration('trophy',26).outerHTML:icon('diamond'))+'<div>'+title+'<small>'+hint+'</small></div>'+(progress.badges.includes(i)?'Earned':'Locked')+'</div>').join('')+'<strong>'+progress.solved.length+' of 48 mysteries explored</strong>');

const scene=$('#scene'),ctx=scene.getContext('2d');
let station,lab,state,sim,mode,prediction,locked,challenge,drag,scale,offsetX,offsetY;
const sessions=[];
const sandboxes=[];
const portable=document.documentElement.hasAttribute('data-portable');
const api={award,tone,notify,playPair, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
function defaults(module){
  return Object.fromEntries(Object.entries(module.fields).map(([key,f])=>[key,f[2]]));
}
const questions=[
  'Can you trap light inside a diamond?',
  'Can one LED go dark while the other stays on?',
  'Can you speed up a reaction without heating it?',
  'Can two different arcs land on the same spot?',
  'Would a clock run slow on the Moon?',
  'Can a smaller force lift a bigger load?',
  'Why can a heavy ship float when a coin sinks?',
  'Can you make two steady notes pulse?',
  'What happens when you squeeze a gas?',
  'Does mixing hot and cold always give the average?',
  'Do higher satellites fly faster?',
  'Can you double a shadow by moving a puppet?',
  'Where does the energy go at the top of a hill?',
  'Does a bigger pull make a spring bounce faster?',
  'Can you make yellow with red and green light?',
  'Can two waves make perfectly still water?'
];
const themes=['Light & sound','Circuits & matter','Movement','Earth & space'];
const groups=[[0,7,11,14,15],[1,2,6,8,9],[3,4,5,12,13],[6,10,3,4]];
const order=[12,15,14,13,0,10,1,3,6,2,7,11,8,4,5,9];
let home=false,filter=-1,previousSound;
const pass=$('#pass'),demo=pass.getContext('2d');
let lastPreview=-1,passTime=0;
function demoFrame(now){
  if(!home||document.hidden||$('#feature').getBoundingClientRect().bottom<0)return;
  if(lastPreview!==-1&&(api.reduced||$('#flyPause').getAttribute('aria-pressed')==='true'||now-lastPreview<45))return;
  if(lastPreview>=0)passTime+=Math.min(.08,(now-lastPreview)/1000);
  lastPreview=now;
  demo.setTransform(1.5,0,0,1.5,0,0);
  space.flyby(demo,+$('#passHeight').value,passTime);
}
$('#flyPause').onclick=()=>{
  const stopped=$('#flyPause').getAttribute('aria-pressed')!=='true';
  $('#flyPause').setAttribute('aria-pressed',stopped);
  $('#flyPause').setAttribute('aria-label',stopped?'Play satellite preview':'Pause satellite preview');
  $('#flyPause').innerHTML=icon(stopped?'play':'pause');
};
$('#flyPause').hidden=api.reduced;
function syncPass(){
  const radius=+$('#passHeight').value;
  const [hours,speed,alt]=labs[10].measure({radius,mass:10});
  $('#passSpeed').textContent=speed.toFixed(2)+' km/s';
  $('#passTime').textContent=hours.toFixed(2)+' h';
  $('#passAlt').textContent=Math.round(alt).toLocaleString('en-US')+' km';
  $('#passHeight').style.setProperty('--p',(radius-11)*100/109+'%');
  $('#passHeight').setAttribute('aria-valuetext',$('#passAlt').textContent);
  lastPreview=-1;
}
syncPass();
$('#passHeight').oninput=syncPass;
$('#openOrbit').onclick=()=>{
  const setup={...defaults(labs[10]),radius:+$('#passHeight').value};
  if(location.protocol!=='about:')history.pushState(null,'','#lab=11');
  switchLab(10,setup);window.scrollTo(0,0);
};

function playPair(a,b){
  if(!progress.sound){notify('Enable sound in the top bar to listen.');return}
  unlockAudio();
  if(!audio){notify('Audio is unavailable in this browser.');return}
  previousSound?.disconnect();
  const gain=audio.createGain(), t=audio.currentTime;
  previousSound=gain;
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.04,t+.04);
  gain.gain.setValueAtTime(.04,t+1.92);gain.gain.linearRampToValueAtTime(0,t+2);
  gain.connect(audio.destination);
  for(const hz of [a,b]){
    const osc=audio.createOscillator();osc.frequency.value=hz;
    osc.connect(gain);osc.start(t);osc.stop(t+2);
  }
}
function thumbnail(module){
  const pic=document.createElement('canvas');
  pic.width=800;pic.height=350;pic.setAttribute('aria-hidden','true');
  const c=pic.getContext('2d'),s=defaults(module),m=module.create(s);
  const quiet={award(){},tone(){},reduced:true};
  if(module===flight){s.pitch=46;module.launch(s,m,quiet)}
  if(module===optics)s.material=3;
  if(module.name==='Springs')m.time=3.8;
  module.update(s,m,.16,quiet);
  if(module.name==='Springs')m.time=4;
  if(module.name==='Energy')module.update(s,m,.65,quiet);
  c.translate(0,-19);
  // The compact plates show the instruments. Full readouts live on the bench.
  c.fillText=()=>{};
  module.draw(c,s,m,false,1,false,false);
  return pic;
}
function completedAt(i){
  return progress.completed.filter(id=>challenges.list[id].lab===i).length;
}
function library(){
  if(document.body.classList.contains('focus'))expand();
  previousSound?.disconnect();
  if($('dialog').open)$('dialog').close();
  home=true;
  document.documentElement.style.setProperty('--accent','#63e2d0');
  document.body.dataset.lab='library';
  $('#workbench').hidden=true;
  $('#library').hidden=false;
  $('#browse').setAttribute('aria-pressed','true');
  $('#plates').replaceChildren();
  for(const i of order){
    const item=labs[i],b=document.createElement('button');
    b.className='plate';b.style.setProperty('--tone',item.color);
    b.dataset.id=i;b.hidden=filter>=0&&!groups[filter].includes(i);
    b.onclick=()=>{location.hash='lab='+(i+1)};
    const done=completedAt(i);
    b.innerHTML='<span class="plateName">'+item.name+(done?'<small>'+done+'/6 solved</small>':icon('play'))+'</span><span class="caption">'+questions[i]+'</span>';
    b.prepend(thumbnail(item));$('#plates').append(b);
  }
  window.scrollTo(0,0);
}
function goHome(){
  if(location.hash==='#library')library();
  else location.hash='library';
}
$('#brand').onclick=$('#browse').onclick=goHome;
for(const [i,name] of ['All stations',...themes].entries()){
  const b=document.createElement('button');b.textContent=name;
  b.setAttribute('aria-pressed',i===0);
  b.onclick=()=>{
    filter=i-1;
    for(const el of $('#filters').children)el.setAttribute('aria-pressed',el===b);
    for(const tile of $('#plates').children)tile.hidden=filter>=0&&!groups[filter].includes(+tile.dataset.id);
  };
  $('#filters').append(b);
}
function showLab(i){
  switchLab(i);
  if(locked)chooseMode(0);
  window.scrollTo(0,0);
}
function showRelated(){
  const root=$('#related');root.replaceChildren();
  const title=document.createElement('h2');
  title.textContent=lab.name+' challenges';root.append(title);
  for(const i of sequence.filter(i=>challenges.list[i].lab===station)){
    const b=document.createElement('button');
    b.innerHTML='<span>'+level(i)+'</span>'+challenges.list[i].title+(progress.completed.includes(i)?icon('check'):icon('play'));
    b.onclick=()=>openChallenge(i);
    b.setAttribute('aria-current',challenge?.id===i?'step':'false');
    root.append(b);
  }
}
$('#random').onclick=()=>{
  const candidates=sequence.filter(i=>filter<0||groups[filter].includes(challenges.list[i].lab));
  const unseen=candidates.filter(i=>!progress.completed.includes(i));
  // Build confidence with an easier task before offering the tougher ones.
  const fresh=unseen.filter(i=>rank(i)<=rank(unseen[0])+1);
  const choices=fresh.length?fresh:candidates.filter(i=>challenges.list[i].make);
  const id=choices[Math.floor(Math.random()*choices.length)],rule=challenges.list[id];
  openChallenge(id,rule.make?Math.floor(Math.random()*rule.count):undefined);
};

$('#allLabs').onclick=goHome;
function switchLab(index,setup,task,variant){
  previousSound?.disconnect();
  home=false;$('#library').hidden=true;$('#workbench').hidden=false;
  $('#browse').setAttribute('aria-pressed','false');
  if(lab)$('#toast').textContent='';
  if(lab){
    sessions[station]={mode,state,sim,prediction,locked,challenge};
    if(!mode)sandboxes[station]={state,sim};
  }
  station=index;lab=labs[index];
  document.documentElement.style.setProperty('--accent',lab.color);
  document.body.dataset.lab=lab.name.toLowerCase();
  $('#deck-title').textContent=lab.deck;
  $('#labTitle').textContent=lab.title;
  if(task!==undefined){
    start(-1,null,task,variant);
  }else if(!setup&&sessions[index]?.mode>=0){
    ({mode,state,sim,prediction,locked,challenge}=sessions[index]);
    renderStation();
  }else start(0,setup);
}
function chooseMode(n){
  if(n===mode)return;
  $('#toast').textContent='';
  if(!mode)sandboxes[station]={state,sim};
  if(!n&&sandboxes[station]){
    ({state,sim}=sandboxes[station]);
    mode=0;locked=false;prediction=null;challenge=null;
    renderStation();
  }else start(n);
}
function start(n,setup,task,variant){
  mode=n;prediction=null;locked=n>0;
  const base=challenges.list[task];
  const rule=base?.make&&variant>=0&&variant<base.count?base.make(variant):base;
  challenge=n===-1?{id:task,rule,log:[],hints:0}:null;
  state={...defaults(lab),...(setup||challenge?.rule.setup||lab.mysteries[n-1]?.setup)};
  sim=lab.create(state);
  if(challenge?.rule.ghost)sim.reference=flight.arc({...state,pitch:challenge.rule.ghost});
  renderStation();
}
function challengeHash(){
  return '#challenge='+(challenge.id+1)+(challenge.rule.make?'-'+challenge.rule.variant:'');
}
function renderStation(){
  showRelated();
  previousStill=null;drag=null;sim.held=false;
  if(sim.paused===undefined&&api.reduced&&hasPlayback()&&lab!==flight)sim.paused=true;
  if(location.protocol!=='about:'&&(challenge||location.hash.startsWith('#challenge='))){
    const hash=challenge?challengeHash():'#lab='+(station+1);
    if(location.hash!==hash){
      if(challenge&&!location.hash.startsWith('#challenge='))history.pushState(null,'',hash);
      else history.replaceState(null,'',hash);
    }
  }
  $('.live span').textContent=locked?'Predict':'Live';
  $('.live').classList.toggle('idle',locked);
  $('#view').scrollLeft=0;
  $('#modes').innerHTML=['Free Play',...lab.mysteries.map(m=>m.name)].map((label,i)=>
    '<button aria-label="'+(i?'Predict · '+label:label)+'" aria-pressed="'+(i===mode)+'" title="'+(i?'Predict · '+label:'Free Play')+'">'+
    (!i?icon('play'):progress.solved.includes(station*3+i)?icon('check'):'<span class="number">0'+i+'</span>')+label+'</button>').join('');
  [...$('#modes').children].forEach((btn,i)=>btn.onclick=()=>{
    chooseMode(i);
    $('#modes').children[i].focus({preventScroll:true});
  });
  if(challenge){
    $('#modes').innerHTML='<button id="backList">‹ Challenges</button><span></span><button id="leave">Free Play</button>';
    $('#backList').onclick=showChallenges;
    $('#leave').onclick=()=>chooseMode(0);
  }

  updatePause();

  $('#metrics').innerHTML=lab.metrics.map(([label,glyph,color])=>
    '<div class="metric" style="color:'+color+'"><span>'+icon(glyph)+'</span><div><small>'+label+'</small><strong></strong><span class="saved" hidden></span></div></div>').join('');
  metrics=[...document.querySelectorAll('.metric strong')];showPin();
  document.body.classList.toggle('testing',!!challenge);
  $('#trial').hidden=!challenge;
  $('#deck-title').textContent=challenge?'Your experiment':lab.deck;
  hypothesis();
  controls();
  if(challenge)renderTrial();
}
function hypothesis(){
  const area=$('#hypothesis'),m=lab.mysteries[mode-1];
  area.hidden=!mode;
  if(!mode)return;
  if(challenge){
    const {id,rule}=challenge;
    area.innerHTML='<div class="eyebrow">'+level(id)+' · '+(sequence.indexOf(id)+1)+' / '+challenges.list.length+'</div><h2>'+rule.title+'</h2>'+rule.goal;
    return;
  }
  if(!locked){
    const [result,reason]=sim.observation;
    area.innerHTML='<b>'+(prediction===result?'Prediction confirmed.':'You picked “'+m.answers[prediction]+'”. The test showed “'+m.answers[result]+'”.')+'</b> '+reason;
    const related=sequence.find(id=>challenges.list[id].lab===station&&!progress.completed.includes(id))??-1;
    const follow=document.createElement('button');
    follow.className='follow';
    follow.textContent=related===-1?'Explore challenges':'Try it yourself · '+challenges.list[related].title+'';
    follow.onclick=()=>related===-1?showChallenges():openChallenge(related);
    area.append(follow);
    return;
  }
  area.innerHTML='<b>Predict</b> · '+m.question+'<div class="choice">'+m.answers.map((a,i)=>'<button aria-pressed="'+(prediction===i)+'">'+a+'</button>').join('')+'<button class="primary" '+(prediction===null?'disabled':'')+'>Run test</button></div>';
  const buttons=area.querySelectorAll('button');
  buttons.forEach((button,i)=>button.onclick=()=>{
    if(i<m.answers.length){
      prediction=i;hypothesis();area.querySelector('button:last-child').focus();return;
    }
    locked=false;
    m.run?.(state,sim,api);
    lab.update(state,sim,0,api);
    sim.observation=m.observe(state,sim);
    const id=station*3+mode;
    if(!progress.solved.includes(id))progress.solved.push(id);
    const ids=[3];
    if(labs.every((_,j)=>progress.solved.some(k=>Math.floor((k-1)/3)===j)))ids.push(4);
    if(progress.solved.length===totalMysteries)ids.push(5);
    award(...ids);save();
    renderStation();scene.focus({preventScroll:true});
  });
  if(prediction!==null){
    area.querySelector('b').textContent='Hypothesis locked';
    buttons.forEach((button,i)=>{if(i<m.answers.length)button.disabled=true});
  }
}
function level(i){return challenges.levels[rank(i)]}
function score(){
  $('#score').textContent=progress.completed.length+'/'+challenges.list.length;
}
score();
$('#challenges').onclick=showChallenges;
function showChallenges(){
  const done=progress.completed;
  modal('Challenges · '+$('#score').textContent,'<div id="track"></div>');
  const track=$('#track');
  const filters=document.createElement('select');filters.id='chooseStation';filters.setAttribute('aria-label','Challenge station');
  filters.add(new Option('All stations',-1));
  labs.forEach((l,i)=>filters.add(new Option(l.name,i)));
  track.before(filters);
  filters.onchange=()=>populate(+filters.value);
  function populate(selected){
    track.replaceChildren();
    let last=-1;
    for(const i of sequence){
      const item=challenges.list[i];
      if(selected!==-1&&item.lab!==selected)continue;
      if(last!==rank(i)){
        last=rank(i);
        const title=document.createElement('h3');
        title.textContent=level(i);
        track.append(title);
      }
      const b=document.createElement('button');
      const lab=labs[item.lab];
      b.innerHTML='<span>'+(done.includes(i)?icon('check'):String(sequence.indexOf(i)+1).padStart(2,'0'))+'</span>'+
        '<i style="background:'+lab.color+'"></i>'+item.title+'<small>'+lab.name+'</small>';
      if(done.includes(i))b.setAttribute('aria-label',item.title+', '+lab.name+', completed');
      if(!home&&challenge?.id===i)b.setAttribute('aria-current','step');
      b.onclick=()=>{
        if(!home&&challenge?.id===i)$('dialog').close();
        else openChallenge(i);
      };
      track.append(b);
    }
    $('dialog').scrollTop=0;
  }
  populate(-1);
}
function openChallenge(i,variant){
  $('dialog').close();
  if(document.body.classList.contains('focus'))expand();
  switchLab(challenges.list[i].lab,null,i,variant);
  $('#backList').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function renderTrial(){
  const {rule,log,running}=challenge;
  const last=log.at(-1);
  const label=lab===flight?'Launch & check':lab===kinetics?'Run 2 s trial':'Check result';
  const panel=$('#trial');
  panel.innerHTML='<div class="trialButtons"><button id="test" class="primary">'+(running?'Testing…':label)+'</button>'+
    '<button id="hint" class="soft"></button></div>'+
    '<div id="clue"></div><div id="outcome" role="status"></div><div id="log"></div>';
  if(rule.make){
    const another=document.createElement('button');another.textContent='New target';
    another.className='follow';another.id='another';another.disabled=!!running;
    another.onclick=()=>openChallenge(challenge.id,(rule.variant+1+Math.floor(Math.random()*(rule.count-1)))%rule.count);
    panel.append(another);
  }
  $('#test').disabled=!!running;
  $('#test').onclick=runTrial;
  function showHint(){
    const {hints}=challenge;
    $('#hint').textContent=hints===0?'Hint':hints===1?'Hint 2':'Hide hint';
    $('#clue').textContent=rule.hints[hints-1]||'';
  }
  $('#hint').onclick=()=>{challenge.hints=(challenge.hints+1)%3;showHint()};
  showHint();
  if(!last)return;
  const box=$('#outcome');
  if(!running){
    box.innerHTML='<b>'+(last.ok?'Solved':'Trial '+log.length)+'</b> '+(last.ok?rule.why:last.feedback);
    if(last.ok){
      const rest=sequence.slice(sequence.indexOf(challenge.id)+1);
      const next=[...rest,...sequence].find(i=>!progress.completed.includes(i))??-1;
      const go=document.createElement('button');
      go.className='follow';go.id='next';
      go.textContent=next<0?(progress.completed.length===challenges.list.length?'All 96 solved · Review':'All challenges')+'':'Next · '+challenges.list[next].title+'';
      go.onclick=()=>next<0?showChallenges():openChallenge(next);
      box.append(go);
    }
  }
  const notes=$('#log');
  notes.innerHTML='<h3>Trial notes</h3>';
  for(const [i,entry] of log.slice(-3).reverse().entries()){
    const row=document.createElement('div');
    row.textContent=(log.length-i)+'   '+entry.note;
    notes.append(row);
  }
}
function runTrial(){
  if(!challenge||challenge.running)return;
  challenge.running=true;
  if(lab===flight||lab===kinetics)sim.paused=false;
  updatePause();
  if(lab===kinetics){
    const savedPin=sim.pinned;sim=lab.create(state);sim.pinned=savedPin;
    challenge.left=240;challenge.ticks=0;
    updatePause();
  }else if(lab===flight)flight.launch(state,sim,api);
  else{
    lab.update(state,sim,0,api);
    finishTrial();
    return;
  }
  $('#controls').inert=true;
  renderTrial();
  $('#view').scrollIntoView({block:'nearest'});
}
function finishTrial(){
  const {id,rule,log}=challenge;
  const [ok,note,feedback]=rule.check(state,sim,log,lab);
  const input=lab.inputs?.filter(f=>rule.keys.includes(f.key)).map(f=>f.options?.[state[f.key]]??f.format?.(state[f.key])??(state[f.key]+f.unit)).join(' · ');
  log.push({s:{...state},hit:sim.path?.hit,ok,note:input?input+' / '+note:note,feedback});
  challenge.running=false;
  if(ok){
    if(!progress.completed.includes(id))progress.completed.push(id);
    save();score();showRelated();tone([392,523,659],.21);
  }
  $('#controls').inert=false;
  updatePause();renderTrial();
  $('#outcome').tabIndex=-1;
  $('#outcome').focus({preventScroll:true});
  if(!document.body.classList.contains('focus'))$('#trial').scrollIntoView({block:'nearest'});
}

const animated=[2,3,4,7,8,10,12,13,15];
function hasPlayback(){
  return !locked&&animated.includes(station)&&!(challenge&&(lab===kinetics||lab===flight));
}
function updatePause(){
  const live=$('.live span'),panel=$('#playback'),paused=sim.paused;
  panel.hidden=!hasPlayback();
  $('#pin').hidden=locked;
  $('#pause').textContent=paused?'Play':'Pause';
  $('#step').disabled=!paused;
  $('#slow').setAttribute('aria-pressed',!!sim.slow);
  live.textContent=locked?'Predict':challenge?.running?'Testing':
    challenge&&lab===kinetics?challenge.log.length?'Measured':'Ready':
    paused?'Paused':sim.slow?'Slow motion':'Live';
  $('.live').classList.toggle('idle',locked||!!paused);
}
$('#pause').onclick=()=>{sim.paused=!sim.paused;updatePause()};
$('#step').onclick=()=>{sim.step=(sim.step||0)+.05};
$('#slow').onclick=()=>{sim.slow=!sim.slow;updatePause()};
function showPin(){
  const dragHint=handles.guidance(station,challenge?.rule.keys);
  const comparing=sim.pinned&&lab.comparison&&(!challenge||dragHint)&&!(lab===flight&&sim.reference);
  const tip=comparing?lab.comparison:dragHint||(challenge?'Adjust the controls, then test your result.':lab.hint);
  $('#help').innerHTML=locked?'Choose a prediction, then run the test.':icon(comparing?'pin':dragHint?'move':lab.hintIcon)+tip;
  scene.classList.toggle('draggable',!!dragHint&&!locked);
  scene.title=locked?'Choose a prediction':tip;
  scene.setAttribute('aria-label',lab.title+'. '+scene.title+' '+lab.keys);
  previousStill=null;
  $('#pin').setAttribute('aria-pressed',!!sim.pinned);
  $('#pinText').textContent=sim.pinned?'Clear pin':'Pin readings';
  for(const [i,node] of metrics.entries()){
    const saved=node.parentElement.querySelector('.saved');
    saved.hidden=!sim.pinned;
    saved.textContent=sim.pinned?'Pin · '+sim.pinned[i]:'';
  }
}
$('#pin').onclick=()=>{
  if(sim.pinned){sim.pinned=null;sim.referenceRun=null}
  else{
    const values=metrics.map(el=>el.textContent);
    if(values.every(x=>x==='—'||!x)){notify('Run the experiment to get a reading first.');return}
    sim.pinned=values;
    sim.referenceRun={state:{...state},angle:sim.angle??.38,side:sim.side||1,
      period:sim.reading?.[0],shot:sim.shot};
  }
  showPin();
};
$('#reset').onclick=()=>start(mode,null,challenge?.id,challenge?.rule.variant);
function expand(){
  const on=document.body.classList.toggle('focus');
  sizeView();
  $('#expand').innerHTML=icon(on?'close':'expand');
  $('#expand').title=on?'Exit expanded view':'Expand experiment';
  $('#expand').setAttribute('aria-label',$('#expand').title);
}
$('#expand').onclick=expand;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('focus')&&!$('dialog').open)expand();
});

// The stations supply control descriptors. Only trusted labels enter the templates.
let metrics=[],refresh=[];
function setField(key,value){
  if(locked||challenge?.running)return;
  const [min,max]=lab.fields[key];
  state[key]=Math.min(max,Math.max(min,value));
  lab.changed?.(state,sim,key,api);
  if(key==='mode'){
    controls();
    $('#field-mode').focus({preventScroll:true});
    return;
  }
  refresh.forEach(f=>f());
}
function controls(){
  const root=$('#controls');
  root.replaceChildren();refresh=[];
  root.inert=locked||!!challenge?.running;
  root.style.opacity=locked ? .55 : 1;
  for(let group of lab.controls(state,sim)){
    if(challenge){
      group=group.filter(item=>challenge.rule.keys.includes(item.key)||(item.type==='action'&&(lab.listen||lab===circuits&&challenge.rule.keys.includes('r2'))));
      if(!group.length)continue;
    }
    const box=document.createElement('div');box.className='group';root.append(box);
    for(const item of group){
      const {key,label,type,options,unit='',format=v=>v+unit}=item;
      const row=document.createElement('div');row.className='row';
      const id='field-'+key;
      box.append(row);
      if(type==='action'){
        const b=document.createElement('button');b.className='soft';row.append(b);
        b.onclick=()=>{if(lab===flight){sim.paused=false;updatePause()}item.action(api);refresh.forEach(f=>f())};
        refresh.push(()=>b.textContent=item.text());continue;
      }
      const caption=document.createElement(type==='choice'?'span':'label');
      caption.textContent=label;
      if(type!=='choice')caption.htmlFor=id;
      row.append(caption);
      if(type==='toggle'){
        const button=document.createElement('button');
        button.id=id;button.setAttribute('role','switch');button.setAttribute('aria-label',label);
        row.append(button);
        button.onclick=()=>setField(key,1-state[key]);
        refresh.push(()=>{
          button.setAttribute('aria-checked',!!state[key]);
          button.innerHTML=(state[key]?'ON':'OFF')+'<i class="toggle"></i>';
        });
      }else if(type==='choice'){
        const list=document.createElement('div');list.className='choice';
        list.setAttribute('role','group');list.setAttribute('aria-label',label);
        options.forEach((option,i)=>{
          const b=document.createElement('button');b.textContent=option;list.append(b);
          b.onclick=()=>{setField(key,i);controls();$('#controls .choice [aria-pressed=true]')?.focus()};
          refresh.push(()=>b.setAttribute('aria-pressed',state[key]===i));
        });
        row.append(list);
      }else if(type==='select'){
        const input=document.createElement('select');input.id=id;
        options.forEach((name,i)=>input.add(new Option(name,i)));
        input.onchange=()=>setField(key,input.selectedIndex);
        box.append(input);
        const reading=document.createElement('output');
        if(item.reading)row.append(reading);
        refresh.push(()=>{
          input.selectedIndex=state[key];
          if(item.reading)reading.textContent=item.reading();
        });
      }else{
        const [min,max,,step=1]=lab.fields[key];
        const input=document.createElement('input'), out=document.createElement('output');
        Object.assign(input,{id,min,max,step,type:'range',className:item.rainbow?'rainbow':''});
        input.oninput=()=>setField(key,Number(input.value));
        row.append(out);box.append(input);
        if(challenge){
          const fine=document.createElement('div');fine.className='fine';
          for(const sign of [-1,1]){
            const b=document.createElement('button');
            b.className='soft';b.textContent=(sign<0?'−':'+')+format(step);
            b.setAttribute('aria-label',label+' '+b.textContent);
            b.onclick=()=>setField(key,state[key]+step*sign);
            fine.append(b);
          }
          box.append(fine);
        }else if(item.ends){
          const ends=document.createElement('div');ends.className='ends';
          ends.innerHTML='<span>'+item.ends[0]+'</span><span>'+item.ends[1]+'</span>';box.append(ends);
        }
        refresh.push(()=>{
          input.value=state[key];
          input.style.setProperty('--p',(state[key]-min)*100/(max-min)+'%');
          out.textContent=format(state[key]);
          out.style.color=item.color?.(state[key])||'';
          input.setAttribute('aria-valuetext',out.textContent);
        });
      }
    }
  }
  refresh.forEach(f=>f());
}
const phone=matchMedia('(max-width:580px) and (orientation:portrait)');
function rotated(){return phone.matches&&document.body.classList.contains('focus')}
function sizeView(){
  if(!rotated())return;
  scene.style.setProperty('--long',$('#view').clientHeight+'px');
  scene.style.setProperty('--short',$('#view').clientWidth+'px');
}
new ResizeObserver(sizeView).observe($('#view'));
function point(e){
  const rect=scene.getBoundingClientRect();
  const x=rotated()?e.clientY-rect.top:e.clientX-rect.left;
  const y=rotated()?rect.right-e.clientX:e.clientY-rect.top;
  return [(x-offsetX)/scale,(y-offsetY)/scale];
}
function allows(k){return !challenge||challenge.rule.keys.includes(k)}
function hitAt(x,y){
  if(locked||challenge?.running)return null;
  if(lab===optics||lab===circuits){
    const k=lab.hit(state,x,y);
    if(!challenge||k==='f'||(lab===circuits&&allows(k))||(k==='dial'&&allows('angle')))return k;
    return null;
  }
  return handles.pick(station,state,x,y,allows,space);
}
function dragField(k,value){
  if(!allows(k))return false;
  const [lo,,,step=1]=lab.fields[k];
  setField(k,lo+Math.round((value-lo)/step)*step);
  return true;
}
function moveDrag(x,y){
  if(lab===optics){
    lab.move(state,drag,x,y);refresh.forEach(f=>f());
  }else if(lab!==circuits){
    handles.move(station,drag,x,y,sim,dragField,space);
    if(lab.measure)lab.update(state,sim,0,api);
  }
}
scene.onpointerdown=e=>{
  if(locked||drag||challenge?.running)return;
  const pos=point(e),target=hitAt(...pos);
  if(!target)return;
  scene.setPointerCapture(e.pointerId);
  drag={target,id:e.pointerId,origin:pos,start:{...state},current:state};
  sim.held=true;
  lab.select?.(state,sim,target,api);
  if(lab===optics||lab===circuits)controls();
  if(lab!==optics||target==='dial')moveDrag(...pos);
};
scene.onpointermove=e=>{
  if(locked||challenge?.running){scene.style.cursor='default';return}
  const pos=point(e);
  if(drag?.id===e.pointerId)moveDrag(...pos);
  scene.style.cursor=drag?'grabbing':hitAt(...pos)?'grab':'default';
};
scene.onpointerup=e=>{
  if(drag?.id===e.pointerId&&lab===flight&&!challenge){
    sim.paused=false;flight.launch(state,sim,api);
    updatePause();refresh.forEach(f=>f());
  }
};
scene.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId){sim.held=false;drag=null}
};
scene.onkeydown=e=>{
  if(!locked&&!challenge&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&lab.key?.(state,sim,e,api)){
    if(lab===flight){sim.paused=false;updatePause()}
    e.preventDefault();controls();
  }
};
let last=0,elapsed=0,grid,previousStill;
function frame(now){
  const seconds=Math.min(.05,(now-last)/1000);
  last=now;
  if(home)demoFrame(now);
  if(document.hidden||home||!lab){requestAnimationFrame(frame);return}
  if(!locked&&(!$('dialog').open||!sim.initialized)){
    sim.initialized=true;
    const dt=sim.paused?(sim.step||0):seconds*(sim.slow ? .25 : 1);
    sim.step=0;
    elapsed+=dt;
    const wasTripped=sim.tripped,wasMoving=sim.moving;
    if(challenge&&lab===kinetics){
      if(challenge.running){
        // Exactly 240 fixed physics steps, independent of frame rate.
        challenge.ticks+=api.reduced?240:seconds*120;
        while(challenge.left&&challenge.ticks>=1){
          lab.update(state,sim,1/120,api);
          challenge.left--;challenge.ticks--;
        }
        if(!challenge.left)finishTrial();
      }
    }else{
      lab.update(state,sim,dt,api);
      if(challenge?.running&&lab===flight&&!sim.moving)finishTrial();
    }
    if(wasTripped!==sim.tripped||wasMoving!==sim.moving)refresh.forEach(f=>f());
  }
  const w=scene.clientWidth,h=scene.clientHeight,dpr=devicePixelRatio||1;
  const stacked=lab===kinetics&&w<=550&&h>=w*.8;
  if(w&&h){
    // Avoid redrawing thousands of identical frames while studying a static diagram.
    const still=locked||(sim.paused&&lab.measure)||(lab===optics&&!sim.pulse)||(lab.measure&&!animated.includes(station));
    const stamp=still?[station,mode,locked,progress.lens,w,h,dpr,sim.time,sim.angle,sim.side,...Object.values(state)].join():null;
    if(still&&stamp===previousStill){requestAnimationFrame(frame);return}
    previousStill=stamp;
    const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if(!grid||grid.station!==station||scene.width!==pw||scene.height!==ph){
      scene.width=pw;scene.height=ph;
      grid=document.createElement('canvas');grid.width=pw;grid.height=ph;grid.station=station;
      const g=grid.getContext('2d');g.scale(dpr,dpr);
      const step=w<560?16:24;
      for(let i=-Math.ceil(w/step/2);i<=w/step/2;i++)for(let j=-Math.ceil(h/step/2);j<=h/step/2;j++){
        const x=w/2+step*i,y=h/2+step*j;
        // Recessed mounting holes on the optical breadboard.
        if(lab===optics){
          const r=step/12;
          g.fillStyle='#35424d';g.beginPath();g.arc(x,y+.7,r,0,2*Math.PI);g.fill();
          g.fillStyle='#070c12';g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
        }else{
          g.fillStyle='#33414d';g.fillRect(x,y,1.4,1.4);
        }
      }
    }
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pw,ph);ctx.drawImage(grid,0,0);
    const width=stacked?570:800,height=stacked?555:400;
    scale=Math.min(w/width,(h-(stacked?86:lab===kinetics?65:26))/height);
    offsetX=(w-width*scale)/2;offsetY=(h-height*scale)/2;
    ctx.setTransform(scale*dpr,0,0,scale*dpr,offsetX*dpr,offsetY*dpr);
    ctx.save();
    const values=lab.draw(ctx,state,sim,progress.lens,locked||(lab===circuits&&api.reduced)?0:elapsed||.001,locked,stacked);
    ctx.restore();
    values.forEach((v,i)=>{if(metrics[i].textContent!==v)metrics[i].textContent=v});
  }
  requestAnimationFrame(frame);
}

// A field is encoded as a step index in one or two bytes. No free text is accepted.
function encode(){
  const bytes=[1,station];
  for(const [key,[lo,hi,,step=1]] of Object.entries(lab.fields)){
    const n=Math.round((state[key]-lo)/step);
    if((hi-lo)/step>255)bytes.push(n>>8);
    bytes.push(n&255);
  }
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function loadCode(code){
  try{
    if(!/^[\w-]{3,100}$/.test(code))return false;
    const bytes=Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    const [version,index]=bytes;
    if(version!==1||!labs[index])return false;
    const setup={};
    let pos=2;
    for(const [key,[lo,hi,,step=1]] of Object.entries(labs[index].fields)){
      const high=(hi-lo)/step>255?bytes[pos++]*256:0;
      const v=lo+(high+bytes[pos++])*step;
      if(!Number.isFinite(v)||v>hi)return false;
      setup[key]=v;
    }
    if(pos!==bytes.length)return false;
    switchLab(index,setup);
    notify('Puzzle loaded in Free Play');
    return true;
  }catch{return false}
}
$('#share').onclick=()=>{
  const code=encode(),link=location.origin+location.pathname+'#p='+code;
  modal('Share Puzzle',`<p>Send a friend the code to try this setup in Free Play. Your badges stay here.</p>
    <label>Setup code<input class="code" id="code" readonly></label>
    <div class="row"><button class="primary" id="copy">Copy link</button><button class="soft" id="short">Copy code</button></div>
    <label>Open a puzzle<input id="other" class="code" maxlength="100" placeholder="Enter a setup code" autocomplete="off" spellcheck="false"></label>
    <button class="soft" id="load">Load puzzle</button><div role="status" id="feedback"></div>`);
  $('#code').value=code;
  if(challenge&&!portable&&location.protocol!=='file:'){
    const share=document.createElement('button');
    share.textContent='Copy challenge link';
    share.className='soft';share.id='copyChallenge';
    share.onclick=()=>copy(location.origin+location.pathname+challengeHash());
    $('#content').prepend(share);
  }
  async function copy(text){
    try{await navigator.clipboard.writeText(text);$('#feedback').textContent='Copied!'}
    catch{$('#code').value=text;$('#code').select();$('#feedback').textContent='Select Copy to finish.'}
  }
  $('#copy').hidden=portable||location.protocol==='file:';
  $('#short').classList.toggle('primary',$('#copy').hidden);
  $('#copy').onclick=()=>copy(link);
  $('#short').onclick=()=>copy(code);
  $('#other').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#load').click()}};
  $('#load').onclick=()=>{
    if(loadCode($('#other').value.trim()))$('dialog').close();
    else $('#feedback').textContent='That code looks incomplete. Check it and try again.';
  };
};
function route(){
  if(!location.hash||location.hash==='#library'){library();return}
  const direct=/^#lab=([1-9]\d?)$/.exec(location.hash);
  if(direct&&labs[direct[1]-1]){showLab(direct[1]-1);return}
  const match=/^#challenge=([1-9]\d?)(?:-(\d{1,3}))?$/.exec(location.hash);
  if(match&&challenges.list[match[1]-1]){
    openChallenge(match[1]-1,match[2]===undefined?undefined:Number(match[2]));
    return;
  }
  if(location.hash.startsWith('#p=')&&loadCode(location.hash.slice(3)))return;
  if(location.hash){
    if(lab){notify('That puzzle link is incomplete.');return}
    notify('That puzzle link is incomplete.');
  }
  switchLab(0,defaults(optics));
}
window.addEventListener('hashchange',route);
route();
requestAnimationFrame(frame);

let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
$('#install').onclick=async()=>{
  if(installPrompt){
    const next=installPrompt;installPrompt=null;
    await next.prompt();return;
  }
  modal('Install Lab App','<p>In Chrome or Edge, open the browser menu and choose <strong>Install PocketLab</strong> or <strong>Add to Home screen</strong>. On iPhone or iPad, open Safari’s Share menu and choose <strong>Add to Home Screen</strong>.</p>Installation needs HTTPS or localhost and a supported browser. Wait for Offline Ready before going offline.');
};
window.addEventListener('appinstalled',()=>$('#install').hidden=true);
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('#install').hidden=true;
async function offline(){
  const status=$('#offline span:last-child');
  if(portable){
    status.textContent='Offline copy';
    $('#offline').classList.add('ready');
    $('#install').hidden=true;
    return;
  }
  try{
    const workers=navigator.serviceWorker;
    const previous=workers.controller;
    if(previous)workers.addEventListener('controllerchange',()=>{
      const update=document.createElement('button');
      update.textContent='Update available · Reload PocketLab';update.className='primary';update.id='reload';
      update.onclick=()=>location.reload();document.body.append(update);
    },{once:true});
    const url=new URL('./sw.js',location.href);
    // An existing controller already handles reloads, even while update checks are offline.
    if(workers.controller?.scriptURL!==url.href){
      await workers.register(url,{updateViaCache:'none'});
      await workers.ready;
    }
    if(previous&&navigator.onLine)workers.getRegistration().then(r=>r?.update()).catch(()=>{});
    const active=workers.controller?.scriptURL===url.href?workers.controller:(await workers.ready).active;
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>{status.textContent='Offline cache unverified'},5000);
    channel.port1.onmessage=e=>{
      clearTimeout(timeout);
      channel.port1.close();
      $('#offline').classList.toggle('ready',!!e.data);
      status.textContent=e.data?'Offline Ready':'Offline cache incomplete';
    };
    active.postMessage('verify',[channel.port2]);
  }catch{status.textContent='Offline unavailable'}
}
offline();
