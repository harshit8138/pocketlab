export const name='Flight', title='Projectile Flight', color='#83cbff';
export const deck='Launch settings';
export const comparison='The dotted line follows your pinned launch. Try a new angle.';
export const hint='Launch again to compare your arc with the dotted trail.';
export const hintIcon='angle', keys='Press Space to launch. Use the controls to set angle, speed and gravity.';
export const metrics=[['Distance','target',color],['Peak height','angle','#65e5c7'],['Flight time','wave','#ffcb63']];
export const explanation=`<p>Launch a ball across level ground. The horizontal speed stays constant. Gravity changes the vertical speed, even at the very top of the arc.</p>
<p>The dotted curve records your last launch. Try 25° and then 65° with the same speed and gravity. Compare the height, time and landing point.</p>
<p>This model ignores air resistance, wind and terrain. The ball starts and lands at the same height. Each view uses a single scale for both axes. Watch the ruler when you change worlds. Long flights play faster than real time.</p>`;
export const fields={world:[0,2,0],pitch:[5,85,35],speed:[5,35,20],target:[5,750,40]};
const gravity=[9.81,3.71,1.62],worlds=['Earth','Mars','Moon'];
export function controls(s,sim){
  return [
    [{key:'world',label:'Gravity',type:'select',options:worlds.map((w,i)=>w+' · '+gravity[i]+' m/s²')}],
    [{key:'pitch',label:'Launch angle',unit:'°',ends:['5°','85°']}],
    [{key:'speed',label:'Launch speed',unit:' m/s',ends:['5 m/s','35 m/s']}],
    [{key:'target',label:'Flag distance',unit:' m',ends:['5 m','750 m']}],
    [{type:'action',text:()=>sim.moving?'Restart launch':'Launch ball',action:api=>launch(s,sim,api)}]
  ];
}
export function arc(s){
  const a=s.pitch*Math.PI/180,g=gravity[s.world];
  const vx=s.speed*Math.cos(a),vy=s.speed*Math.sin(a),duration=2*vy/g;
  return {vx,vy,g,duration,range:vx*duration,peak:vy*vy/(2*g)};
}
export function create(){return {fraction:0,moving:false}}
export function changed(s,sim){
  if(sim.fraction===1)sim.previous=sim.shot;
  sim.shot=null;sim.fraction=0;sim.moving=false;
}
export function launch(s,sim,api){
  changed(s,sim);
  sim.shot=arc(s);sim.moving=true;
  api.tone([330,440],.1);
}
export function key(s,sim,e,api){
  if(e.code!=='Space')return false;
  if(!e.repeat)launch(s,sim,api);
  return true;
}
export function update(s,sim,dt,api){
  if(!sim.moving)return;
  sim.fraction=api.reduced?1:Math.min(1,sim.fraction+dt/Math.min(2.6,Math.max(.65,sim.shot.duration)));
  if(sim.fraction===1){
    sim.moving=false;
    api.tone(Math.abs(sim.shot.range-s.target)<=1?[494,659,784]:[175],.14);
  }
}
export const mysteries=[
  {name:'Twin arcs',question:'At 20 m/s, which launch travels farther on flat ground?',answers:['30°','60°','Same distance'],setup:{pitch:60},
   run(s,sim,api){sim.previous=arc({...s,pitch:30});launch(s,sim,api)},
   observe(s,sim){return [2,'Both land at '+sim.shot.range.toFixed(1)+' m. The 60° shot stays up longer but moves sideways more slowly. Look for the lower dotted arc.']}},
  {name:'Moon shot',question:'Same speed, same angle. Where will the ball stay up longer?',answers:['Earth','Moon','Same time'],setup:{world:2,target:232},
   run(s,sim,api){sim.previous=arc({...s,world:0});launch(s,sim,api)},
   observe(s,sim){return [1,'The Moon’s weaker gravity takes longer to pull the ball back down. Flight time rises from '+sim.previous.duration.toFixed(1)+' s to '+sim.shot.duration.toFixed(1)+' s.']}},
  {name:'Double',question:'Double the speed from 10 to 20 m/s at 45°. What happens to the range?',answers:['Doubles','Triples','Quadruples'],setup:{pitch:45},
   run(s,sim,api){sim.previous=arc({...s,speed:10});launch(s,sim,api)},
   observe(s,sim){return [2,'From '+sim.previous.range.toFixed(1)+' to '+sim.shot.range.toFixed(1)+' m. Twice the sideways speed for twice as long gives four times the distance.']}}
];
export function draw(c,s,sim,lens,t,locked){
  const {shot,fraction:f}=sim,previous=sim.reference||sim.referenceRun?.shot||sim.previous;
  const small=c.canvas.clientWidth<570;
  const x0=57,ground=319;
  const scale=Math.min(666/Math.max(10,s.target,shot?.range||0,previous?.range||0),
    194/Math.max(1,shot?.peak||0,previous?.peak||0));
  const X=x=>x0+x*scale,Y=y=>ground-y*scale;
  const [sky,ridge,near]=[['#183349','#234454','#152d39'],['#402825','#693f31','#412c29'],['#141c2d','#394354','#222c3b']][s.world];
  function line(x,y,u,v,col,w=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function text(str,x,y,col='#e6f3ff',size=17,align='center'){
    c.textAlign=align;c.font='bold '+size+'px monospace';c.fillStyle=col;c.fillText(str,x,y);
  }
  c.save();c.beginPath();c.roundRect(12,10,776,377,9);c.clip();
  const haze=c.createLinearGradient(0,0,0,ground);
  haze.addColorStop(0,'#101820');haze.addColorStop(1,sky);
  c.fillStyle=haze;c.fillRect(0,0,800,400);
  if(s.world===2){
    for(let j=0;j<50;j++)disc((j*193)%800,20+(j*79)%218,j%4===0?1.4:.65,'#a9c4da');
    disc(665,113,23,'#679dc4');disc(658,107,22,'#152032');
  }
  for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(0,ground);
    for(let i=0;i<=40;i++){
      const y=258+37*j+19*Math.sin(i*.48+j*6)+10*Math.sin(i*2.74+j);
      c.lineTo(i*20,y);
    }
    c.lineTo(800,ground);c.closePath();c.fillStyle=j?near:ridge;c.fill();
  }
  const tick=[1,2,5,10,20,50,100,200].find(d=>d*scale>=(small?125:89))||200;
  for(let x=0;X(x)<759;x+=tick){
    line(X(x),65,X(x),ground,'#cedfff18',1);
    line(X(x),ground,X(x),ground+8,'#9baebe');
    text(x+' m',X(x),ground+32,'#adc5d6',small?24:16);
  }
  line(16,ground,784,ground,'#829ba9');
  const flag=X(s.target);
  line(flag,ground-49,flag,ground,'#f5cc73',3);
  c.beginPath();c.moveTo(flag,ground-49);c.lineTo(flag+28,ground-40);c.lineTo(flag,ground-31);
  c.fillStyle='#ffcb63';c.fill();
  text(s.target+' m',Math.max(114,flag),ground-60,'#ffda8c',small?27:20);
  function path(a,end,old){
    if(!a)return;
    c.beginPath();
    for(let j=0;j<=100;j++){
      const u=end*j/100;
      c.lineTo(X(a.range*u),Y(4*a.peak*u*(1-u)));
    }
    c.strokeStyle=old?'#aabac8':color;c.lineWidth=old?2:3;
    c.setLineDash(old?[5,7]:[]);c.stroke();c.setLineDash([]);
  }
  path(previous,1,true);path(shot,f,false);
  const a=s.pitch*Math.PI/180;
  line(x0-15,ground,x0+15,ground,'#96b2cc',7);
  line(x0,ground,x0+34*Math.cos(a),ground-34*Math.sin(a),'#7392a8',13);
  disc(x0,ground,8,'#4e687e');
  const x=X((shot?.range||0)*f),y=Y(4*(shot?.peak||0)*f*(1-f));
  disc(x,y,8,'#071e2c');disc(x,y,6,'#f2fcff');
  text(worlds[s.world]+'   '+s.pitch+'°   '+s.speed+' m/s',41,81,color,small?26:19,'left');
  if(lens)text('R = v² sin(2θ) / g',752,81,'#bde8ff',small?24:18,'right');
  if(f===1){
    const error=shot.range-s.target;
    text(Math.abs(error)<.05?'On the flag':Math.abs(error).toFixed(1)+' m '+(error<0?'short':'past the flag'),41,114,'#ffda8c',small?26:19,'left');
  }
  c.restore();
  if(!shot||locked)return ['—','—','—'];
  return [(shot.range*f).toFixed(1)+' m',(shot.peak*(f>=.5?1:4*f*(1-f))).toFixed(1)+' m',(shot.duration*f).toFixed(2)+' s'];
}
