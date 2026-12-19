// Four independent experiments. Distances in the models use SI units unless labeled.
const tau=Math.PI*2;
const f=n=>Number(n.toFixed(2));
const knob=(key,label,unit)=>({key,label,unit});
function predict(name,question,answers,index,setup,after,why){
  return {name,question,answers,setup,run(s){Object.assign(s,after)},observe(s,m){return [index,why(m.reading)]}};
}
const energy={
  name:'Energy',title:'Gravity coaster',color:'#ffb668',dynamic:true,
  comparison:'The gold line marks your first hill height. Try a new starting point.',
  hint:'Drag the cart up the track and let go. Watch the energy bars swap.',
  explanation:'<p>The cart starts at rest. Its track is part of a circle with a 10 m radius. With no friction, potential energy becomes kinetic energy on the way down. The bars show the split right now. The meters give the energy and speed at the lowest point.</p><p>Try the same height with a heavier cart. Does the top speed change?</p>',
  fields:{height:[1,8,6],mass:[5,100,30,5],world:[0,2,0]},
  inputs:[knob('height','Release height',' m'),knob('mass','Cart mass',' kg'),{key:'world',type:'select',label:'Gravity',options:['Earth','Mars','Moon']}],
  measure(s){const g=[9.81,3.71,1.62][s.world];return [Math.sqrt(2*g*s.height),s.mass*g*s.height,g]},
  read:[['Peak speed',' m/s'],['Energy',' J'],['Gravity',' m/s²']],
  equation:()=> 'mgh = ½mv²   at the bottom',
  motion(s,m,dt){
    const key=[s.height,s.world].join();
    if(m.source!==key||m.held){
      m.source=key;m.angle=(m.side||-1)*Math.acos(1-s.height/10);m.omega=0;
    }
    if(m.held)return;
    // Symplectic kick–drift–kick integration along the track.
    const steps=Math.ceil(dt*180);
    for(let i=0;i<steps;i++){
      const h=dt/steps,g=m.reading[2]/10;
      m.omega-=g*Math.sin(m.angle)*h/2;m.angle+=m.omega*h;m.omega-=g*Math.sin(m.angle)*h/2;
    }
  },
  view({c,rect,line,text,path,dot,accent},s,r,t,locked,m){
    const a=locked||m.angle==null?-Math.acos(1-s.height/10):m.angle;
    const h=10*(1-Math.cos(a)),p=Math.min(1,h/s.height),cx=292,cy=67,R=251;
    const sky=c.createLinearGradient(0,40,0,330);
    sky.addColorStop(0,'#11283e');sky.addColorStop(1,'#527882');rect(20,42,540,295,sky,10);
    c.save();c.beginPath();c.roundRect(20,42,540,295,10);c.clip();
    dot(393,101,33,'#ffe9ae');
    for(let j=0;j<3;j++){
      const points=[[20,339]];
      for(let i=0;i<=54;i++)points.push([20+i*10,173+j*48+Math.sin(i*.19+3*j)*26+Math.cos(i*.51)*16+Math.sin(i*51)*6]);
      path([...points,[560,339]],['#43627a','#2b4c5c','#173647'][j],1,true);
    }
    for(let j=-9;j<=9;j++){
      const x=26*j,y=cy+Math.sqrt((R+10)**2-x*x);
      line(cx+x,y,cx+x,340,'#839eab',5);
      line(cx+x,y,cx+x+(j>0?-26:26),334,'#547584',3);
    }
    for(const [r2,col,width] of [[R+8,'#0d202e',17],[R+8,'#c68151',10],[R,'#f4ebda',5]]){
      c.beginPath();c.arc(cx,cy,r2,.16,Math.PI-.16);c.lineWidth=width;c.strokeStyle=col;c.stroke();
    }
    c.restore();
    if(m.referenceRun){
      const pinY=cy+R-m.referenceRun.state.height*R/10;
      line(40,pinY,548,pinY,'#ffca70',3);
      dot(40,pinY,6,'#ffca70');
    }
    const y=cy+R-s.height*R/10;
    line(51,y,531,y,'#ffdaa1',1.6,false,[5,7]);text(s.height+' m',295,y-9,'#fff6cf',20);
    c.save();c.translate(cx+R*Math.sin(a),cy+R*Math.cos(a));c.rotate(-a);
    rect(-28,-34,56,24,'#da5b36',5,'#ffd29b');rect(-23,-31,46,5,'#ffa360');
    for(const x of [-17,17]){dot(x,-8,8,'#081b27','#bfd2df');dot(x,-8,3,accent)}
    c.restore();
    for(const [i,label,col,u] of [[0,'Height',accent,p],[1,'Motion','#61e4ce',1-p]]){
      const top=96+i*104;text(label,671,top,col,21);
      rect(588,top+14,166,17,'#263746');if(!locked){
        if(u>.01)rect(588,top+14,u*166,17,col);text(Math.round(r[1]*u)+' J',671,top+60);
      }
    }
  },
  mysteries:[
    predict('Heavier','Double the cart’s mass at the same height. How does its top speed change?',['Doubles','Same','Halves'],1,{mass:25},{mass:50},r=>'It still reaches '+f(r[0])+' m/s. A heavier cart stores more energy but needs more energy for each gain in speed.'),
    predict('Drop','Raise the start from 2 m to 8 m. What happens to the top speed?',['Doubles','Four times faster','Same'],0,{height:2},{height:8},r=>'Four times the height doubles the speed to '+f(r[0])+' m/s. Energy depends on speed squared.'),
    predict('Return','After a 6 m drop with no friction, how high will it climb on the other side?',['3 m','6 m','12 m'],1,{height:6},{},()=> 'The cart climbs back to 6 m. Pause at the top to see where all the energy went.')
  ]
};
const spring={
  name:'Springs',title:'Spring oscillator',color:'#efaeff',dynamic:true,
  comparison:'Gold shows your first spring. Compare the traces over four seconds.',
  hint:'Pull the block sideways and release it. Trace one complete cycle.',
  explanation:'<p>A frictionless block is attached to a perfect spring. Its restoring force points back to the center. Stiffness is the force needed for one meter of stretch. The graph shows position over the last four seconds. Try pausing and stepping through the center.</p>',
  fields:{stretch:[1,50,30],k:[5,100,20,5],mass:[1,10,2]},
  inputs:[knob('stretch','Pull distance',' cm'),knob('k','Stiffness',' N/m'),knob('mass','Block mass',' kg')],
  measure(s){const w=Math.sqrt(s.k/s.mass);return [tau/w,s.stretch*s.k/100,s.stretch*w/100]},
  read:[['Cycle time',' s'],['Max force',' N'],['Max speed',' m/s']],
  equation:()=> 'F = −kx      T = 2π √(m/k)',
  motion(s,m){const key=[s.k,s.mass,s.stretch].join();if(key!==m.source||m.held){m.source=key;m.time=0}},
  view({line,rect,path,text,ticks,accent},s,r,t,locked,m){
    const omega=tau/r[0],A=s.stretch*(m.side||1),x=414+5*A*Math.cos(t*omega);
    rect(57,58,19,104,'#526d86');rect(59,150,692,10,'#66859b');
    line(414,46,414,186,'#c1d3e6',2,false,[5,5]);ticks(164,161,500,20);
    const spring=[[76,115]];
    for(let i=0;i<=28;i++)spring.push([85+(x-132)*i/28,115+(i%2?22:-22)]);
    spring.push([x-36,115]);path(spring,'#9bbed6',4);
    rect(x-36,82,72,66,'#693f84',7,accent);rect(x-32,86,64,7,'#cc92db');text(s.mass+' kg',x,125,'#fff',18);
    text('−50',164,199);text('0 cm',414,199);text('+50',664,199);
    rect(73,216,660,112,'#0b1621',6,'#36506b');
    line(78,272,729,272,'#627990',1);
    for(let i=1;i<=3;i++)line(78+162*i,220,78+162*i,324,'#273b4c',2);
    if(!locked){
      function trace(amplitude,frequency,ref){
        const wave=[];
        for(let i=0;i<=400;i++){
          const u=t-(400-i)/100;
          if(u>=0)wave.push([78+i*1.625,272-amplitude*Math.cos(u*frequency)]);
        }
        path(wave,ref?'#ffcc77':accent,ref?2:3,false,ref?[6,4]:[]);
      }
      const pin=m.referenceRun;
      if(pin)trace(pin.state.stretch*pin.side,tau/pin.period,true);
      trace(A,omega,false);text('4 s',685,314,'#a7b6c9',17);
    }
  },
  mysteries:[
    predict('Pull','Pull twice as far. Does a full cycle take longer?',['Longer','Shorter','Same time'],2,{stretch:15},{stretch:30},r=>'Both take '+f(r[0])+' s. The longer trip starts with a stronger pull toward the center.'),
    predict('Weight','Replace a 1 kg block with 4 kg. How long is one cycle?',['Twice as long','Four times as long','Shorter'],0,{mass:1},{mass:4},r=>'The heavier block takes '+f(r[0])+' s. Four times the mass doubles the cycle time.'),
    predict('Force','Where is the spring pulling hardest?',['At the center','At the ends'],1,{},{},r=>'The largest stretch produces '+f(r[1])+' N. At the center the force is zero even though the block is fastest.')
  ]
};
const colors={
  name:'Light mix',title:'Mix colored light',color:'#6be2d2',
  comparison:'The left swatch is your pin. Change one channel to see the difference.',
  hint:'Drag the three lamp controls. Look at the center where all three overlap.',
  explanation:'<p>Red, green and blue light add together. Each of the three sliders controls a display channel from 0 to 100%. The center swatch has all three channels. This is a screen model, not a paint mixer or a calibrated brightness meter.</p>',
  fields:{red:[0,100,100,5],green:[0,100,100,5],blue:[0,100,100,5]},
  inputs:['red','green','blue'].map(k=>({...knob(k,k[0].toUpperCase()+k.slice(1)+' light','%'),color:()=>({red:'#ff8686',green:'#68f692',blue:'#88afff'})[k]})),
  measure:s=>[s.red,s.green,s.blue],read:[['Red','%'],['Green','%'],['Blue','%']],
  equation:()=> 'Light = red + green + blue',
  view({c,dot,line,text,rect},s,r,t,locked,m){
    rect(28,23,742,313,'#000',12);
    const rgb=r.map(v=>Math.round(v*255/100));
    c.save();c.globalCompositeOperation='lighter';
    for(const [i,x,y] of [[0,241,132],[1,181,223],[2,301,223]]){
      const color='rgb('+rgb.map((v,j)=>j===i?v:0).join(',')+')';
      if(!locked)dot(x,y,102,color);
      else dot(x,y,102,'#0000','#42556a');
    }
    c.restore();
    const cols=['#ff6969','#57eb8c','#74aaff'];
    for(let i=0;i<3;i++){
      const y=106+i*60;
      text('RGB'[i],464,y+7,cols[i],23);line(499,y,706,y,'#485566',7);
      line(499,y,499+2.07*r[i],y,cols[i],7);
      dot(499+2.07*r[i],y,11,'#fff',cols[i]);
    }
    if(!locked){
      const code='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
      if(m.referenceRun){
        const pin=colors.measure(m.referenceRun.state).map(v=>Math.round(v*255/100));
        rect(437,269,41,35,'rgb('+pin.join(',')+')',5,'#ffcc77');
      }
      rect(486,269,41,35,code,5,'#8292ab');text(code,618,295,'#e6effc',25);
    }
  },
  mysteries:[
    predict('Yellow','Shine red and green light on the same spot. What do you see?',['Brown','Yellow','Purple'],1,{blue:0},{},()=> 'Red and green light make yellow. Paint behaves differently because it absorbs some of the incoming light.'),
    predict('White','What color do all three lights make at full power?',['White','Black','Gray'],0,{},{},()=> 'Full red, green and blue channels make white on a screen. Turn down all three together and you get gray.'),
    predict('Missing','Switch off red in a white mix. What remains?',['Magenta','Yellow','Cyan'],2,{},{red:0},()=> 'Green and blue combine to make cyan. Add red back and the center turns white.')
  ]
};
// Travel distances in cm from two point sources to the probe.
function ripple(s,x,y){
  const a=Math.hypot(x+s.gap/2,y),b=Math.hypot(x-s.gap/2,y);
  return [a,b,Math.abs(Math.cos(Math.PI*((a-b)/s.wave+s.flip/2)))*100];
}
let surface,key,real,imag;
function water(c,s,t){
  const id=[s.gap,s.wave,s.flip].join(),w=320,h=132;
  if(!surface){
    surface=document.createElement('canvas');surface.width=w;surface.height=h;
    real=new Float32Array(w*h);imag=new Float32Array(w*h);
  }
  if(key!==id){
    key=id;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const [a,b]=ripple(s,(i-160)/2,(j-66)/2),k=tau/s.wave,sign=s.flip?-1:1;
      real[j*w+i]=(Math.cos(a*k)+sign*Math.cos(b*k))*.5;
      imag[j*w+i]=(Math.sin(a*k)+sign*Math.sin(b*k))*.5;
    }
  }
  const ctx=surface.getContext('2d'),pic=ctx.createImageData(w,h),p=pic.data;
  const phase=tau*t*15/s.wave,cs=Math.cos(phase),sn=Math.sin(phase);
  for(let i=0;i<w*h;i++){
    const z=real[i]*cs+imag[i]*sn;
    p[i*4]=19+z*21+Math.max(0,z)**4*110;
    p[i*4+1]=95+z*75+Math.max(0,z)**3*74;p[i*4+2]=139+z*95;p[i*4+3]=255;
  }
  ctx.putImageData(pic,0,0);c.drawImage(surface,48,41,704,290.4);
}
const ripples={
  name:'Ripples',title:'Wave interference',color:'#64e1fe',dynamic:true,
  comparison:'The gold ring marks your first probe position. Move the white probe.',
  hint:'Move the white probe across the waves. Find a spot that stays still.',
  explanation:'<p>Two sources send ripples at 15 cm/s. Light bands are crests and dark bands are troughs. The probe reports maximum amplitude as a percentage of a perfect match. A crest and a trough can cancel completely.</p><p>We use equal amplitudes without fading or edge reflections. Flip one source to start it half a cycle later.</p>',
  fields:{x:[-70,70,12],y:[-26,26,15],gap:[10,90,48,2],wave:[6,40,16],flip:[0,1,0]},
  inputs:[knob('x','Probe left / right',' cm'),knob('y','Probe vertical position',' cm'),knob('gap','Source spacing',' cm'),knob('wave','Wavelength',' cm'),{key:'flip',label:'Flip one source',type:'toggle'}],
  measure:s=>ripple(s,s.x,s.y),read:[['Path A',' cm'],['Path B',' cm'],['Amplitude','%',1]],
  equation:s=>s.flip?'Cancellation at 0, λ, 2λ, …':'Cancellation at λ/2, 3λ/2, 5λ/2, …',
  view({c,line,dot,text,rect},s,r,t,locked,m){
    if(!locked)water(c,s,t);else rect(48,41,704,291,'#113450');
    const x=400+4.4*s.x,y=186.2+4.4*s.y;
    for(const k of [-1,1]){
      const a=400+2.2*s.gap*k;
      line(a,186,x,y,'#f4ffdccc',2,false,[6,6]);
      dot(a,186,13,'#082434','#ffd286');dot(a,186,6,'#ffc169');
      text(k===1?'B':'A',a,158,'#fff1c7',22);
    }
    if(m.referenceRun){
      const pin=m.referenceRun.state;
      c.lineWidth=3;c.strokeStyle='#ffcc77';c.beginPath();
      c.arc(400+4.4*pin.x,186.2+4.4*pin.y,21,0,tau);c.stroke();
    }
    dot(x,y,17,'#071d2c99','#fff');dot(x,y,5,'#fff');
    line(x-23,y,x-11,y,'#fff');line(x+11,y,x+23,y,'#fff');
  }
};
ripples.mysteries=[
  predict('Middle','Put the probe halfway between two matching sources. What happens?',['They cancel','They reinforce'],1,{x:0,y:0},{},()=> 'The paths are equal. Crests arrive together, so amplitude reaches 100%.'),
  predict('Flip','The paths are equal. Flip one source by half a cycle. What will the probe measure?',['Zero','Half','Maximum'],0,{x:0,y:15},{flip:1},()=> 'A crest now meets a trough at every instant. Look for the still line between the sources.'),
  predict('Detour','One path is 8 cm longer. Wavelength is 16 cm. With matching sources, do the waves add or cancel?',['Add','Cancel'],1,{x:4,y:0},{},()=> '8 cm is half a cycle. The longer route delays one wave just enough to cancel the other.')
];
export function createStations(factory){
  return [energy,spring,colors,ripples].map(factory);
}

// Challenges grade displayed readings. Previous challenge IDs remain unchanged.
export function missions(){
  const list=[];
  function addMission(lab,difficulty,title,keys,setup,goal,hint,tip,why,evaluate){
    list.push({lab,difficulty,title,keys:keys.split(' '),setup,goal,hints:[hint,tip],why,
      check(s,m){
        const [pass,feedback]=evaluate(s,m.reading);
        const note=lab===12?f(m.reading[0])+' m/s · '+f(m.reading[1])+' J':
          lab===13?f(m.reading[0])+' s · '+f(m.reading[1])+' N':
          lab===14?'RGB '+m.reading.join('/'):'Amplitude '+f(m.reading[2])+'%';
        return [pass,note,feedback];
      }});
  }
  function match(lab,difficulty,title,keys,setup,goal,index,target,unit,hint,tip,why,guard){
    addMission(lab,difficulty,title,keys,setup,goal,hint,tip,why,(s,r)=>{
      const issue=guard?.(s,r);
      if(issue)return [false,issue];
      const d=f(r[index])-target;
      return [Math.abs(d)<1e-6,f(Math.abs(d))+unit+(d<0?' below target. ':' above target. ')+hint];
    });
  }

  match(12,0,'Fast at the bottom','height',{},'Give the cart a top speed of 8.86 m/s on Earth.',0,8.86,' m/s','Higher starts give more speed.','Try a 4 m hill.','Each meter of drop adds energy. Twice the speed takes four times the height.');
  match(12,1,'A lighter load','mass',{height:5},'Keep a 5 m hill. Store exactly 981 J before the cart rolls.',1,981,' J','Mass changes energy, even when it does not change speed.','Each kg gives 49.05 J.','A 20 kg cart stores 981 J here. The heavy cart must give up more energy to stop.');
  match(12,1,'Low gravity','world',{height:8},'Take the 8 m coaster to a world where the cart reaches 5.09 m/s.',0,5.09,' m/s','Try a weaker gravitational pull.','Compare Mars with the Moon.','Weak gravity trades less height energy for motion on the same hill.');
  match(12,2,'Equal energy','mass height',{},'Pack 392.4 J into a ride starting no higher than 2 m.',1,392.4,' J','A shorter hill needs more mass.','Try 20 kg on a 2 m hill.','A low, heavy cart can store the same energy as a high, light one.',s=>s.height>2?'Start no higher than 2 m.':'');
  match(12,2,'Mars park','height world',{},'On Mars, reach a top speed of 6.09 m/s.',0,6.09,' m/s','The speed depends on gravity and the drop.','Try 5 m on Mars.','An identical hill on Earth gives a faster ride.',s=>s.world!==1?'Choose Mars first.':'');
  match(12,3,'Speed limit','mass height',{},'Store 588.6 J without going faster than 8 m/s on Earth.',1,588.6,' J','Choose a low hill, then adjust mass.','Try 3 m and 20 kg.','The height limits speed. The mass lets you tune energy independently.',(s,r)=>r[0]>8?'Too fast. Use a lower hill.':'');
  match(13,0,'Gentle pull','stretch',{},'Pull the block until the maximum force is 4 N.',1,4,' N','Force grows in proportion to stretch.','Try a 20 cm pull.','A 20 N/m spring pulls back with 4 N at 0.2 m.');
  match(13,1,'Slow bounce','mass',{},'Change only the mass. Make one cycle take 3.14 s.',0,3.14,' s','Heavier blocks cycle more slowly.','Test a 5 kg block.','Four times the mass would double the period.');
  match(13,1,'Speedy spring','k',{},'Find a spring that completes a cycle in 0.99 s with this 2 kg block.',0,.99,' s','Stiffer springs cycle faster.','Try four times the starting stiffness.','Quadrupling stiffness halves the cycle time.');
  match(13,2,'Narrow space','stretch k',{},'Produce a 9 N pull with no more than 10 cm of stretch.',1,9,' N','Choose a stiffer spring.','Try 90 N/m at 10 cm.','A stiff spring produces a large force even over a short distance.',s=>s.stretch>10?'Keep the pull at 10 cm or less.':'');
  match(13,2,'Half a meter','stretch mass',{k:25},'Keep the 25 N/m spring. Use a 50 cm pull and reach a top speed of 1.25 m/s.',2,1.25,' m/s','A lighter block moves faster.','Try a 4 kg block.','Spring energy becomes kinetic energy as the block passes through the middle.',s=>s.stretch!==50?'Use the full 50 cm pull first.':'');
  match(13,3,'Same rhythm','k mass',{},'Keep the 1.99 s cycle with a heavier block of at least 6 kg.',0,1.99,' s','Keep mass divided by stiffness the same.','Try a 6 kg block and 60 N/m.','Tripling both mass and stiffness brings the period right back.',s=>s.mass<6?'Pick a mass of 6 kg or more first.':'');
  const colors=[
    [0,'Lemon light','blue','Make pure yellow. Keep red and green at full power.',[100,100,0],'Remove the one light that turns yellow white.','Red and green light add to yellow.'],
    [0,'Cool cyan','red','Make cyan from full green and blue light.',[0,100,100],'Try switching red off.','White without red becomes cyan.'],
    [1,'Stage lights','red green blue','Make magenta by mixing two lights at full power.',[100,0,100],'Combine red with blue.','Magenta is a mixture. A single wavelength cannot produce it.'],
    [1,'Dim the screen','red green blue','Make neutral gray at half power on each channel.',[50,50,50],'Neutral means no channel wins.','Equal amounts of each channel keep a neutral shade.'],
    [2,'Orange sunset','red green blue','Make orange with red at full power, half as much green and no blue.',[100,50,0],'Use 50% green.','More red than green shifts yellow toward orange.'],
    [3,'Secret mix','red green blue','Blue is at full power. Green is half of blue. Red is half of green. Find the mix.',[25,50,100],'Work backward from blue.','The three channels form a ratio of 1 to 2 to 4.']
  ];
  for(const [level,title,keys,task,rgb,hint,why] of colors){
    addMission(14,level,title,keys,{},task,'Look at the spot where all three lights meet.',hint,why,(s,v)=>{
      const i=rgb.findIndex((n,i)=>n!==v[i]);
      return [i===-1,i<0?'':(v[i]>rgb[i]?'Turn down ':'Turn up ')+['red','green','blue'][i]+'. Watch the center.'];
    });
  }
  const quiet=(s,r)=>r[2]<.05;
  const loud=(s,r)=>r[2]>99.95;
  function wave(level,title,keys,setup,task,hint,tip,why,pass){
    addMission(15,level,title,keys,setup,task,hint,tip,why,(s,r)=>[pass(s,r),'The paths differ by '+f(Math.abs(r[0]-r[1]))+' cm. '+hint]);
  }
  wave(0,'Meeting point','x',{x:4,y:0},'Find the middle where both sources reach the probe together at 100%.','Try equal path lengths.','Put the probe at 0 cm.','With no delay, crests arrive together.',(s,r)=>s.x===0&&loud(s,r));
  wave(1,'Make it quiet','x',{x:0,y:0},'Find zero amplitude by moving sideways. The wavelength is 16 cm.','Look for an 8 cm difference.','Move 4 cm to either side.','A half-wavelength of extra travel puts a crest on a trough.',quiet);
  wave(1,'Reverse one wave','flip',{x:0},'Silence the center line without moving the probe.','Change when one wave starts.','Flip one source.','A half-cycle delay cancels the wave even on equal paths.',quiet);
  wave(2,'Tune the tank','wave',{x:5,y:0},'Choose a wavelength that cancels the waves at this fixed probe.','The delay should be half a wavelength.','Double the path difference of 10 cm.','Waves 20 cm long cancel across a 10 cm path difference.',quiet);
  wave(2,'Bright band','x y',{x:0,y:0},'Get 100% amplitude with a path difference of exactly 16 cm.','One full wavelength brings crests back together.','Stay on the horizontal axis and move 8 cm right.','A whole wavelength of extra travel restores the original phase.',(s,r)=>loud(s,r)&&f(Math.abs(r[0]-r[1]))===16);
  wave(3,'Far shore','gap wave',{x:62,y:0,gap:48,wave:16},'With the probe beyond both sources, get zero amplitude at a spacing of 60 cm or more.','Beyond both sources, the path difference equals their spacing.','Try 60 cm spacing and a 24 cm wavelength.','Two and a half wavelengths give the same cancellation as one half.',(s,r)=>s.gap>=60&&quiet(s,r));
  return list;
}
