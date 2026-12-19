// Each instrument uses one model for the drawing, meters, predictions and challenges.
const tau=2*Math.PI;
const bodies=['Earth','Mars','Moon'], g=[9.81,3.71,1.62];
const gravity={key:'world',label:'Gravity',type:'select',options:bodies.map((w,i)=>w+' · '+g[i]+' m/s²')};
const knob=(key,label,unit)=>({key,label,unit});
const num=(x,d=2)=>Number(x.toFixed(d))+'';
function question(name,question,answers,result,setup,change,why){
  return {name,question,answers,setup,run(s){Object.assign(s,change)},
    observe(s,m){return [result,why(m.reading)]}};
}
function station(data){
  const {measure,view,inputs,read}=data;
  return {...data,deck:data.name+' settings',hintIcon:'scan',keys:'Adjust the controls to compare the readings.',
    metrics:read.map(([label],i)=>[label,['wave','target','angle'][i],[data.color,'#f7c669','#6ee6cc'][i]]),
    controls(s,sim){
      const groups=inputs.map(x=>[x]);
      if(data.listen)groups.push([{type:'action',text:()=>'Play both tones · 2 s',action:api=>data.listen(s,api)}]);
      return groups;
    },
    create(s){return {time:0,reading:measure(s)}},
    update(s,m,dt){m.time+=dt;m.reading=measure(s)},
    draw(c,s,m,lens,t,locked){
      const r=measure(s);
      const art=drawing(c,data.color);
      view(art,s,r,t&&!locked?m.time:0,locked);
      if(!locked&&lens)art.text(data.equation(s,r),400,354,data.color,22);
      return read.map(([label,unit,d=2],i)=>locked?'—':num(r[i],d)+unit);
    }
  };
}
function drawing(c,accent){
  const white='#edf7fc',grey='#8ba2b4';
  function path(points,col=grey,width=2,fill=false,dash=[]){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.setLineDash(dash);
    if(fill){c.fillStyle=col;c.fill()}else{c.lineWidth=width;c.strokeStyle=col;c.stroke()}
    c.setLineDash([]);
  }
  function line(x,y,u,v,...args){path([[x,y],[u,v]],...args)}
  function rect(x,y,w,h,col,r=4,border){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=2;c.stroke()}
  }
  function dot(x,y,r,col,border){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=2;c.stroke()}
  }
  function ball(x,y,r,col){
    const shine=c.createRadialGradient(x-r*.34,y-r*.42,r*.03,x,y,r);
    shine.addColorStop(0,white);shine.addColorStop(.4,col);shine.addColorStop(1,'#122534');
    dot(x,y,r,shine,col);
  }
  function text(str,x,y,col=white,size=22,align='center'){
    c.font='600 '+size+'px monospace';c.fillStyle=col;c.textAlign=align;c.fillText(str,x,y);
  }
  function ticks(x,y,w,n){
    for(let j=0;j<=n;j++)line(x+j*w/n,y,x+j*w/n,y+(j%5?6:13),grey,1.5);
  }
  return {c,accent,white,grey,path,line,rect,dot,ball,text,ticks};
}

const pendulum=station({
  name:'Pendulum',title:'Pendulum clock',color:'#ffc978',
  hint:'One complete swing goes out and back.',
  explanation:'<p>A longer string gives a slower swing. We use a small angle, a light string and no friction. The period is the time to return to the same point moving in the same direction. The bob’s mass cancels from the formula.</p>',
  fields:{length:[10,300,100],mass:[10,500,100,10],world:[0,2,0]},
  inputs:[knob('length','String length',' cm'),knob('mass','Bob mass',' g'),gravity],
  measure(s){const t=tau*Math.sqrt(s.length/100/g[s.world]);return [t,60/t,g[s.world]]},
  read:[['Time per swing',' s',3],['Swings / min','',1],['Gravity',' m/s²']],
  equation:()=> 'T = 2π √(length / gravity)',
  view({c,line,rect,ball,dot,text,accent,grey},s,[period],t,locked){
    const len=58+188*s.length/300,a=.21*Math.cos(tau*t/period);
    const x=326+len*Math.sin(a),y=58+len*Math.cos(a);
    rect(205,41,242,17,'#546675');rect(212,42,225,3,'#b0c6d6');
    line(326,56,326,321,grey,2,false,[4,6]);
    c.beginPath();c.arc(326,58,len,Math.PI/2-.21,Math.PI/2+.21);
    c.strokeStyle='#7e99b0';c.lineWidth=2;c.stroke();
    line(326,58,x,y,'#d1e2ef',3);dot(326,56,6,accent);ball(x,y,13+Math.sqrt(s.mass)*.68,accent);
    text(s.length+' cm',205,105,accent);text(s.mass+' g',202,144);text(bodies[s.world],204,184,grey);
    dot(606,173,83,'#101e29','#496479');
    for(let i=0;i<40;i++){
      const a=tau*i/40,p=i%5?70:63;
      line(606+p*Math.sin(a),173-p*Math.cos(a),606+76*Math.sin(a),173-76*Math.cos(a),grey,i%5?1:3);
    }
    const u=locked?0:tau*t/period;
    line(606,173,606+59*Math.sin(u),173-59*Math.cos(u),accent,4);dot(606,173,6,accent);text('1 swing',606,294);
  },
  mysteries:[
    question('Mass','Swap a 50 g bob for a 500 g one. How does the swing time change?',['Shorter','Same','Longer'],1,{mass:50},{mass:500},r=>'Both take '+num(r[0],3)+' s. A heavier bob feels more pull, but it also takes more force to accelerate.'),
    question('Length','Take a 50 cm string and make it four times as long. How long does a swing take?',['Twice as long','Four times as long','No change'],0,{length:50},{length:200},r=>'The time doubles to '+num(r[0])+' s. Swing time follows the square root of length.'),
    question('Moon','Take a pendulum clock from Earth to the Moon. Will it keep Earth time?',['Runs fast','Keeps time','Runs slow'],2,{},{world:2},r=>'Each swing takes '+num(r[0])+' s instead of about 2 s. The Moon’s weaker pull takes longer to bring the bob back.')
  ]
});

const lever=station({
  name:'Levers',title:'Balance & torque',color:'#7ce5be',
  hint:'Compare the turning effects on either side of the pivot.',
  explanation:'<p>Torque measures how hard a force turns something. Multiply weight by distance from the pivot. Here the lever is weightless and the loads hang from fixed marks. The beam shows the direction of tipping at a stop, not how fast it falls.</p>',
  fields:{left:[1,20,6],a:[1,10,4],right:[1,20,3],b:[1,10,5]},
  inputs:[knob('left','Left force',' N'),knob('a','Left arm',' cm'),knob('right','Right force',' N'),knob('b','Right arm',' cm')],
  measure(s){const l=s.left*s.a,r=s.right*s.b;return [l,r,r-l]},
  read:[['Left torque',' N·cm'],['Right torque',' N·cm'],['Net to right',' N·cm']],
  equation:s=>s.left+' × '+s.a+'   vs   '+s.right+' × '+s.b+'   N·cm',
  view({c,rect,path,dot,line,text,accent},s,r,t,locked){
    const a=locked?0:Math.sign(r[2])*.14;
    path([[330,277],[400,149],[470,277]],'#557087',0,true);
    rect(308,275,184,14,'#829cae');c.save();c.translate(400,148);c.rotate(a);
    rect(-314,-13,628,26,'#d2a365');rect(-312,-12,624,4,'#ffe5a7');
    for(let i=-10;i<=10;i++)dot(i*30,0,4,'#392d27');
    c.restore();dot(400,148,13,'#1c2a37','#ddd');
    for(const [arm,force,col] of [[-s.a,s.left,accent],[s.b,s.right,'#ffc66e']]){
      const x=400+arm*30*Math.cos(a),y=148+arm*30*Math.sin(a);
      line(x,y,x,y+42,col,3);dot(x,y,6,col);const w=42+force;
      rect(x-w/2,y+37,w,23+force*1.55,col,5);
      const tx=x+Math.sign(arm)*24;
      text(force+' N',tx,y+117,col);text(Math.abs(arm)+' cm',tx,y-35,col);
    }
    if(!locked)text(r[2]===0?'Balanced':r[2]>0?'Right tips down':'Left tips down',400,318);
  },
  mysteries:[
    question('Seesaw','Can a 3 N toy balance a 6 N toy placed 4 cm from the pivot?',['Yes','Never'],0,{},{b:8},r=>'Both sides make '+r[0]+' N·cm. Half the force works at twice the distance.'),
    question('Pivot','Both pulls are 5 N. Move the right one closer to the pivot. Which side falls?',['Right','Left','Neither'],1,{left:5,right:5,a:6,b:6},{b:2},r=>'The left makes '+r[0]+' N·cm and the right only '+r[1]+'. The longer arm wins.'),
    question('Undo','Double a force and halve its arm. What happens to its torque?',['Doubles','Halves','Stays the same'],2,{right:6,b:4},{right:12,b:2},r=>'The two changes cancel. Both products are '+r[0]+' N·cm.')
  ]
});

const float=station({
  name:'Buoyancy',title:'Float or sink?',color:'#67d4ff',
  hint:'Watch the waterline on the sealed box.',
  explanation:'<p>Floating objects displace their own mass of liquid. The mass here includes the box and everything inside it. We change its outside volume without letting water in. At matching density it stays suspended. We ignore waves and surface tension.</p>',
  fields:{mass:[50,1500,450,10],volume:[100,1500,750,10],liquid:[0,3,1]},
  inputs:[knob('mass','Total mass',' g'),knob('volume','Box volume',' mL'),{key:'liquid',label:'Tank liquid',type:'select',options:['Oil · 0.80 g/mL','Water · 1.00 g/mL','Brine · 1.20 g/mL','Syrup · 1.40 g/mL']}],
  measure(s){const density=s.mass/s.volume,ratio=density/(.8+.2*s.liquid);return [density,Math.min(1,ratio)*100,Math.min(1,ratio)*s.volume]},
  read:[['Density',' g/mL',3],['Submerged','%',1],['Displaced',' mL',1]],
  equation:()=> 'Submerged fraction = density ratio, up to 1',
  view({rect,line,text,accent,grey},s,[d,p],t,locked){
    const w=Math.cbrt(s.volume)*12,h=.7*w,level=139;
    const col=['#ecc552','#59c5ff','#81ebe1','#eb925e'][s.liquid];
    const diff=d-(.8+.2*s.liquid);
    const y=locked?71:diff>1e-8?307-h:Math.abs(diff)<1e-8?221-h/2:level-h*(1-p/100);
    rect(130,48,409,267,'#101e28',12,'#6f96ae');
    rect(334-w/2,y,w,h,'#d89d56',6,'#ffe4ae');
    rect(334-w/2+7,y+6,w-14,h-12,'#694228');
    text(s.mass+' g',334,y+h/2+7,'#fff2d2',19);
    rect(135,level,399,170,col+'42',5);line(135,level,534,level,col,3);
    for(let i=0;i<15;i++)line(136,73+16*i,i%5?152:174,73+16*i,grey);
    text(['Oil','Water','Brine','Syrup'][s.liquid],650,138,col,25);
    text(s.volume+' mL',650,181);
    if(!locked)text(diff>1e-8?'Sinks':Math.abs(diff)<1e-8?'Suspended':'Floats',650,234,accent,24);
  },
  mysteries:[
    question('Ship','Which floats in water, a 100 g metal piece of 20 mL or a sealed 900 g hull of 1,200 mL?',['Metal piece','Hull','Both'],1,{mass:900,volume:1200},{},r=>'The hull floats with '+r[1]+'% under water. Its average density is 0.75 g/mL. The small piece packs 5 g into every mL.'),
    question('Salt','Swap fresh water for dense brine. What happens to the same floating box?',['Rises','Sinks lower','No change'],0,{},{liquid:2},r=>'Only '+num(r[1])+'% stays under. Each mL of brine supports more mass.'),
    question('Cargo','Double the cargo so total mass rises from 450 to 900 g. Does the 750 mL box still float?',['Yes','No'],1,{},{mass:900},r=>'Its density reaches '+r[0]+' g/mL. Even fully submerged, it cannot push aside 900 g of water.')
  ]
});

const waves=station({
  name:'Sound',title:'Sound & beats',color:'#ec9cca',
  hint:'Use Play both tones to hear the pulses. Start at low volume.',
  explanation:'<p>Two steady notes close in frequency alternately reinforce and cancel. Their frequency difference gives the beat rate. The trace shows 1 second of the combined amplitude envelope. The speed of sound is approximated as 343 m/s in air and 1,480 m/s in water. Audio plays only on request, through your device.</p>',
  fields:{a:[200,800,440],b:[200,800,443],medium:[0,1,0]},
  inputs:[knob('a','Tone A',' Hz'),knob('b','Tone B',' Hz'),{key:'medium',type:'select',label:'Medium',options:['Air','Water']}],
  measure(s){return [Math.abs(s.a-s.b),(s.medium?1480:343)/s.a,(s.medium?1480:343)]},
  read:[['Beat rate',' Hz'],['Wavelength A',' m',3],['Wave speed',' m/s']],
  equation:()=> 'Beat rate = |A − B|     λ = speed / A',
  listen(s,api){api.playPair(s.a,s.b)},
  view({rect,line,text,path,accent,grey},s,[beats],t,locked){
    rect(66,69,668,230,'#0b1520',9,'#394d5f');
    for(let i=0;i<11;i++)line(100+60*i,97,100+60*i,268,'#253745');
    line(100,183,700,183,grey,1);
    if(!locked){
      for(const sign of [1,-1]){
        const p=[];
        for(let j=0;j<=1200;j++){
          const u=j/1200;
          p.push([100+u*600,183+sign*73*Math.abs(Math.cos(Math.PI*beats*u))]);
        }
        path(p,accent,beats>60?1:3);
      }
      const x=100+600*(t%1);line(x,92,x,275,'#fdd583',3);
    }
    text(s.a+' Hz + '+s.b+' Hz',400,54,accent);text('0 s',99,326);text('1 s',699,326);
    text('Amplitude envelope',400,326,grey,20);
  },
  mysteries:[
    question('Pulse','Play 440 Hz and 443 Hz together. How many pulses per second?',['3','6','883'],0,{},{},r=>'The frequencies slip past each other '+r[0]+' times each second. Play both tones to hear it.'),
    question('Unison','Tune 443 Hz down to exactly 440 Hz. What happens to the pulses?',['Faster','They stop','Louder pulses'],1,{},{b:440},r=>'With no frequency difference there are '+r[0]+' beats per second. The tone itself keeps going.'),
    question('Water','The source still vibrates at 440 Hz under water. What changes?',['Frequency rises','Waves get longer','Nothing'],1,{},{medium:1},r=>'Sound moves faster in water. Each cycle now spans '+num(r[1])+' m, up from 0.78 m in air.')
  ]
});

const gas=station({
  name:'Gas',title:'Gas under pressure',color:'#a8c1ff',
  hint:'Change one control and compare the pressure gauge.',
  explanation:'<p>In this ideal gas, pressure depends on how often particles hit the walls and how hard they hit. The gauge uses PV = nRT with R = 8.314 kPa·L/(mol·K). Dots stand for large groups of particles. Their speeds are illustrative. The simulation ignores real gas attractions and phase changes.</p>',
  fields:{volume:[1,20,10],temp:[100,600,300,10],amount:[1,10,5]},
  inputs:[knob('volume','Gas volume',' L'),knob('temp','Temperature',' K'),{key:'amount',label:'Amount of gas',format:v=>(v/10).toFixed(1)+' mol'}],
  measure(s){const n=s.amount/10,p=n*8.314*s.temp/s.volume;return [p,n,p*s.volume]},
  read:[['Pressure',' kPa',1],['Gas',' mol',1],['P × V',' J',1]],
  equation:()=> 'P = nRT / V',
  view({c,rect,line,dot,text,accent,grey},s,[p],t,locked){
    rect(87,83,433,209,'#0c1722',9,'#657f99');
    const w=30+17*s.volume;
    rect(97,93,w,189,'#1a3045');
    rect(97+w,91,18,193,'#96a6bd');rect(115+w,179,412-w,17,'#586b83');rect(115+w,179,412-w,4,'#c0d2e3');
    for(let i=0;i<s.amount*7;i++){
      function bounce(k,d){return d*Math.abs(((i*k+t*Math.sqrt(s.temp/300)*(1.3+Math.sin(i+k))*.54)%2)-1)}
      dot(104+bounce(1.41,w-14),100+bounce(.783,173),4,accent);
    }
    text(s.volume+' L',284,67,accent);
    dot(650,182,87,'#0f1b28','#617688');
    for(let j=0;j<=20;j++){
      const a=Math.PI*(.75+j*.075),u=Math.cos(a),v=Math.sin(a);
      line(650+u*64,182+v*64,650+u*75,182+v*75,j<16?grey:'#ff987e',3);
    }
    if(!locked){
      const a=Math.PI*(.75+1.5*Math.log1p(p)/Math.log(5001));
      line(650,182,650+64*Math.cos(a),182+64*Math.sin(a),'#ffbe72',4);dot(650,182,7,accent);
      text(num(p,1),650,232,accent);
    }
    text('kPa · log',650,300,grey,18);
  },
  mysteries:[
    question('Squeeze','At the same temperature, halve the volume. What happens to pressure?',['Halves','Doubles','Stays the same'],1,{},{volume:5},r=>'Pressure doubles to '+num(r[0],1)+' kPa. The particles reach the walls more often.'),
    question('Heat','Keep the volume fixed and heat from 300 K to 600 K. What happens to pressure?',['Doubles','Triples','Halves'],0,{},{temp:600},r=>'Pressure is proportional to absolute temperature here. Doubling kelvin doubles pressure to '+num(r[0],1)+' kPa.'),
    question('Trade','Double both temperature and volume at once. What happens to pressure?',['Rises','Falls','No change'],2,{},{temp:600,volume:20},r=>'Faster particles and more space balance out. Pressure stays at '+num(r[0],1)+' kPa.')
  ]
});

const heat=station({
  name:'Heat',title:'Mixing water',color:'#ff9b79',
  hint:'Compare the two cups with the final mixture.',
  explanation:'<p>Mix two amounts of water without losing heat to the cups or the room. The final temperature is a weighted average. Moving 1 gram of water by 1 °C takes about 4.18 joules. The heat reading is the magnitude exchanged between samples.</p>',
  fields:{a:[5,95,80],b:[5,95,20],ma:[50,500,100,10],mb:[50,500,200,10]},
  inputs:[knob('a','Cup A temperature',' °C'),knob('ma','Water in A',' g'),knob('b','Cup B temperature',' °C'),knob('mb','Water in B',' g')],
  measure(s){const total=s.ma+s.mb,t=(s.a*s.ma+s.b*s.mb)/total;return [t,total,Math.abs(s.a-t)*s.ma*4.18/1000]},
  read:[['Final temp.',' °C'],['Water',' g'],['Heat moved',' kJ']],
  equation:()=> 'T = (m₁T₁ + m₂T₂) / (m₁ + m₂)',
  view({rect,text,line,grey},s,[t,m],time,locked){
    function beaker(x,w,mass,temp,title){
      const level=mass*170/(w<200?500:1000);
      const col='hsl('+(218-2.15*temp)+' 78% 62%)';
      rect(x-w/2,84,w,207,'#152633',9,'#8eaabe');
      if(temp!==null){
        rect(x-w/2+6,284-level,w-12,level,col,4);
        text(num(temp,1)+'°C',x,65,col,25);
      }else text('?',x,175);
      for(let i=0;i<9;i++)line(x-w/2,112+i*19,x-w/2+(i%2?13:26),112+i*19,'#cfe9ff');
      text(title+' '+mass+' g',x,320,grey,20);
    }
    beaker(118,148,s.ma,s.a,'A');beaker(333,148,s.mb,s.b,'B');beaker(631,255,m,locked?null:t,'Mix');
    text('+',223,195,grey,30);text('=',454,195,grey,30);
  },
  mysteries:[
    question('Splash','Mix 100 g at 80°C with 200 g at 20°C. Which is the final temperature?',['40°C','50°C','60°C'],0,{},{},r=>'It settles at '+r[0]+'°C. Twice as much cold water gives the cold cup twice the influence.'),
    question('Refill','Double both amounts but keep their temperatures. What happens to the final temperature?',['Doubles','Same','Halves'],1,{},{ma:200,mb:400},r=>'The ratio stays 1 to 2, so the mixture is still '+r[0]+'°C. Twice as much heat moves.'),
    question('Heat flow','Mix two unequal amounts of water at the same temperature. How much heat flows between them overall?',['More from A','More from B','None'],2,{a:45,b:45},{},r=>'The temperature difference is zero, so net heat transfer is '+r[2]+' kJ.')
  ]
});

const orbit=station({
  name:'Orbit',title:'Satellite orbits',color:'#baa7ff',
  hint:'The moving dot marks a satellite. One lap is one orbit.',
  explanation:'<p>These are circular orbits around a spherical body. Radius starts at its center and uses Earth radii of 6,371 km. The body has Earth’s size and adjustable mass. We neglect air drag and other bodies. Playback compresses hours into seconds. The dashed ring is a reference orbit at 3 Earth radii.</p>',
  fields:{radius:[11,120,30],mass:[1,40,10],sat:[10,1000,100,10]},
  inputs:[{key:'radius',label:'Orbit radius',format:v=>(v/10).toFixed(1)+' R⊕'},{key:'mass',label:'Planet mass',format:v=>(v/10).toFixed(1)+' Earths'},knob('sat','Satellite mass',' kg')],
  measure(s){const r=6371*s.radius/10,mu=398600.44*s.mass/10,v=Math.sqrt(mu/r);return [tau*r/v/3600,v,r-6371]},
  read:[['Orbit time',' h'],['Speed',' km/s'],['Altitude',' km',0]],
  equation:()=> 'v = √(GM/r)     T = 2πr/v',
  view({c,line,ball,dot,rect,text,grey,accent},s,[period],t,locked){
    for(let j=0;j<86;j++)dot(42+(j*177.7)%725,53+(j*89.3)%262,j%7===0?1.9:.85,'#bdcdea');
    const cx=310,cy=188,r=141/Math.max(3,s.radius/10),R=r*s.radius/10;
    for(const d of [3*r,R]){
      c.beginPath();c.arc(cx,cy,d,0,tau);c.setLineDash(d===R?[]:[6,6]);c.strokeStyle=d===R?accent:'#50627c';c.lineWidth=2;c.stroke();c.setLineDash([]);
    }
    ball(cx,cy,r,'#448bd4');
    c.save();c.translate(cx,cy);c.rotate(locked?0:tau*t/Math.max(.9,period*.6));
    line(0,0,R,0,'#dae6ff77',1.5);c.translate(R,0);
    rect(-9,-23,18,46,'#3455a6',2,'#94c6ef');
    for(let i=-2;i<=2;i++)line(-8,i*8,8,i*8,'#87aadc',1);
    rect(-11,-7,22,14,'#e7d79d');c.restore();
    text('Planet mass',614,112,grey);text(s.mass/10+' × Earth',614,148,accent,26);
    text('Orbit radius',614,214,grey);text(s.radius/10+' × Earth',614,250,accent,26);
  },
  mysteries:[
    question('Higher','Move a satellite from 3 to 6 Earth radii. How does its orbital speed change?',['Slower','Faster','Same'],0,{},{radius:60},r=>'Farther out, the pull is weaker. A circular orbit needs only '+num(r[1])+' km/s instead of 4.57.'),
    question('Cargo','Replace a 100 kg satellite with a 1,000 kg one at the same radius. What happens to its orbit time?',['Longer','Shorter','Same'],2,{},{sat:1000},r=>'It still takes '+num(r[0])+' hours. A heavier satellite feels more gravity but needs proportionally more force to turn.'),
    question('Planet','Quadruple the central mass at the same orbital radius. How long does one lap take?',['Twice as long','Half as long','A quarter'],1,{},{mass:40},r=>'Circular speed doubles, so the same path takes half the time, '+num(r[0])+' hours.')
  ]
});

const shadow=station({
  name:'Shadows',title:'Shadow theater',color:'#f2cf73',
  hint:'Follow the two rays from the lamp to the screen.',
  explanation:'<p>A point lamp shines past an opaque object onto a parallel screen. The two triangles formed by the rays have the same shape. The drawing fits the screen height into the frame. A real wide lamp gives a fuzzy edge called a penumbra.</p>',
  fields:{lamp:[10,100,40,5],gap:[5,100,60,5],size:[2,20,10]},
  inputs:[knob('lamp','Lamp to object',' cm'),knob('gap','Object to screen',' cm'),knob('size','Object height',' cm')],
  measure(s){const factor=1+s.gap/s.lamp;return [s.size*factor,factor,s.gap+s.lamp]},
  read:[['Shadow',' cm'],['Magnification','×'],['Total distance',' cm']],
  equation:()=> 'Shadow / object = total / lamp distance',
  view({rect,line,text,path,dot,grey,accent},s,[height,mag],t,locked){
    const left=76,right=708,x=left+(right-left)/mag,h=Math.min(112,5*height),o=h/mag;
    rect(right,57,13,262,'#d5e0e7');
    path([[left,188],[right,60],[right,316]],'#ffe29c28',0,true);
    if(!locked){
      path([[x,188-o],[right,188-h],[right,188+h],[x,188+o]],'#070f18',0,true);
      for(const sign of [1,-1])line(left,188,right,188+sign*h,accent,2);
      rect(right,188-h,13,h*2,'#27303c',0);
    }
    rect(x-6,188-o,12,2*o,'#e9986c',3);
    dot(left,188,32,'#ffce5b26');dot(left,188,16,accent);dot(left,188,9,'#fffbd7');
    text(s.size+' cm',x,53,'#ffa879');
    text(s.lamp+' cm',Math.max(92,(left+x)/2),325,grey);
    text(s.gap+' cm',Math.min(700,(x+right)/2),325,grey);
  },
  mysteries:[
    question('Nearer','Slide the object toward the lamp while the screen stays still. What happens to its shadow?',['Shrinks','Grows','Same'],1,{},{lamp:20,gap:80},r=>'The shadow doubles to '+r[0]+' cm. Near the light, the object blocks a wider fan of rays.'),
    question('Scale','Double both distances. How will the shadow change?',['Same size','Twice as tall','Half as tall'],0,{lamp:20,gap:30},{lamp:40,gap:60},r=>'The ratio is still '+r[1]+', so a 10 cm object still casts a '+r[0]+' cm shadow.'),
    question('Screen','Place the screen as far behind the object as the lamp is in front. What is the magnification?',['1×','3×','2×'],2,{},{gap:40},r=>'Light travels twice the lamp-to-object distance to reach the screen, making a '+r[1]+'× image.')
  ]
});
export const labs=[pendulum,lever,float,waves,gas,heat,orbit,shadow];
