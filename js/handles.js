// All pointer coordinates are in bench units. Slider limits and steps apply to drags too.
export function guidance(i,keys){
  const hints=[
    'Drag the laser dial to aim. Move the prism or a mirror.',
    'Tap the switches on the circuit. Tap the fuse to reset it.',
    'Slide up or down in the chamber to change temperature.',
    'Drag near the launcher to aim. Release to launch in Free Play.',
    'Drag the bob up or down to change the length.',
    'Drag a weight along the beam to move it.',
    'Drag the box down to add cargo or up to remove it.',
    'Slide across the graph to tune the gap between notes.',
    'Push the piston left to squeeze the gas.',
    'Drag the water level in either cup to change the amount.',
    'Drag the orbit in or out. Pin readings to race two satellites.',
    'Drag the cutout to move it between the lamp and screen.',
    'Drag the cart up either side of the track, then release it.',
    'Pull the block to either side and release it.',
    'Drag the three lamp controls to mix light.',
    'Drag the probe across the tank. Compare the two path lengths.'
  ];
  if(!keys)return hints[i];
  const supported=[['angle'],['sw1','sw2'],['temp'],['pitch'],['length'],['a','b'],['mass'],['b'],['volume'],['ma','mb'],['radius'],['gap','lamp'],['height'],['stretch'],['red','green','blue'],['x','y']];
  if(!supported[i].some(k=>keys.includes(k)))return '';
  if(i===0)return 'Drag the laser dial to aim through the prism.';
  if(i===1)return 'Tap a switch to open or close the path.';
  if(i===3)return 'Drag near the launcher to set your angle.';
  return hints[i];
}
export function pick(i,s,x,y,can,space){
  if(x<0||x>800||y<0||y>400)return;
  const accepts=k=>can(k)?k:null;
  switch(i){
    case 2:if(x<477&&y>45&&y<342)return accepts('temp');break;
    case 3:if(x<252&&y>100)return accepts('pitch');break;
    case 4:if(Math.abs(x-326)<115&&y>60)return accepts('length');break;
    case 5:if(y>70&&y<310)return accepts(x<400?'a':'b');break;
    case 6:if(x>125&&x<550)return accepts('mass');break;
    case 7:if(x>65&&x<735&&y<300)return accepts('b');break;
    case 8:if(x>80&&x<545&&y>70&&y<320)return accepts('volume');break;
    case 9:if(x<410&&x>40&&y>70&&y<305&&Math.abs(x-226)>27)return accepts(x<226?'ma':'mb');break;
    case 10:if(space.radiusAt(x,y)<155)return accepts('radius');break;
    case 11:if(x>=65&&x<=730)return accepts('lamp')||accepts('gap');break;
    case 12:if(x<=560&&y>=53)return accepts('height');break;
    case 13:if(y>46&&y<190)return accepts('stretch');break;
    case 14:if(x>=456&&x<757&&y>76&&y<256)return accepts(['red','green','blue'][Math.floor((y-76)/60)]);break;
    case 15:if(x>=38&&x<=762&&y>32&&y<339&&(can('x')||can('y')))return 'probe';break;
  }
}
export function move(i,d,x,y,sim,set,space){
  const {target:k,start:s,origin:[ox,oy]}=d;
  switch(i){
    case 2:set(k,s.temp+(oy-y)*2.5);break;
    case 3:set(k,Math.atan2(319-y,x-57)*180/Math.PI);break;
    case 4:set(k,(Math.hypot(x-326,y-58)-58)*300/188);sim.time=0;break;
    case 5:set(k,(k==='a'?400-x:x-400)/30);break;
    case 6:set(k,s.mass+(y-oy)*5);break;
    case 7:set(k,s.b+(x-ox)/8);break;
    case 8:set(k,(x-136)/17);break;
    case 9:set(k,(284-y)*500/170);break;
    case 10:{
      set(k,space.radiusAt(x,y,sim.referenceRun?.state.radius));
      const u=x-307,v=y-191;
      sim.angle=Math.atan2((.26673*u+.96377*v)/.59,.96377*u-.26673*v);
      break;
    }
    case 11:{
      const ratio=Math.min(.98,Math.max(.03,(x-76)/632));
      if(k==='lamp'&&set('gap',(s.lamp+s.gap)*(1-ratio)))set(k,s.lamp+s.gap-d.current.gap);
      else set(k,k==='lamp'?s.gap*ratio/(1-ratio):s.lamp*(1-ratio)/ratio);
      break;
    }
    case 12:sim.side=x<292?-1:1;set(k,10*(1-Math.cos(Math.atan2(x-292,Math.max(1,y-67)))));break;
    case 13:sim.side=x<414?-1:1;set(k,Math.abs(x-414)/5);break;
    case 14:set(k,(x-499)/2.07);break;
    case 15:set('x',(x-400)/4.4);set('y',(y-186.2)/4.4);break;
  }
}
