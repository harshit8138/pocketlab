export const name='Optics', title='Laser & Refraction', color='#50f3d2';
export const explanation=`<p>The laser dial measures from the horizontal. The readings below the bench use a different reference. They measure angles from the normal, a line perpendicular to the first face the beam hits.</p>
<p><strong>Try it.</strong> Keep the prism still and sweep from red to violet. A shorter wavelength usually bends more. The number next to the material is its refractive index at that wavelength.</p>
<p>Compare crown glass with dense flint glass at the same angle. Watch how far each beam moves when you change the wavelength.</p>
<p>The model uses Sellmeier or Cauchy equations for dispersion. Ice and sapphire use one refractive index per wavelength, so the model omits double refraction. The mirrors are ideal, and the faintest reflections are omitted.</p>`;
export const deck='Optical bench';
export const hint='Drag the dial to aim or move the laser, prism and mirrors.',hintIcon='move';
export const keys='Use + or − to aim. Press L, P, A or B to select the laser, prism or a mirror, then use the arrow keys.';
export const metrics=[['Incident angle','angle','#56e4ff'],['Refraction angle','bend','#ba9bff'],['Sensor','target','#ffc765']];
const rad=Math.PI/180;
// Wavelengths here are in micrometres. Anchor the teaching approximations at 650 nm.
const cauchy=(n650,b)=>w=>n650+b*(1/w**2-1/.65**2);
// Three-term Sellmeier equation with squared resonance wavelengths in µm².
const sellmeier=(b1,c1,b2,c2,b3,c3)=>w=>{
  const x=w*w;
  return Math.sqrt(1+x*(b1/(x-c1)+b2/(x-c2)+b3/(x-c3)));
};

// Positions are part of shared puzzle codes. Append new materials without reordering.
const materials=[
  {label:'Air',tint:'#ced5de',index:()=>1},
  {label:'Water',tint:'#7bc3eb',index:cauchy(1.33,.0031)},
  {label:'Acrylic',tint:'#93dcef',index:cauchy(1.49,.0043)},
  {label:'Diamond',tint:'#cfb9fd',index:cauchy(2.42,.0122)},
  {label:'Ice',tint:'#c8efff',index:cauchy(1.308,.003)},
  {label:'Ethanol',tint:'#aee0e1',index:cauchy(1.359,.0035)},
  {label:'Calcium fluoride',tint:'#cddaf7',
    index:sellmeier(.5675888,.050263605**2,.4710914,.1003909**2,3.8484723,34.649040**2)},
  {label:'Fused silica',tint:'#d3e9ef',
    index:sellmeier(.6961663,.0684043**2,.4079426,.1162414**2,.8974794,9.896161**2)},
  {label:'Glycerol',tint:'#e3dfbb',index:cauchy(1.471,.0041)},
  {label:'Crown glass (N-BK7)',tint:'#b1e2c9',
    index:sellmeier(1.03961212,.00600069867,.231792344,.0200179144,1.01046945,103.560653)},
  {label:'Polycarbonate',tint:'#afe2d5',index:cauchy(1.58,.0085)},
  {label:'Flint glass (F2)',tint:'#e0cba9',
    index:sellmeier(1.34533359,.00997743871,.209073176,.0470450767,.937357162,111.886764)},
  {label:'Sapphire',tint:'#87adff',
    index:sellmeier(1.4313493,.0726631**2,.65054713,.1193242**2,5.3414021,18.028251**2)},
  {label:'Dense flint glass (N-SF11)',tint:'#d6bdc9',
    index:sellmeier(1.73759695,.013188707,.313747346,.0623068142,1.89878101,155.23629)}
];
export const fields={
  on:[0,1,1],angle:[-90,90,-14],wave:[400,700,650],material:[0,materials.length-1,2],
  selected:[0,1,0],a:[-90,90,27],b:[-90,90,-28],
  lx:[58,742,106],ly:[48,352,237],px:[134,666,400],py:[125,275,197],
  ax:[55,745,221],ay:[54,346,315],bx:[55,745,589],by:[54,346,89]
};
export function materialName(id){return materials[id].label}
export function refractiveIndex(material,nm){
  return materials[material].index(nm/1000);
}
export function controls(s){
  return [
    [{key:'on',type:'toggle',label:'Laser emitter'}],
    [{key:'angle',label:'Laser angle',unit:'°',ends:['−90°','90°']}],
    [{key:'wave',label:'Wavelength',unit:' nm',rainbow:true,color:wavelength,ends:['400 nm','700 nm']}],
    [{key:'material',label:'Prism material',type:'select',options:materials.map(m=>m.label),reading:()=>'n = '+refractiveIndex(s.material,s.wave).toFixed(3)}],
    [{key:'selected',label:'Mirror rotation',type:'choice',options:['A','B']},
     {key:s.selected?'b':'a',label:'Mirror '+(s.selected?'B':'A'),unit:'°'}]
  ];
}
function wavelength(n){
  const stops=[[400,139,83,255],[460,64,108,255],[496,38,239,255],[535,41,255,105],[576,250,255,41],[610,255,139,32],[650,255,54,47],[700,234,36,31]];
  const i=stops.findIndex(p=>p[0]>=n),a=stops[Math.max(0,i-1)],b=stops[i];
  return '#'+[1,2,3].map(j=>Math.round(a[j]+(b[j]-a[j])*(n-a[0])/(b[0]-a[0]||1)).toString(16).padStart(2,'0')).join('');
}
const sensor=[705,210];
const polygon=s=>[[s.px,s.py-124],[s.px+132,s.py+108],[s.px-132,s.py+108]];
const add=(p,v,t=1)=>[p[0]+v[0]*t,p[1]+v[1]*t];
const diff=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const dot=(v,w)=>v[0]*w[0]+v[1]*w[1];
const cross=(v,w)=>v[0]*w[1]-v[1]*w[0];
const dir=a=>[Math.cos(a),Math.sin(a)];
function mirror(s,k){
  const p=[s[k+'x'],s[k+'y']],d=dir(s[k]*rad);
  return [add(p,d,-51),add(p,d,51)];
}
// N points back into the incident medium. Average s and p reflectance.
export function snell(d,N,n1,n2){
  const cosI=Math.min(1,-dot(d,N)), eta=n1/n2;
  const sinT2=eta*eta*(1-cosI*cosI);
  const reflection=add(d,N,2*cosI);
  const event={reflection,N,d,n1,n2,inc:Math.acos(cosI)/rad};
  if(sinT2>1)return {...event,R:1,tir:true};
  const cosT=Math.sqrt(1-sinT2);
  const rs=(n1*cosI-n2*cosT)/(n1*cosI+n2*cosT);
  const rp=(n2*cosI-n1*cosT)/(n2*cosI+n1*cosT);
  return {...event,R:(rs*rs+rp*rp)/2,ref:Math.acos(cosT)/rad,
    transmitted:add([eta*d[0],eta*d[1]],N,eta*cosI-cosT)};
}
export function trace(s){
  const poly=polygon(s);
  const edges=poly.map((p,i)=>[p,poly[(i+1)%3]]);
  edges.push(mirror(s,'a'),mirror(s,'b'));
  const path={segments:[],events:[],hit:false,bounces:0};
  if(!s.on)return path;
  const n=refractiveIndex(s.material,s.wave);
  const direction=dir(s.angle*rad),origin=add([s.lx,s.ly],direction,42);
  const inside=edges.slice(0,3).every(([p,q])=>cross(diff(q,p),diff(origin,p))>=0);
  function cast(p,d,power,inGlass,depth,bounces,primary){
    if(power<.009||depth>18||path.segments.length>=120)return;
    let dist=1800,edge=-1,N;
    edges.forEach(([a,b],i)=>{
      const e=diff(b,a),v=diff(a,p),den=cross(d,e);
      if(Math.abs(den)<1e-9)return;
      const t=cross(v,e)/den,u=cross(v,d)/den;
      if(t<.001||t>=dist||u<0||u>1)return;
      dist=t;edge=i;
      const len=Math.hypot(...e)*Math.sign(den);
      N=[-e[1]/len,e[0]/len];
    });
    const gap=diff(sensor,p),along=dot(gap,d),perp=cross(gap,d);
    // Stop at the first point in the active disk, even when the emitter starts inside.
    const chord=Math.abs(perp)<=25?Math.sqrt(25**2-perp**2):-Infinity;
    const entry=Math.max(0,along-chord);
    if(along+chord>=0&&entry<dist){
      dist=entry;edge=-1;path.hit=true;path.bounces=Math.max(bounces,path.bounces);
    }
    const q=add(p,d,dist);
    path.segments.push({p,q,power,primary});
    if(edge<0)return;
    if(edge>=3){
      cast(q,add(d,N,-2*dot(d,N)),power,inGlass,depth+1,bounces+1,primary);
      return;
    }
    const event=snell(d,N,inGlass?n:1,inGlass?1:n);
    if(primary)path.events.push({...event,q});
    if(event.transmitted)cast(q,event.transmitted,power*(1-event.R),!inGlass,depth+1,bounces,primary);
    cast(q,event.reflection,power*event.R,inGlass,depth+1,bounces,primary&&event.tir);
  }
  cast(origin,direction,1,inside,0,0,true);
  return path;
}
export function create(){return {path:{hit:false},pulse:0,focus:'l'}}
export function update(s,sim,dt,api){
  const key=Object.values(s).join();
  sim.pulse=Math.max(0,sim.pulse-dt);
  if(key===sim.key)return;
  sim.key=key;
  const path=trace(s);
  if(path.hit&&!sim.path.hit){
    sim.pulse=api.reduced?0:1.2;
    api.tone([392,494,587,784],.55);
    api.award(0);
  }
  sim.path=path;
}
export const mysteries=[
  {name:'Water',question:'As light enters water from air, which way will it bend?',answers:['Toward the normal','Away from it'],setup:{material:1},
   observe(s,sim){const e=sim.path.events[0];return [+(e.ref>e.inc),'The normal is perpendicular to the surface. Light slows in water and bends from '+e.inc.toFixed(1)+'° to '+e.ref.toFixed(1)+'° toward it.']}},
  {name:'Light trap',question:'At the second diamond face, will the main beam escape or reflect inside?',answers:['Escape','Reflect inside'],setup:{material:3,angle:0,ly:192},
   observe(s,sim){const e=sim.path.events[1];return [+!!e.tir,'The ray hits at '+e.inc.toFixed(1)+'°, past diamond’s 24.4° critical angle. Total internal reflection sends it back inside.']}},
  {name:'Ricochet',question:'Can two mirrors bring the beam to the sensor with air in the prism?',answers:['Yes','No'],setup:{material:0,angle:0,ly:295,ax:241,ay:295,a:-32,bx:329,by:115,b:-25},
   observe(s,sim){const p=sim.path;return [+!p.hit,'The sensor '+(p.hit?'lit up after '+p.bounces+' reflections':'stayed dark')+'. Each mirror reflects light at the same angle it arrives.']}}
];
export function hit(s,x,y){
  const dx=x-s.lx,dy=y-s.ly,r=Math.hypot(dx,dy);
  const dial=dx>=-8&&r>=55&&r<=84;
  if(dial&&Math.hypot(dx-69*Math.cos(s.angle*rad),dy-69*Math.sin(s.angle*rad))<15)return 'dial';
  for(const k of ['l','a','b','p']){
    if(k==='p'){
      const vertices=polygon(s);
      if(vertices.every((p,i)=>cross(diff(vertices[(i+1)%3],p),diff([x,y],p))>=-1200))return k;
    }else if(Math.hypot(x-s[k+'x'],y-s[k+'y'])<(k==='l'?55:59))return k;
  }
  if(dial)return 'dial';
}
export function select(s,sim,k){
  sim.focus=k==='dial'?'l':k;
  if(k==='a'||k==='b')s.selected=+(k==='b');
}
export function move(s,{target,origin,start},x,y){
  if(target==='dial'){
    const dx=x-s.lx,dy=y-s.ly;
    if(Math.hypot(dx,dy)>5)s.angle=Math.round(Math.atan2(dy,Math.max(0,dx))/rad);
    return;
  }
  for(const [i,key] of [target+'x',target+'y'].entries()){
    const [lo,hi]=fields[key];
    s[key]=Math.round(Math.max(lo,Math.min(hi,start[key]+[x,y][i]-origin[i])));
  }
}
export function key(s,sim,e){
  const k=e.key.toLowerCase(),v={arrowleft:[-5,0],arrowright:[5,0],arrowup:[0,-5],arrowdown:[0,5]}[k];
  if(['+','=','-'].includes(k))s.angle=Math.min(90,Math.max(-90,s.angle+(k==='-'?-1:1)));
  else if(['a','b','l','p'].includes(k))select(s,sim,k);
  else if(v)move(s,{target:sim.focus,origin:[0,0],start:s},...v);
  else return false;
  return true;
}

function line(c,p,q,col,width=1){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();
}
function disc(c,x,y,r,col,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function prism(c,s){
  const hue=materials[s.material].tint;
  c.save();c.translate(s.px,s.py);
  if(s.material===0){
    c.setLineDash([7,6]);c.strokeStyle='#8596ba';c.lineWidth=1.6;
    c.beginPath();c.moveTo(0,-124);c.lineTo(132,108);c.lineTo(-132,108);c.closePath();c.stroke();
    c.restore();return;
  }
  const tri=(coords,fill,stroke,width)=>{
    c.beginPath();coords.forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  };
  const top=[0,-124],left=[-132,108],right=[132,108];
  // The polished bevels follow the traced boundary.
  c.lineJoin='round';
  c.shadowColor='#000b';c.shadowOffsetY=7;c.shadowBlur=10;
  const g=c.createLinearGradient(-120,-46,128,97);
  for(const [at,tint] of [[0,'#efffff98'],[.27,hue+'45'],[.31,hue+'24'],[.65,hue+'15'],[.87,hue+'56'],[1,'#eaffffbc']])g.addColorStop(at,tint);
  tri([top,left,right],g,hue,1.8);
  c.shadowColor='transparent';c.shadowOffsetY=0;
  tri([top,left,[-119,100],[0,-108]],'#dffbff88');
  tri([top,right,[119,100],[0,-108]],hue+'70');
  tri([left,right,[119,100],[-119,100]],'#7799afbb');
  tri([[0,-108],[119,100],[-119,100]],'#96c3dc0c','#eafcffb3',1);
  line(c,[-130,107],[0,-122],'#eaffff',2);
  line(c,[0,-122],[131,107],hue,2);
  line(c,[-128,107],[129,107],'#bcdeea',2);
  line(c,[-109,103],[53,103],'#faffff99',1.5);
  line(c,[3,-109],[66,2],'#fbffffe0',1.5);
  c.restore();
}
function hardware(c,s,beam){
  c.save();
  c.translate(s.lx,s.ly);
  // The semicircular protractor is also a direct control for the laser.
  c.strokeStyle='#506787';c.lineWidth=1;
  c.beginPath();c.arc(0,0,69,-Math.PI/2,Math.PI/2);c.stroke();
  for(let a=-90;a<=90;a+=5){
    const long=a%30===0,v=dir(a*rad);
    line(c,add([0,0],v,69),add([0,0],v,long?59:65),long?'#b4c8e4':'#6582aa',long?1.8:1);
  }
  c.beginPath();c.arc(0,0,69,0,s.angle*rad,s.angle<0);
  c.strokeStyle=color;c.lineWidth=2;c.stroke();
  disc(c,...add([0,0],dir(s.angle*rad),69),7,'#0c172b',color,2.5);
  c.font='bold 15px monospace';c.textAlign='center';c.fillStyle=color;
  c.fillText(s.angle+'°',-22,s.ly<84?65:-55);
  c.rotate(s.angle*rad);
  const rect=(x,y,w,h,fill,r=3,border='#070e20')=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    c.strokeStyle=border;c.lineWidth=1.5;c.stroke();
  };
  const steel=c.createLinearGradient(0,-20,0,20);
  ['#b2c8e6','#637da3','#3b5174','#23314f','#475b7f'].forEach((col,i)=>steel.addColorStop(i/4,col));
  rect(-47,-14,91,28,steel,5);
  rect(-39,-20,65,40,steel,6,'#9bb3cf');
  rect(-31,-17,49,34,'#15203a',3,'#273650');
  rect(-26,-12,39,24,'#293952');
  for(let i=-21;i<=-8;i+=6)rect(i,-8,3,16,'#0d1527',1);
  disc(c,5,0,5,s.on?beam:'#677183','#0b1223',2);
  rect(22,-16,11,32,steel);rect(34,-13,8,26,'#111934');
  if(s.on){c.shadowBlur=15;c.shadowColor=beam;rect(39,-9,5,18,beam,2,beam);disc(c,44,0,4,'#fff')}
  c.restore();
  for(const k of ['a','b']){
    c.save();c.translate(s[k+'x'],s[k+'y']);c.rotate(s[k]*rad+(k==='b'?Math.PI:0));
    rect(-52,-4,104,14,'#334764',3,'#718bae');
    rect(-50,-5,100,7,'#9cedff',2,'#e2fcff');
    for(const x of [-41,-33,17,24])line(c,[x,-4],[x-4,1],'#fff',2);
    for(const x of [-51,46])rect(x,-5,6,15,'#7894b4',1);
    c.restore();
    const sign=k==='a'?1:-1;
    disc(c,s[k+'x'],s[k+'y']+sign*32,13,'#17263f','#58749b');
    c.fillStyle='#d7eaff';c.textAlign='center';c.font='bold 14px monospace';c.fillText(k.toUpperCase(),s[k+'x'],s[k+'y']+sign*32+5);
  }
}
function lens(c,e){
  const {q,N,d,inc,ref,n1,n2,tir}=e;
  c.setLineDash([6,4]);line(c,add(q,N,-96),add(q,N,96),'#fff');c.setLineDash([]);
  const arc=(a,b,r,val)=>{
    const u=Math.atan2(a[1],a[0]),v=Math.atan2(cross(a,b),dot(a,b));
    c.strokeStyle='#fbe586';c.lineWidth=2;c.beginPath();c.arc(...q,r,u,u+v,v<0);c.stroke();
    const pos=add(q,dir(u+v/2),r+30);
    const label=val.toFixed(1)+'°';
    c.lineWidth=4;c.strokeStyle='#0d1429';c.strokeText(label,...pos);c.fillText(label,...pos);
  };
  c.textAlign='center';c.font='bold 19px monospace';c.fillStyle='#fff4ab';c.shadowColor='#060d18';c.shadowBlur=5;
  arc(N,[-d[0],-d[1]],36,inc);
  if(!tir)arc([-N[0],-N[1]],e.transmitted,42,ref);
  c.fillStyle='#101a30ef';c.fillRect(156,5,488,39);c.fillStyle='#eafaff';c.font='bold 19px monospace';
  c.fillText(tir?'Total internal reflection':n1.toFixed(3)+'·sin('+inc.toFixed(1)+'°) = '+n2.toFixed(3)+'·sin('+ref.toFixed(1)+'°)',400,31);
}
export function draw(c,s,sim,xray,t,locked){
  const path=locked?{segments:[],events:[]} : sim.path,beam=wavelength(s.wave);
  prism(c,s);
  for(const {p,q,power} of path.segments){
    c.save();c.globalAlpha=Math.pow(power,.45);
    c.shadowColor=beam;c.shadowBlur=9;line(c,p,q,beam+'39',7);line(c,p,q,beam,3);
    c.shadowBlur=0;line(c,p,q,'#fff5ed',1);
    c.shadowColor=beam;c.shadowBlur=10;disc(c,...q,2.5,'white',beam,1.5);
    c.restore();
  }
  hardware(c,s,beam);
  const active=path.hit,glow=active?color:'#ffbc50';
  c.save();c.translate(...sensor);c.shadowBlur=active?20:0;c.shadowColor=glow;
  disc(c,0,0,36,'#101820','#667688',1.8);
  disc(c,0,0,31,'#202831','#0a0e13',3);c.shadowBlur=0;
  disc(c,0,0,25,glow+'20',glow,2);disc(c,0,0,16,'#131a21',glow,1.5);
  disc(c,0,0,7,glow);
  for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,[22,0],[39,0],glow,2.5)}
  if(sim.pulse>0)disc(c,0,0,33+65*(1.2-sim.pulse),'transparent',color,sim.pulse*3);
  c.restore();
  c.textAlign='center';c.fillStyle=glow;c.font='bold 14px monospace';
  c.lineWidth=4;c.strokeStyle='#0a1225';
  c.strokeText(active?'ENERGIZED':'SENSOR',sensor[0],sensor[1]-50);
  c.fillText(active?'ENERGIZED':'SENSOR',sensor[0],sensor[1]-50);
  const e=path.events[0];
  if(xray&&e){
    for(const event of path.events.slice(1)){
      if(!event.tir)continue;
      c.setLineDash([5,5]);line(c,add(event.q,event.N,-54),add(event.q,event.N,54),'#fff');c.setLineDash([]);
      c.fillStyle='#ffde81';c.font='bold 17px monospace';
      c.fillText('TIR',...add(event.q,event.N,-37));
    }
    lens(c,e);
  }
  return [e?e.inc.toFixed(1)+'°':'—',e?e.tir?'TIR':e.ref.toFixed(1)+'°':'—',locked?'Ready':active?'Active':'Waiting'];
}
