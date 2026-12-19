// A shaded sphere, drawn locally. The coastline and cloud patterns are illustrative.
const tau=Math.PI*2;
let globe,stars;
function rand(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function texture(){
  if(globe)return globe;
  const side=540;
  globe=document.createElement('canvas');globe.width=globe.height=side;
  const ctx=globe.getContext('2d'),image=ctx.createImageData(side,side);
  const rng=rand(8304),lattice=Float32Array.from({length:65536},rng);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y);
    let u=x-i,v=y-j;
    u*=u*(3-2*u);v*=v*(3-2*v);
    const a=(i+256*j)&65535,b=(a+256)&65535;
    return (lattice[a]*(1-u)+lattice[a+1&65535]*u)*(1-v)+(lattice[b]*(1-u)+lattice[b+1&65535]*u)*v;
  }
  function fb(x,y){
    let n=0;
    for(let a=.52;a>.006;a*=.51){
      n+=noise(x,y)*a;
      const X=x*1.82+y*.92;
      y=y*1.82-x*.92+32;x=X+14;
    }
    return n;
  }
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const u=(x+.5)/side*2-1,v=(y+.5)/side*2-1;
    if(u*u+v*v>1)continue;
    const z=Math.sqrt(1-u*u-v*v),lon=Math.atan2(u,.8*z-.6*v),lat=Math.asin(Math.min(1,.8*v+.6*z));
    const h=fb(lon*2.25+17,lat*2.7-1.7);
    const weather=fb(lon*4.8+1,lat*9+3*Math.sin(lon*3+lat*4)+2*h);
    const ice=Math.min(1,Math.max(0,(Math.abs(lat)+.35*h-1.3)*10));
    const cloud=Math.max(ice,Math.min(1,Math.max(0,(weather-.50)*4.3)));
    const day=Math.max(0,Math.min(1,-.63*u-.7*v+.36*z+.08));
    const edge=Math.pow(1-z,3);
    const land=h>.572;
    const light=.055+.945*Math.sqrt(day);
    const r=land?65+Math.max(0,(h-.62)*580):9+20*h;
    const g=land?121+45*h:60+50*h,b=land?99:126+110*h;
    const lights=land&&day===0&&h<.68&&rng()>.985?1:0;
    const off=4*(y*side+x);
    image.data[off]=light*(r*(1-cloud)+246*cloud)+edge*62+lights*215;
    image.data[off+1]=light*(g*(1-cloud)+252*cloud)+edge*145+lights*154;
    image.data[off+2]=light*(b*(1-cloud)+255*cloud)+edge*220+12+lights*60;
    image.data[off+3]=Math.min(255,(1-Math.hypot(u,v))*side*127.5);
  }
  ctx.putImageData(image,0,0);return globe;
}
function sky(c){
  if(!stars){
    stars=document.createElement('canvas');stars.width=1400;stars.height=800;
    const g=stars.getContext('2d'),roll=rand(118);
    g.fillStyle='#080e1c';g.fillRect(0,0,1400,800);
    for(let i=0;i<48;i++){
      const x=roll()*1400,y=530-x*.29+270*roll(),r=140+roll()*300;
      const p=g.createRadialGradient(x,y,0,x,y,r);
      p.addColorStop(0,i%3?'#2a749914':'#8f68dd1c');p.addColorStop(1,'#10234200');
      g.fillStyle=p;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<1100;i++){
      const x=roll()*1400,y=roll()*800,r=.35+roll()**5*1.65;
      g.globalAlpha=.18+.8*roll();g.fillStyle=i%6?'#d5e3ff':'#ffe0ae';
      g.beginPath();g.arc(x,y,r,0,tau);g.fill();
      if(i%86===0){g.fillRect(x-4,y-.4,8,.8);g.fillRect(x-.4,y-4,.8,8)}
    }
  }
  c.drawImage(stars,-500,-300,1800,1000);
}
function earth(c,x,y,r){
  c.save();
  c.shadowColor='#46affc';c.shadowBlur=r*.26;
  c.fillStyle='#589bfa';c.beginPath();c.arc(x,y,r*.999,0,tau);c.fill();c.shadowBlur=0;
  c.drawImage(texture(),x-r,y-r,2*r,2*r);c.restore();
}
function satellite(c,x,y,a,size=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
  function box(x,y,w,h,bg){c.fillStyle=bg;c.fillRect(x,y,w,h)}
  box(-50,-2,100,4,'#b6c4dc');
  for(const k of [-1,1]){
    c.save();c.scale(k,1);
    box(18,-15,45,30,'#c0dffc');box(19,-14,43,28,'#2b569e');
    for(let i=1;i<8;i++)box(18+i*5.55,-14,.75,28,'#72a1df');
    box(19,-1,43,1,'#d4e6ff');box(19,7,43,1,'#72a1df');box(19,-8,43,1,'#72a1df');
    box(39,-15,2,30,'#c9dcfc');
    c.restore();
  }
  box(-13,-16,26,32,'#ecc66d');box(-12,-15,22,8,'#fff2c7');box(7,-7,6,23,'#b88132');
  box(-10,16,20,5,'#53687f');box(-2,-28,4,13,'#d2e6f7');
  c.fillStyle='#ebf2f9';c.beginPath();c.arc(0,-30,12,0,Math.PI);c.fill();
  box(-2,-32,4,5,'#ff9e45');box(-6,-3,12,12,'#354b61');box(-3,0,6,6,'#91dbfa');
  c.restore();
}
// Project an inclined circular orbit. Radius and Earth share one length scale.
export function orbitR(radius){return 101+1.48*(radius-11)}
function orbitPoint(d,angle){
  const x=d*Math.cos(angle),y=.59*d*Math.sin(angle);
  return [307+x*.96377+y*.26673,191-x*.26673+y*.96377];
}
export function radiusAt(x,y,pinned=0){
  x-=307;y-=191;
  const d=Math.hypot(.96377*x-.26673*y,(.26673*x+.96377*y)/.59);
  if(pinned&&d<=orbitR(pinned))return d*pinned/orbitR(pinned);
  return 11+(d-101)/1.48;
}
export function paint(c,s,m,lens,t,locked,measure){
  const readings=measure(s),[period,speed,alt]=readings;
  sky(c);
  const ref=m.referenceRun,radius=s.radius,angle=m.angle??.38;
  const outer=Math.max(radius,ref?.state.radius||0);
  const scale=orbitR(outer)/outer,r=radius*scale;
  const [x,y]=orbitPoint(r,angle);
  function ring(from,to,color,width,dash=[],distance=r){
    c.save();c.translate(307,191);c.rotate(-.27);
    c.setLineDash(dash);c.lineWidth=width;c.strokeStyle=color;
    c.beginPath();c.ellipse(0,0,distance,distance*.59,0,from,to);c.stroke();c.restore();
  }
  function half(far){
    if(ref){
      const d=scale*ref.state.radius;
      ring(far?Math.PI:0,far?tau:Math.PI,far?'#ffcc7799':'#ffcc77',3,[6,5],d);
      if((Math.sin(ref.angle)<0)===far){
        const [px,py]=orbitPoint(d,ref.angle);
        c.fillStyle='#ffcc77';c.strokeStyle='#241e12';c.lineWidth=2;
        c.beginPath();c.arc(px,py,9,0,tau);c.fill();c.stroke();
      }
    }
    ring(far?Math.PI:0,far?tau:Math.PI,far?'#8daadaad':'#b9daf9',2,far?[6,6]:[]);
    if((Math.sin(angle)<0)===far){
      for(let i=0;i<22;i++)ring(angle-.048*(i+1),angle-.048*i,'rgba(100,255,223,'+(.88-i*.039)+')',4);
      satellite(c,x,y,-.42,Math.min(.70,.43+r*.0017));
    }
  }
  half(true);earth(c,307,191,r*10/radius);half(false);
  function label(str,x,y,col,size){
    c.font='600 '+size+'px monospace';c.fillStyle=col;c.textAlign='left';c.fillText(str,x,y);
  }
  if(!locked&&lens){
    const [nx,ny]=orbitPoint(r,angle+.01),norm=Math.hypot(nx-x,ny-y);
    const vx=(nx-x)/norm,vy=(ny-y)/norm;
    function vector(dx,dy,col){
      c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
      c.fillStyle=col;c.fillRect(0,-2,62,4);c.beginPath();c.moveTo(60,-8);c.lineTo(75,0);c.lineTo(60,8);c.fill();c.restore();
    }
    vector(vx,vy,'#68f7c9');vector(307-x,191-y,'#ffb960');
    label('Speed',601,106,'#68f7c9',22);label('Gravity',601,140,'#ffb960',22);
    label('v = √(GM/r)',602,209,'#d2dfff',21);label('T = 2πr/v',602,244,'#d2dfff',21);
  }else{
    label('Planet mass',585,105,'#a9bcd0',20);
    label(s.mass/10+' × Earth',585,136,'#f6f8ff',25);
    label('Orbit radius',585,204,'#a9bcd0',20);
    label(s.radius/10+' × Earth',585,235,'#c2c3ff',25);
  }
  if(ref)label('Pin '+ref.period.toFixed(2)+' h',585,303,'#ffcc77',23);
  if(locked)return ['—','—','—'];
  return [period.toFixed(2)+' h',speed.toFixed(2)+' km/s',Math.round(alt)+' km'];
}

// Close-up of a short pass above the limb for the library's live exhibit.
export function flyby(c,altitude,time){
  sky(c);
  earth(c,424,546,382);
  const h=115-(altitude-11)*.26,dx=Math.sin(time*.23)*54;
  c.save();c.translate(400,h);c.rotate(-.13);
  c.lineWidth=1.6;c.setLineDash([8,9]);c.strokeStyle='#a3e3ffbd';
  c.beginPath();c.arc(0,510,510,Math.PI,2*Math.PI);c.stroke();
  satellite(c,dx,510-Math.sqrt(510*510-dx*dx),-.22+dx/510,1.27);
  c.restore();
}
