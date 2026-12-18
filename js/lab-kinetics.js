export const name='Kinetics', title='Molecular Reactions', color='#c1a1ff';
export const explanation=`<p>One blue A and one pink B form a gold C when their collision has enough energy. The barrier and impact readings use the same model units. Temperature scales molecular speed. Changing the concentration starts a fresh sample.</p>
<p><strong>Try it.</strong> Pause, switch the catalyst on and watch the barrier drop. Resume to see which collisions make a product. The graph counts products formed in the last second.</p>
<p>The pH slider is a separate indicator demonstration. It uses a simplified color scale with neutral at pH 7. It does not change this reaction.</p>`;
export const deck='Chamber settings';
export const hint='Watch for gold products when blue and pink collide.',hintIcon='wave';
export const keys='Press R to refill the chamber.';
export const metrics=[['Reactants A + B','target','#6fe6ff'],['Product C','bolt','#ffe370'],['Reaction rate','wave',color]];
export const fields={temp:[200,800,400,10],conc:[1,10,6],catalyst:[0,1,0],ph:[1,14,7]};
const hues=['#54dcff','#ff81bd','#ffda61'];
// Approximate universal-indicator colors, with yellow near 5 and green at 7.
const indicator=ph=>'hsl('+[0,355,9,23,39,53,82,132,165,191,206,224,241,261,277][ph]+' 81% 66%)';
const barrier=s=>s.catalyst?2700:6800;
export function controls(s,sim){
  return [
    [{label:'Temperature',key:'temp',unit:' K',ends:['200 K','800 K']}],
    [{label:'Initial concentration',key:'conc',format:v=>(v/10).toFixed(1)+' M',ends:['0.1 M','1.0 M']}],
    [{label:'Catalyst',key:'catalyst',type:'toggle'}],
    [{label:'Acid / base',key:'ph',format:v=>'pH '+v,color:indicator,ends:['Acid','Base']}],
    [{type:'action',text:()=>'Refill chamber',action:()=>Object.assign(sim,create(s))}]
  ];
}
// Speed is a visual scale. A fixed seed makes paired trials reproducible.
export function create(s){
  let seed=771;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const particles=[];
  for(let i=0;i<s.conc*8;i++){
    let x,y;
    do{x=40+random()*418;y=65+random()*260}
    while(particles.some(p=>Math.hypot(p.x-x,p.y-y)<22));
    const a=6.2831853*random(),speed=Math.sqrt(s.temp)*5.7*(.58+.84*random());
    particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,k:i%2,m:1,r:9});
  }
  return {particles,temp:s.temp,time:0,remaining:0,reactions:[],history:[0],next:.2,energy:0};
}
export function changed(s,sim,key){
  if(key==='conc')Object.assign(sim,create(s));
  if(key==='temp'){
    for(const p of sim.particles){
      const ratio=Math.sqrt(s.temp/sim.temp);p.vx*=ratio;p.vy*=ratio;
    }
    sim.temp=s.temp;
  }
}
export function key(s,sim,e){
  if(e.key.toLowerCase()!=='r')return false;
  Object.assign(sim,create(s));return true;
}
// Resolve the normal impulse using reduced mass. A productive collision conserves momentum.
export function collision(a,b,threshold){
  const dx=b.x-a.x,dy=b.y-a.y,min=a.r+b.r;
  if(dx*dx+dy*dy>=min*min)return null;
  const d=Math.hypot(dx,dy),nx=d?dx/d:1,ny=d?dy/d:0;
  const speed=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
  const mass=a.m+b.m,mu=a.m*b.m/mass,energy=.5*mu*speed**2;
  if(speed>0&&a.k+b.k===1&&energy>threshold){
    for(const key of ['x','y','vx','vy'])a[key]=(a[key]+b[key])/2;
    a.m=2;a.r=12;a.k=2;a.flash=.45;
    return {energy,product:true};
  }
  const gap=min-d;
  a.x-=nx*gap*b.m/mass;a.y-=ny*gap*b.m/mass;
  b.x+=nx*gap*a.m/mass;b.y+=ny*gap*a.m/mass;
  if(speed<=0)return null;
  const j=2*mu*speed;
  a.vx-=j*nx/a.m;a.vy-=j*ny/a.m;
  b.vx+=j*nx/b.m;b.vy+=j*ny/b.m;
  return {energy,product:false};
}
function step(s,sim,dt){
  const ps=sim.particles;
  sim.time+=dt;
  for(const p of ps){
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.flash)p.flash=Math.max(0,p.flash-dt);
    for(const [key,min,max] of [['x',23,475],['y',49,342]]){
      if(p[key]<min+p.r){p[key]=min+p.r;p['v'+key]=Math.abs(p['v'+key])}
      if(p[key]>max-p.r){p[key]=max-p.r;p['v'+key]=-Math.abs(p['v'+key])}
    }
  }
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
    const result=collision(ps[i],ps[j],barrier(s));
    if(!result)continue;
    sim.energy=result.energy;
    if(result.product){
      ps.splice(j--,1);
      sim.reactions.push(sim.time);
    }
  }
  if(sim.time>=sim.next){
    sim.history.push(rate(sim));
    if(sim.history.length>51)sim.history.shift();
    sim.next+=.2;
  }
}
function rate(sim){return sim.reactions.filter(t=>sim.time-t<1).length}
export function update(s,sim,dt,api){
  sim.remaining+=dt;
  while(sim.remaining>=1/120){
    step(s,sim,1/120);sim.remaining-=1/120;
  }
  if(sim.reactions.length&&!sim.awarded){
    sim.awarded=true;api.award(2);api.tone([523,659],.15);
  }
}
function trial(s){
  const sim=create(s);
  for(let i=0;i<240;i++)step(s,sim,1/120);
  return sim.reactions.length;
}
export const mysteries=[
  {name:'Heat race',question:'Which chamber makes more C in the first two seconds?',answers:['200 K','800 K'],setup:{temp:800},
   observe(s){const cold=trial({...s,temp:200}),hot=trial(s);return [+(hot>cold),'In two seconds, the cool chamber made '+cold+' C molecules and the hot one made '+hot+'. Faster molecules collide harder and more often.']}},
  {name:'Catalyst',question:'What changes when we inject a catalyst?',answers:['Lower energy barrier','Higher temperature'],
   run(s){s.catalyst=1},
   observe(s){return [+(barrier(s)>=6800),'The barrier falls from 6.8 to '+barrier(s)/1000+' energy units. More collisions can react at the same '+s.temp+' K.']}},
  {name:'Neutral',question:'Which reading is neutral on this indicator?',answers:['pH 1','pH 7','pH 14'],setup:{ph:1},
   run(s){s.ph=7},
   observe(s){return [s.ph===7?1:0,'At pH 7 the indicator turns green. Try both ends of the slider to compare acid and base colors.']}}
];
export function draw(c,s,sim,lens,t,locked,stacked){
  c.save();
  if(stacked){c.translate(-6,-51);c.scale(1.17,1.17)}
  function text(str,x,y,hue='#e3ebff',size=16){
    c.fillStyle=hue;c.font='bold '+(size+2)+'px monospace';c.fillText(str,x,y);
  }
  function rect(x,y,w,h,fill,stroke){
    c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=2;c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.stroke();
  }
  const ph=indicator(s.ph);
  c.globalAlpha=.11;rect(21,47,456,297,ph,ph);c.globalAlpha=1;
  rect(21,47,456,297,'#0b11245c',ph);
  text('pH '+s.ph+' · '+(s.ph===7?'Neutral':s.ph<7?'Acid':'Base'),38,372,ph,19);
  for(const p of sim.particles){
    const hue=hues[p.k];
    c.save();c.translate(p.x,p.y);
    if(p.k===2){c.shadowBlur=14;c.shadowColor=hue}
    const g=c.createRadialGradient(-3,-4,1,0,0,p.r);
    g.addColorStop(0,'white');g.addColorStop(.37,hue);g.addColorStop(1,hue+'88');
    c.fillStyle=g;c.beginPath();c.arc(0,0,p.r,0,Math.PI*2);c.fill();
    if(p.flash&&t){c.strokeStyle=hue;c.beginPath();c.arc(0,0,14+(.45-p.flash)*30,0,7);c.stroke()}
    if(lens){
      c.rotate(Math.atan2(p.vy,p.vx));
      const x=p.r+.0008*p.m*(p.vx**2+p.vy**2);
      c.strokeStyle=hue;c.lineWidth=1.6;c.beginPath();c.moveTo(p.r,0);c.lineTo(x,0);c.lineTo(x-4,3);c.moveTo(x,0);c.lineTo(x-4,-3);c.stroke();
    }
    c.restore();
  }
  for(const [i,label] of ['● A','● B','● C'].entries())text(label,245+90*i,372,hues[i],18);
  c.restore();
  c.save();
  if(stacked)c.translate(-499,352);
  rect(504,47,275,142,'#131e29','#35434c');
  text('Energy barrier',522,73);text((barrier(s)/1000).toFixed(1),714,73,color);
  const curve=(threshold,hue)=>{
    c.beginPath();c.moveTo(522,152);c.bezierCurveTo(600,152,590,152-threshold/100,639,152-threshold/100);
    c.bezierCurveTo(692,152-threshold/100,679,170,761,170);
    c.strokeStyle=hue;c.lineWidth=3;c.stroke();
  };
  c.setLineDash([5,4]);curve(6800,'#7283a8');c.setLineDash([]);curve(barrier(s),color);
  c.restore();
  c.save();
  if(stacked)c.translate(-214,192);
  rect(504,207,275,137,'#131e29','#35434c');text('Products / second',522,233);
  const top=Math.max(5,...sim.history);
  c.strokeStyle='#384958';c.lineWidth=1;
  for(let i=0;i<5;i++){
    const x=547+i*53.25;
    c.beginPath();c.moveTo(x,248);c.lineTo(x,310);c.stroke();
  }
  text('−10 s',542,331,'#acbed1',12);text('now',737,331,'#acbed1',12);
  text(''+top,523,259,'#92a3bd',14);text('0',523,314,'#92a3bd',14);
  c.strokeStyle='#364764';c.beginPath();c.moveTo(547,249);c.lineTo(547,310);c.lineTo(760,310);c.stroke();
  c.beginPath();sim.history.forEach((v,i)=>c.lineTo(760-(sim.history.length-1-i)*4.26,310-v/top*59));
  c.strokeStyle=hues[2];c.stroke();
  c.restore();
  if(lens)text('E = ½mv² · Impact '+(sim.energy/1000).toFixed(1),stacked?154:513,stacked?567:373,color);
  const count=sim.reactions.length;
  return [s.conc*8-2*count+'',count+'',rate(sim)+' /s'];
}
