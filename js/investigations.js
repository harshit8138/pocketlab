// IDs are appended after the original 16 so links and completed work survive updates.
export function build(labs){
  const tasks=[];
  const add=(lab,difficulty,title,keys,setup,goal,hints,why,check)=>tasks.push({
    lab,difficulty,title,keys:keys.split(' '),setup,goal,hints,why,check
  });
  const val=n=>Number(n.toFixed(3));
  function target(lab,difficulty,title,keys,setup,goal,index,aim,tol,less,more,hint,why,guard){
    const [label,unit,places=2]=labs[lab].read[index];
    add(lab,difficulty,title,keys,setup,goal,[less+' '+more,hint],why,(s,m)=>{
      const v=Number(m.reading[index].toFixed(places));
      const note=label+' '+v+unit;
      const problem=guard?.(s,m.reading);
      if(problem)return [false,note,problem];
      const delta=v-aim;
      return [Math.abs(delta)<=tol+1e-8,note,val(Math.abs(delta))+unit+(delta<0?' below':' above')+' the target. '+(delta<0?less:more)];
    });
  }
  target(4,0,'One second','length',{},'Make one full swing last 1.00 s, within 0.02 s.',0,1,.02,
    'Lengthen the string to slow the swing.','Shorten it to speed up.','Try a quarter of a meter.','A quarter of the length gives half the swing time. A full swing returns to its starting side.');
  target(4,1,'The lunar clock','length',{world:2},'On the Moon, get back to a 2.00 s swing, within 0.04 s.',0,2,.04,
    'A longer string adds time.','A shorter one takes time off.','Try between 15 and 18 cm.','The Moon’s weak gravity makes a pendulum slow. A much shorter string brings the tick back.');
  target(4,2,'Metronome','length mass',{},'Tune the pendulum to 45 full swings a minute, within 0.5. Does a bigger bob help?',1,45,.5,
    'A shorter string gives more swings.','A longer one gives fewer.','Set the length near 44 cm and try both mass extremes.','Only length changed your tempo. This is why a pendulum clock has a screw to raise or lower its bob.');
  target(4,3,'Mars stopwatch','world length',{},'Get 15 swings per minute, within 0.1, on Mars. You’ll need a different string.',1,15,.1,
    'Move the bob closer to the pivot.','Move it farther away.','Pick Mars and try a length near 150 cm.','Four seconds per swing makes fifteen swings per minute. On Earth that would take a string nearly four meters long.',s=>s.world!==1?'Choose Mars first. Gravity sets the clock speed.':'');

  target(5,0,'Tiny strongman','b',{},'Balance 6 N at 4 cm using only a 3 N pull on the right. Get net torque to zero.',2,0,0,
    'Slide the right pull outward.','Move it inward.','The right arm must be twice as long as the left.','Moving farther from the pivot lets a smaller pull balance a larger one.');
  target(5,1,'Door handle','left',{a:10},'Use a 10 cm handle to make exactly 70 N·cm on the left.',0,70,0,
    'Pull harder.','Ease off.','Divide 70 by 10.','A handle near the hinges would take much more force to make the same turn.');
  target(5,2,'One notch ahead','right b',{left:5,a:7},'Make the right side win by exactly 1 N·cm. The left gives 35 N·cm.',2,1,0,
    'Increase the right force or arm.','Reduce one of them.','Find two factors of 36. Try a 6 cm arm.','A tiny difference can decide which way a seesaw tips, even with two big loads.');
  target(5,3,'Broken crane','left a',{right:8,b:9},'Balance the 72 N·cm load on the right. The left arm can extend no farther than 4 cm.',2,0,0,
    'Ease off the left pull.','Reduce the rightward imbalance by pulling harder on the left.','At 4 cm, divide 72 by 4 to get the force.','The short arm needed 18 N to balance just 8 N on the long arm.',s=>s.a>4?'The damaged arm cannot extend past 4 cm.':'');

  target(6,0,'Half a boat','mass',{volume:800},'Load an 800 mL boat in water until exactly 50% is under the surface.',1,50,0,
    'Add cargo to sit lower.','Remove cargo to rise.','Half the hull displaces 400 mL of water.','A 400 g boat pushes aside 400 g of water. The empty space inside the hull helps it float.');
  target(6,1,'Submarine','volume',{mass:600,volume:800},'Make a 600 g submarine hang below the surface in water without sinking. Match density to 1.000 g/mL.',0,1,0,
    'Shrink the box to raise its density.','Expand it to reduce density.','Give every gram one mL.','When the water it displaces weighs as much as the submarine, it can hover.');
  target(6,2,'Mystery sea','liquid',{volume:1000,mass:700},'A 700 g capsule with a volume of 1,000 mL floats exactly halfway under. Find the liquid.',1,50,0,
    'A less dense liquid makes it sit lower.','A denser liquid makes it rise.','The liquid needs 1.4 grams per mL.','The capsule needs to push aside only 500 mL of syrup to support 700 g.');
  target(6,3,'Oil rescue','volume mass',{liquid:0,mass:900},'Keep at least 720 g afloat in oil with 75% of the hull under, within 0.1 percentage point.',1,75,.1,
    'Add mass or shrink the hull.','Expand the hull or lighten it.','Try 720 g in a 1,200 mL box.','At 75% submerged the box pushes away 0.6 g of oil per mL of hull. The spare volume keeps the top dry.',s=>s.mass<720?'Keep the full 720 g payload or more.':'');

  target(7,0,'Tune by ear','b',{},'Make the pulses disappear. Match the 440 Hz tone and play the pair.',0,0,0,
    'Matching notes stay in step.','Bring the frequencies closer.','Set B to 440 Hz.','There is still sound at zero beats. The two tones now stay in step.');
  target(7,1,'Heartbeat','b',{a:300,b:309},'Tune the pair to pulse twice per second. Can you find a second answer?',0,2,0,
    'Move the notes farther apart.','Bring the notes closer.','Try 2 Hz above or below 300 Hz.','Both 298 and 302 Hz work. Your ears detect the size of the gap.');
  target(7,2,'A meter of sound','a',{},'In air, make the wavelength of tone A exactly 1.000 m.',1,1,0,
    'Lower the frequency to stretch each wave.','Raise it to pack more cycles into each meter.','The wave travels 343 meters every second.','343 cycles in 343 meters means each wave takes up one meter.');
  target(7,3,'Underwater duet','a b medium',{},'In water, set wavelength A to exactly 2 m and make the pair beat 4 times a second.',0,4,0,
    'Separate the tones a little.','Reduce the gap.','Set A to 740 Hz and B four hertz higher or lower.','The water sets wavelength through speed. The difference between the tones sets the beats.',(s,r)=>s.medium!==1?'Choose water first.':r[1]!==2?'A has wavelength '+val(r[1])+' m. Divide 1,480 by the target length.':'');

  target(8,0,'Bicycle pump','volume',{},'Compress the gas until pressure doubles from 124.7 to 249.4 kPa, within 0.1.',0,249.4,.1,
    'Shrink the space.','Give the gas more space.','Try 5 L.','Same gas, half the room. Wall hits are more frequent so pressure doubles.');
  target(8,1,'Hot air','temp',{},'At 10 L, heat the sample to reach 187.1 kPa, within 0.2.',0,187.1,.2,
    'Add heat.','Cool the gas.','Try 1.5 times the initial 300 K.','The temperature and pressure both rose by half because the container volume stayed fixed.');
  target(8,2,'Fill the cylinder','amount',{volume:12},'Put enough gas in 12 L at 300 K to reach 166.3 kPa, within 0.1.',0,166.3,.1,
    'Add more gas.','Take gas out.','Try 0.8 mol.','At fixed size and temperature, twice as many particles make twice the pressure.');
  target(8,3,'Keep the lid on','volume temp',{},'Reach at least 500 K without changing the original 124.7 kPa by more than 0.1.',0,124.7,.1,
    'Increase kelvin or reduce volume.','Expand the gas.','Try doubling both 300 K and 10 L.','Keeping the ratio of temperature to volume fixed cancels the pressure change.',s=>s.temp<500?'The gas is still below 500 K. Increase the temperature first.':'');

  target(9,0,'Warm bath','ma',{},'Mix 80°C and 20°C water to get exactly 50°C. Cup B holds 200 g.',0,50,0,
    'Add hot water.','Use less hot water.','Use equal masses for a temperature halfway between.','Equal amounts of the same liquid meet at the midpoint.');
  target(9,1,'Chilled drink','b',{ma:100,mb:300,a:50},'Cool 100 g at 50°C to 20°C by adding 300 g from cup B. Set its temperature.',0,20,0,
    'Warm B slightly.','Make B colder.','The bigger sample warms 10°C while the smaller one cools 30°C.','The larger cup needs only a third as much temperature change to absorb the heat.');
  target(9,2,'Heat courier','a',{ma:100,mb:100,b:20},'Transfer exactly 8.36 kJ from A to B. Both cups have 100 g. B starts at 20°C.',2,8.36,0,
    'Open a bigger temperature gap.','Bring the temperatures closer.','Try A at 60°C.','100 g of water gaining 20°C absorbs 8,360 joules. The other cup loses the same amount.');
  target(9,3,'Exact recipe','ma mb',{},'Make exactly 600 g at 35°C using 80°C and 20°C water.',0,35,0,
    'Swap some cold water for hot.','Swap some hot water for cold.','Keep one quarter of the total hot.','A quarter of the water was hot, so the mixture moved a quarter of the way from 20°C to 80°C.',(s,r)=>r[1]!==600?'Total is '+r[1]+' g. Make it 600 g first.':'');

  target(10,0,'Low flyby','radius',{},'Fly at an altitude between 6,300 and 6,440 km above Earth.',2,6370,70,
    'Raise the orbital radius.','Move the orbit inward.','Radius includes the planet itself. Try 2 Earth radii.','Two Earth radii from the center is one Earth radius above the surface.');
  target(10,1,'TV satellite','radius',{},'Make one lap in about an Earth day. Get within 0.25 hours of 24 h.',0,24,.25,
    'Move farther out to take longer.','Move inward for a shorter trip.','Try 6.6 Earth radii.','This is close to a synchronous orbit. Staying over one place also requires the right direction and an equatorial orbit.');
  target(10,2,'Fast planet','mass sat',{},'Keep a radius of 3 Earth radii and get to 9.13 km/s within 0.02. Which mass matters?',1,9.13,.02,
    'Increase the planet mass.','Use a lighter planet.','Try a planet four times as massive as Earth.','Only the planet’s mass changes circular speed in this model. A heavier satellite also takes more force to turn.');
  target(10,3,'Twice as far','mass radius',{},'At exactly 6 Earth radii, recover the original speed of 4.57 km/s within 0.02.',1,4.57,.02,
    'Make the planet heavier.','Reduce its mass.','Double the radius and the planet mass together.','Speed depends on mass divided by radius. The same speed on a circle twice as wide takes twice as long.',s=>s.radius!==60?'Set the orbit radius to 6 first.':'');

  target(11,0,'Giant mouse','gap',{},'Make a 10 cm cutout cast a 30 cm shadow. Move only the screen.',0,30,0,
    'Move the screen away from the object.','Move it closer.','The lamp is 40 cm away. The screen needs to be 120 cm from the lamp.','Light spreads in straight lines. Three times the total distance gives three times the height.');
  target(11,1,'Mini projector','lamp',{gap:60},'Get exactly 4× magnification without moving the screen or the object.',1,4,0,
    'Bring the lamp closer.','Pull it back.','Try 20 cm from the object.','A nearby point lamp spreads a much wider shadow because the same object blocks a bigger angle.');
  target(11,2,'Secret cutout','size',{lamp:30,gap:60},'Find the height of a missing puppet that cast a 42 cm shadow at 3× magnification.',0,42,0,
    'Try a taller puppet.','Try a shorter puppet.','Divide 42 by three.','A 14 cm puppet and a 42 cm shadow have the same size ratio as the lamp distances.');
  target(11,3,'Tiny stage','lamp gap',{},'Fit the whole stage into exactly 75 cm and make a 50 cm shadow from a 10 cm object.',0,50,0,
    'Slide the object toward the lamp.','Slide it toward the screen.','Use 15 cm before the object and the remaining distance after it.','The lamp-to-object gap is one fifth of the full distance, so the image is five times as tall.',(s,r)=>r[2]!==75?'The stage measures '+r[2]+' cm. The two gaps must add to 75.':'');
  // A comparison only counts once the learner has recorded both observations.
  function pair(id,title,key,setup,x,y,goal,tip,why,read){
    add(id,2,title,key,setup,goal,['Record the first setting with the test button. Change only one variable.',tip],why,
      (s,m,log)=>{
        const prior=log.find(e=>e.s[key]===x);
        return [!!prior&&s[key]===y,read(s,m),s[key]===x||prior?'First trial recorded. '+tip:'Take the first reading before the comparison.'];
      });
  }
  pair(0,'Red and violet','wave',{material:13,wave:550},700,400,'Use dense flint glass. Record the refraction angle at 700 nm, then at 400 nm. Which ray bends more?','Set violet to 400 nm. Watch the angle inside the prism.','Violet makes a smaller angle with the normal. A real rainbow also depends on colors bending by different amounts.',(s,m)=>s.wave+' nm · '+num(m.path.events[0].ref)+'°');
  pair(1,'Power bill','volts',{mode:0,r1:100,r2:100},6,12,'Record the power of a 200 Ω circuit at 6 V and then 12 V. Will the power just double?','Check again at 12 V.','Power rose from 0.18 to 0.72 W. Doubling voltage also doubled current. Their product quadrupled.',(s,m)=>s.volts+' V · '+num(m.z.p)+' W');
  pair(2,'Indicator trick','ph',{},2,12,'Run identical trials at pH 2 and then pH 12. Does the product count follow the color change?','Try the blue end at pH 12. Compare the gold count.','The count is identical. Here pH changes the indicator only. In a real reaction pH can matter.',(s,m)=>'pH '+s.ph+' · '+m.reactions.length+' C');
  pair(3,'Peak versus range','pitch',{pitch:20},45,80,'Launch at 45° and then 80°. Which flight goes higher and which lands farther away?','Launch at 80° and compare the arcs.','At 80° nearly all the speed goes upward. The ball stays up longer but covers less ground.',(s,m)=>s.pitch+'° · '+num(m.shot.range)+' m, peak '+num(m.shot.peak)+' m');
  pair(4,'Gravity survey','world',{world:1},0,2,'Keep a 1 m string. Time it on Earth, then the Moon. Where does the bob swing more slowly?','Choose the Moon without shortening the string.','The Moon’s weaker gravity takes longer to bring the bob back. The time grows by about 2.46 times.',(s,m)=>['Earth','Mars','Moon'][s.world]+' · '+num(m.reading[0])+' s');
  pair(5,'Swap the winner','a',{left:4,right:7,b:4},3,9,'Keep a 4 N pull on the left. Check it at 3 cm and then 9 cm against 7 N at 4 cm. Can the weaker side win?','Move the 4 N pull to 9 cm.','The left torque went from 12 to 36 N·cm. The other side stayed at 28. The longer arm changed the winner.',(s,m)=>s.a+' cm · net '+m.reading[2]+' N·cm');
  pair(6,'Displacement test','volume',{mass:500},600,1200,'Float a 500 g box at 600 mL, then expand it to 1,200 mL. Watch the displaced water.','Now double the volume to 1,200 mL.','Both boxes displace 500 mL. A larger floating hull changes the submerged fraction, but the weight to support stays the same.',(s,m)=>s.volume+' mL · displaced '+num(m.reading[2])+' mL');
  pair(7,'Two sides of a note','b',{},435,445,'Play B at 435 Hz, record the beat rate, then repeat at 445 Hz. A stays at 440 Hz.','Move B to 445 Hz. Listen for pulses.','Both tones give five beats per second. A beat count tells you the gap, but it cannot tell you which note is higher.',(s,m)=>s.b+' Hz · '+m.reading[0]+' beats/s');
  pair(8,'A hidden constant','volume',{},4,16,'Read pressure × volume at 4 L and 16 L. Can you change it by moving the piston alone?','Set the volume to 16 L.','The product stays at 1,247.1 J. Pressure fell to one quarter as volume quadrupled.',(s,m)=>s.volume+' L · '+num(m.reading[0])+' kPa · '+num(m.reading[2])+' J');
  pair(9,'Reverse the flow','a',{b:50,ma:100,mb:100,a:50},20,80,'Hold B at 50°C. Test A at 20°C, then 80°C. How much heat moves in each direction?','Choose 80°C for A.','The same 6.27 kJ moves in opposite directions. The temperature gap is 30°C both times.',(s,m)=>s.a+'°C · '+num(m.reading[2])+' kJ '+(s.a>s.b?'A to B':s.a<s.b?'B to A':''));
  pair(10,'Kepler’s puzzle','radius',{},20,80,'Record the orbit time at 2 Earth radii and then at 8. Is the trip four times longer?','Set radius to 8 Earth radii.','The path is four times as long and speed halves. One lap takes eight times as long.',(s,m)=>s.radius/10+' R · '+num(m.reading[0])+' hours');
  pair(11,'A second screen','gap',{lamp:30},30,90,'Keep the lamp 30 cm from the object. Measure shadows at screen gaps of 30 cm and 90 cm.','Move the screen to a 90 cm gap.','Tripling the gap only doubled the shadow. The full light path went from 60 to 120 cm.',(s,m)=>s.gap+' cm gap · '+num(m.reading[0])+' cm shadow');

  function num(n){return Number(n.toFixed(2))}
  // Each target is generated from a legal setting. The solver accepts every matching result.
  const presets=[
    ['Prism detective','material','refraction angle','°',[1,2,3,4,5,6,7,8,9,10,11,12,13],{material:0},(s,m)=>m.path.events[0].ref,'Higher index means a smaller angle.','Compare the readings to two decimals.','At fixed color and incidence, the angle reveals the refractive index.'],
    ['Unknown resistor','r1','current',' mA',range(50,600,10),{mode:0,r1:800,r2:100,volts:10},(s,m)=>m.z.i*1000,'More resistance reduces current.','Divide 10 V by the current in amperes. Subtract 100 Ω for the fixed resistor.','The meter reveals the sum of both resistances.'],
    ['Find the sample','conc','C after 2 seconds','',range(3,10,1),{conc:1,temp:400,catalyst:1},(s,m)=>m.reactions.length,'More pairs give more chances to react.','Try a sample near 0.6 M and compare.','Different particle counts can give the same yield. A result alone need not reveal how it was made.'],
    ['Lunar rangefinder','speed','landing distance',' m',range(8,34,1),{pitch:45,speed:5,world:2},(s,m)=>m.shot.range,'Push faster to fly farther.','Multiply the distance by 1.62 and take the square root.','On the Moon at 45°, speed squared divided by gravity gives range.'],
    ['Repair a clock','length','swing time',' s',range(15,280,5),{length:10},(s,m)=>m.reading[0],'Lengthen the string for a slower clock.','Try 100 cm for about two seconds. Then compare.','The time is proportional to the square root of the length.'],
    ['Crane calibration','right','right torque',' N·cm',range(2,20,1),{b:7,right:1},(s,m)=>m.reading[1],'Every extra newton adds seven units of torque.','Divide the target by 7 cm.','The same lever converts force into torque at a constant ratio.'],
    ['Mark the waterline','mass','submerged fraction','%',range(100,950,10),{volume:1000,mass:50},(s,m)=>m.reading[1],'Adding mass lowers the hull.','Ten grams gives one percent here.','Every extra gram displaces one more mL of water until the box is fully underwater.'],
    ['Tune the pulse','b','beat rate',' Hz',range(441,456,1),{b:440},(s,m)=>m.reading[0],'Widen the gap to speed up the pulses.','Add the desired beats to 440 Hz.','The same pulse also occurs on the other side of 440 Hz.'],
    ['Pressure lock','temp','pressure',' kPa',range(150,600,10),{temp:100},(s,m)=>m.reading[0],'Hotter gas produces higher pressure.','At 300 K this cylinder reads 124.71 kPa. Scale from there.','Here each 10 K step adds about 4.16 kPa.'],
    ['Thermometer puzzle','a','mixture temperature','°C',range(20,95,1),{ma:100,mb:100,a:5},(s,m)=>m.reading[0],'Cup B is always at 20°C.','Double the target, then subtract 20.','Equal water masses put the answer exactly halfway between the start temperatures.'],
    ['Satellite dispatch','radius','orbit time',' h',range(15,110,1),{radius:11},(s,m)=>m.reading[0],'Wider orbits take longer.','Try radius 4 for about 11 hours. Then move in small steps.','A satellite farther out travels a longer path at a lower speed.'],
    ['Projection booth','gap','shadow height',' cm',range(10,100,5),{gap:5,lamp:20},(s,m)=>m.reading[0],'Move the screen back for a bigger shadow.','Subtract 10 from the height and double the result.','Each 2 cm step away from the object adds 1 cm to this shadow.']
  ];
  function range(a,b,step){return Array.from({length:1+(b-a)/step},(_,i)=>a+i*step)}
  for(const [lab,[title,key,label,unit,values,setup,read,h1,h2,why]] of presets.entries()){
    const model=labs[lab];
    const defaults=Object.fromEntries(Object.entries(model.fields).map(([k,f])=>[k,f[2]]));
    const silent={tone(){},award(){},reduced:true};
    function simulate(value){
      const s={...defaults,...setup,[key]:value},m=model.create(s);
      if(lab===3)model.launch(s,m,silent);
      if(lab===2)for(let j=0;j<240;j++)model.update(s,m,1/120,silent);
      else model.update(s,m,0,silent);
      return num(read(s,m));
    }
    const base=simulate(setup[key]);
    const targets=[...new Set(values.map(simulate))].filter(v=>v!==base);
    function make(variant){
      const aim=targets[variant];
      const start=lab===3?{...setup,target:Math.round(aim)}:setup;
      return {lab,title,difficulty:1,keys:[key],setup:start,variant,count:targets.length,make,
        goal:'Match the '+label+' of '+aim+unit+'. Use the trial notes for an exact match.',
        hints:[h1,h2],why,
        check(s,m){
          const v=num(read(s,m)),diff=v-aim;
          return [v===aim,label+' '+v+unit,num(Math.abs(diff))+unit+(diff>0?' too high. ':' too low. ')+h1];
        }
      };
    }
    tasks.push(make(Math.floor(targets.length/2)));
  }
  return tasks;
}
