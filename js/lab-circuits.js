export const name='Circuits', title='Circuits & Fuses', color='#ffcb63';
export const explanation=`<p>The meter shows supply voltage, total current, equivalent resistance and power. Switch on X-Ray Math to see the current in each branch. The dots move in the direction electrons drift.</p>
<p><strong>Try it.</strong> In Parallel, open one switch. The other branch still has a path through the battery.</p>
<p>The LEDs here are ideal current indicators with no voltage drop. Real LEDs need current limiting and have a forward voltage. The 150 mA fuse heats up under overload. The simulated 0.5 Ω short trips it immediately. Keep short circuits in the simulation.</p>`;
export const deck='Circuit settings';
export const hint='Tap a switch to open or close the circuit',hintIcon='bolt';
export const keys='Use the deck switches or press 1 and 2. Press F to reset the fuse.';
export const metrics=[['Voltage','bolt',color],['Current','wave','#5dedcf'],['Resistance','sliders','#7edcff'],['Power','bolt','#cfacff']];
export const fields={mode:[0,3,1],volts:[1.5,24,9,.5],r1:[10,1000,220],r2:[10,1000,330],sw1:[0,1,1],sw2:[0,1,1]};
export function controls(s,sim){
  return [
    [{type:'select',label:'Circuit layout',key:'mode',options:['Series','Parallel','Switched','Short circuit']}],
    [{label:'DC voltage',unit:' V',key:'volts',ends:['1.5 V','24 V']}],
    [{label:'Resistor 1',unit:' Ω',key:'r1'},{label:'Resistor 2',unit:' Ω',key:'r2'}],
    [{type:'toggle',key:'sw1',label:'Switch 1'},{type:'toggle',key:'sw2',label:['Switch 2','Switch 2','Master switch','Shorting wire'][s.mode]}],
    [{type:'action',text:()=>sim.tripped?'Reset tripped fuse':'Reset fuse · 150 mA',action:()=>reset(sim)}]
  ];
}
const limit=.15;
function reset(sim){sim.tripped=false;sim.heat=0;sim.spark=0}
export function create(){return {tripped:false,heat:0,spark:0,phase:[0,0,0]}}
export function changed(s,sim,key){
  if(key==='mode'){
    s.sw1=1;s.sw2=+(s.mode!==2);
    reset(sim);
  }
}
// Ideal indicator LEDs, 0.5 ohm fault path, and a common upstream breaker.
export function solve(s,tripped=false){
  const {volts:v,r1,r2,mode,sw1,sw2}=s;
  let i1=0,i2=0,short=0;
  if(!tripped){
    if(mode===1){
      if(sw1)i1=v/r1;
      if(sw2)i2=v/r2;
    }else if(mode===3&&sw2)short=v/.5;
    else if(sw1&&(sw2||mode===3))i1=i2=v/(r1+r2);
  }
  const i=(mode===1?i1+i2:i1)+short;
  return {i,i1,i2,short,r:i?v/i:Infinity,p:v*i};
}
export function update(s,sim,dt,api){
  let z=solve(s,sim.tripped);
  if(!sim.tripped){
    sim.heat=Math.max(0,sim.heat+dt*((z.i/limit)**2-1));
    if(sim.heat>=1||z.short){
      sim.tripped=true;sim.heat=1;sim.spark=api.reduced?0:.65;
      api.tone([210,112,59],.16,'sawtooth');
      api.award(1);
      z=solve(s,true);
    }
  }
  sim.spark=Math.max(0,sim.spark-dt);
  [z.i,z.i1,z.i2].forEach((i,k)=>sim.phase[k]=(sim.phase[k]+i*dt*1350)%36);
  sim.z=z;
}
export const mysteries=[
  {name:'Twin LEDs',question:'In series, which LED gets more current if the resistors differ?',answers:['LED 1','Both get the same'],setup:{mode:0},
   observe(s,{z}){return [+(z.i1===z.i2),'Both carry '+(z.i1*1000).toFixed(1)+' mA. A single path gives both indicators the same brightness.']}},
  {name:'Split path',question:'Open switch 1 in parallel. What happens to LED 2?',answers:['Stays lit','Goes dark'],setup:{mode:1},
   run(s){s.sw1=0},
   observe(s,{z}){return [+!z.i2,'LED 2 still has its own path to the battery. It carries '+(z.i2*1000).toFixed(1)+' mA.']}},
  {name:'Short fuse',question:'What happens if we close the shorting wire?',answers:['Both LEDs brighten','The fuse trips'],setup:{mode:3,sw2:0},
   run(s){s.sw2=1},
   observe(s,sim){return [+sim.tripped,'The short would draw '+s.volts/.5+' A through 0.5 Ω. The 150 mA fuse trips. Open the shorting wire, then reset the fuse.']}}
];
function switches(s){
  return [[[303,121],[533,121]],[[303,121],[303,268]],[[303,121],[550,324]],[[303,121],[445,246]]][s.mode];
}
export function hit(s,x,y){
  if(Math.abs(x-192)<44&&Math.abs(y-121)<40)return 'f';
  const i=switches(s).findIndex(([a,b])=>Math.abs(x-a)<46&&Math.abs(y-b)<40);
  return i>=0?'sw'+(1+i):null;
}
export function select(s,sim,k,api){
  if(k==='f')reset(sim);
  else s[k]=1-s[k];
  api.tone([430],.09);
}
export function key(s,sim,e,api){
  const k={1:'sw1',2:'sw2',f:'f'}[e.key.toLowerCase()];
  if(!k)return false;
  select(s,sim,k,api);return true;
}
const mint='#59f7ce',pink='#ff749f';
export function draw(c,s,sim,lens,t,locked){
  const z=locked?solve(s,true):sim.z,parallel=s.mode===1;
  c.textAlign='center';
  function box(x,y,w,h,bg,border='#496185',r=7){
    c.fillStyle=bg;c.strokeStyle=border;c.lineWidth=2;
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke();
  }
  function text(str,x,y,col='#dae7ff',size=16){
    c.fillStyle=col;c.font='bold '+size+'px monospace';c.fillText(str,x,y);
  }
  function dot(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function line(a,b,x,y,col,w){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();
  }
  function wire(x,y,a,b,i,k){
    line(x,y,a,b,'#08142b',12);line(x,y,a,b,i?'#387b91':'#44516a',7);
    if(!i)return;
    const d=Math.hypot(x-a,y-b),dx=(a-x)/d,dy=(b-y)/d;
    for(let u=36-(t?sim.phase[k]:0);u<d;u+=36){
      dot(x+dx*u,y+dy*u,3.2,'#a3fbff');
    }
    if(lens&&d>95){
      const m=(x+a)/2,n=(y+b)/2;
      for(const sign of [-1,1])line(m-dx*9,n-dy*9,m+dx*4+dy*sign*6,n+dy*4+dx*sign*6,color,3);
    }
  }
  function load(x,y,num,i,hue){
    const resistance=num===1?s.r1:s.r2;
    box(x-32,y-12,64,24,'#e4c294','#fff0cf');
    // Five-band code, three significant digits and a gold or black multiplier.
    const bands=['#171921','#763e2a','#c52634','#f98d31','#ffdc33','#358b54','#1867bb','#914ccb','#777c87','#fff'];
    const digits=String(resistance).padEnd(3,'0').slice(0,3);
    const multiplier=resistance<100?'#c79423':bands[resistance===1000?1:0];
    [...Array.from(digits,n=>bands[n]),multiplier,bands[1]].forEach((col,j)=>
      line(x-22+j*10+(j===4?5:0),y-11,x-22+j*10+(j===4?5:0),y+11,col,5));
    text(resistance+' Ω',x,y+39);
    const a=x+101;
    box(a-14,y-13,28,26,'#223351');
    c.save();
    const brightness=Math.sqrt(Math.min(1,i/.075));
    dot(a,y,21,'#081427');dot(a,y,18,'#46566b');
    if(i){
      c.shadowColor=hue;c.shadowBlur=brightness*36;
      c.globalAlpha=Math.min(1,.12+brightness*1.2);
      dot(a,y,18,hue);c.globalAlpha=1;
    }
    if(i)dot(a,y,14,'rgba(255,255,255,'+brightness*.74+')');
    dot(a-6,y-7,4,'#ffffffbe');c.restore();
    text('LED '+num,a,y+41,i?hue:'#8592ad');
    if(lens)text('I'+num+' = '+(i*1000).toFixed(1)+' mA',a-54,y-40,hue);
  }
  box(44,57,712,301,'#192731','#4a606c',17);
  for(let x=64;x<752;x+=17)for(let y=73;y<353;y+=17)dot(x,y,1.9,'#33434e');
  wire(97,121,246,121,z.i,0);
  wire(246,121,710,121,z.i1,1);
  wire(710,121,710,parallel?268:324,z.i1,1);
  if(parallel||s.mode===3){
    const y=parallel?268:246;
    const branch=parallel?z.i2:z.short;
    wire(246,121,246,y,branch,2);wire(246,y,710,y,branch,2);
    if(parallel)wire(710,y,710,324,z.i,0);
  }
  wire(710,324,97,324,z.i,0);wire(97,324,97,121,z.i,0);
  box(71,166,52,112,'#172946','#91a6c6');
  box(71,166,52,36,'#faac55','#ffd278');
  text('+',97,192,'#392510',25);text('−',97,267,'white',23);text(s.volts+'V',97,235,color);
  box(162,109,60,24,'#1d344d',sim.tripped?pink:mint);
  if(!sim.tripped)line(165,121,219,121,sim.heat>.4?color:mint,4);
  text(sim.tripped?'TRIPPED':'FUSE',192,91,sim.tripped?pink:mint);
  if(sim.spark>0)for(let j=0;j<23;j++){
    const a=2.4*j,r=(.66-sim.spark)*(85+j*5);
    line(192+r*Math.cos(a),121+r*Math.sin(a),192+(r+11)*Math.cos(a),121+(r+11)*Math.sin(a),j%2?color:pink,3);
  }
  switches(s).forEach(([x,y],i)=>{
    const on=s['sw'+(i+1)];
    box(x-32,y-12,64,24,'#101c32');
    line(x-22,y,x+22,y-(on?0:27),on?mint:color,5);
    for(const sign of [-1,1])dot(x+22*sign,y,6,'#dae9fa');
    text(s.mode===3&&i?'SHORT':s.mode===2&&i?'MASTER':'S'+(i+1),x,y+(y>300?-31:39),on?mint:color);
  });
  load(parallel?436:368,121,1,z.i1,mint);
  load(parallel?436:601,parallel?268:121,2,z.i2,pink);
  if(locked)text('READY TO TEST',449,202,'#b2c8eb',17);
  else if(sim.tripped){
    const fault=solve(s);
    const tip=fault.short?'Open the shorting wire first':fault.i>limit?'Lower the voltage or raise resistance':'Reset the fuse to reconnect';
    text(tip,460,202,pink,16);
  }
  else if(lens)text(z.i?'I = '+s.volts+' V / '+z.r.toFixed(1)+' Ω ≈ '+(z.i*1000).toFixed(1)+' mA':'Open path · I = 0 mA',447,202,color,18);
  else text(sim.heat>0?'Fuse heat '+Math.floor(sim.heat*100)+'%':z.i?'Closed circuit':'Open circuit',458,203,sim.heat?color:'#849ec3');
  return [s.volts+' V',(1000*z.i).toFixed(1)+' mA',(z.i?+z.r.toFixed(1):'∞')+' Ω',z.p.toFixed(2)+' W'];
}
