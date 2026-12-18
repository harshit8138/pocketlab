// Levels use the same measurements as Free Play. Every result carries a notebook entry.
export const levels=['Easy','Medium','Hard','Expert'];
const light=0,circuit=1,reaction=2,flight=3;
const signed=n=>n>0?'+'+n:String(n);
function landing(s,sim,tolerance,extra=true,clue=''){
  const {range,peak}=sim.shot;
  const d=range-s.target,miss=Math.abs(d);
  const note=s.pitch+'° · '+s.speed+' m/s → '+range.toFixed(2)+' m, peak '+peak.toFixed(2)+' m';
  if(miss>tolerance)return [false,note,miss.toFixed(2)+' m '+(d<0?'short. ':'too far. ')+clue];
  return [extra,note,extra?'':clue];
}
function yieldTest(s,sim,min,condition=true,clue=''){
  const n=sim.reactions.length;
  const note=s.temp+' K · '+(s.conc/10).toFixed(1)+' M · '+(s.catalyst?'cat. on':'cat. off')+' → '+n+' C';
  return [condition&&n>=min,note,!condition?clue:'You made '+n+' C. You need '+(min-n)+' more in the same two seconds.'];
}
const current=a=>(a*1000).toFixed(2)+' mA';
function meter(s,sim){
  const {i1,i2,i}=sim.z;
  return sim.tripped?'Fuse open · 0 mA':s.mode===1?'LED 1 · '+current(i1)+' / LED 2 · '+current(i2):s.volts+' V · '+(s.r1+s.r2)+' Ω → '+current(i);
}
export const list=[
  {lab:flight,title:'Land by the flag',setup:{pitch:10,target:36},keys:['pitch'],
   goal:'On Earth, land within 1 m of the 36 m flag. Speed stays at 20 m/s.',
   hints:['Raise the angle toward 45° to fly farther.','Try 30°. Then adjust by one degree at a time.'],
   check:(s,m)=>landing(s,m,1,true,m.shot.range<35?'Move closer to 45° for a longer flight.':'Move away from 45° to shorten the flight.'),
   why:'The angle splits your speed between going up and going forward. Can a much steeper shot land here too?'},
  {lab:light,title:'Wake the sensor',setup:{material:1,angle:0},keys:['angle'],
   goal:'Send the laser through water to the gold sensor. Only the laser angle can move.',
   hints:['Negative angles tilt the beam up. Watch where it leaves the water.','Sweep slowly from −20° to −10°.'],
   check(s,{path:p}){return [p.hit&&p.events.length>=2,s.angle+'° → '+(p.hit?'active':'dark'),p.events.length?'The beam reached the prism. Follow the brightest ray out and adjust the angle.':'The beam missed the prism. Aim closer to horizontal.']},
   why:'Both faces bend the beam. Can you light the sensor again with the opposite sign on the dial?'},
  {lab:circuit,title:'Night light',setup:{mode:1},keys:['sw1','sw2'],
   goal:'Leave LED 2 glowing and turn off LED 1 using just the two switches.',
   hints:['Trace each route back to the battery.','Open the upper branch and keep the lower branch closed.'],
   check(s,m){return [!m.z.i1&&m.z.i2>0,meter(s,m),m.z.i1?'LED 1 still has a complete path. Which switch breaks that path?':'Both paths are open. LED 2 needs a way back to the battery.']},
   why:'Parallel branches have independent paths. In a series circuit, opening either switch would turn both lights off.'},
  {lab:reaction,title:'Cold start',setup:{temp:200},keys:['catalyst'],
   goal:'At 200 K, run a trial without a catalyst. Then make at least 8 gold C molecules in 2 seconds at the same temperature.',
   hints:['Keep a measurement with the catalyst off for comparison.','Turn the catalyst on for your second run. Look at the energy barrier.'],
   check(s,m,log){const base=log.find(r=>!r.s.catalyst);return yieldTest(s,m,8,!!base&&s.catalyst===1,s.catalyst?'Run once with the catalyst off to get a comparison.':'That’s your baseline. Now try the catalyst without adding heat.')},
   why:'The catalyst lowers the collision energy needed to react. More of the same cold particles can now form C.'},
  {lab:flight,title:'Lunar delivery',setup:{world:2,pitch:45,speed:10,target:200},keys:['speed'],
   goal:'Land within 8 m of the 200 m flag on the Moon. The launcher stays at 45°.',
   hints:['The Moon pulls down much more gently than Earth.','At 45°, range is speed squared divided by 1.62. Try a speed between 16 and 20 m/s.'],
   check:(s,m)=>landing(s,m,8,true,'Double the speed and the range grows fourfold.'),
   why:'Weak gravity gives the ball more time to travel. The same launch on Earth would cover about one sixth of the distance.'},
  {lab:light,title:'Unmarked prism',setup:{material:0},keys:['material'],
   goal:'A sample bends the beam to 25.3° at the first face. Find its material. Match the reading to one decimal place.',
   hints:['Watch the refraction angle below the bench as you swap samples.','A higher refractive index gives a smaller angle. Try the glasses.'],
   check(s,m,log,lab){const a=m.path.events[0].ref.toFixed(1);return [a==='25.3',lab.materialName(s.material)+' → '+a+'°','Try a '+(+a>25.3?'higher':'lower')+' refractive index. Look for n next to the selector.']},
   why:'Flint glass F2 matches this reading. The angle acts like a fingerprint here because the entry angle and color stayed fixed.'},
  {lab:circuit,title:'Tune the current',setup:{mode:0,r1:150,r2:150,volts:3},keys:['volts'],
   goal:'With two 150 Ω resistors in series, get exactly 30 mA through both LEDs.',
   hints:['The two resistances add. Increase the voltage to raise the current.','Multiply 0.030 A by 300 Ω to find the voltage.'],
   check(s,m){return [Math.abs(m.z.i-.03)<1e-8,meter(s,m),'The current is too '+(m.z.i<.03?'low. Raise':'high. Lower')+' the voltage and check the meter.']},
   why:'9 V divided by 300 Ω gives 0.030 A. Both LEDs carry that current because there’s only one path.'},
  {lab:reaction,title:'Crowded chamber',setup:{conc:2,temp:400},keys:['conc'],
   goal:'Make at least 14 C in 2 seconds at 400 K. You can change only the initial concentration.',
   hints:['Each C takes one A and one B. At 0.2 M there are only eight pairs.','Try 0.7 M. Compare how often particles meet.'],
   check:(s,m)=>yieldTest(s,m,14,s.conc*4>=14,'This sample has only '+s.conc*4+' pairs. Start with more particles.'),
   why:'A denser sample supplies more pairs and more chances to collide. One trial alone can’t tell you the average yield.'},
  {lab:flight,title:'The other arc',setup:{world:1,speed:20,pitch:45,target:83},ghost:25,keys:['pitch'],
   goal:'The dotted 25° shot landed at 83 m on Mars. Reach within 1 m of the same flag with an angle above 45°.',
   hints:['A higher arc buys time but gives up sideways speed.','Two angles that add to 90° travel equally far on level ground.'],
   check:(s,m)=>landing(s,m,1,s.pitch>45,s.pitch<=45?'Try a launch above 45°.':'Above 45°, steeper shots land closer.'),
   why:'25° and 65° swap the initial vertical and horizontal speeds. The product of those speeds sets the range.'},
  {lab:light,title:'Color switch',setup:{material:13,angle:-12,wave:650},keys:['wave'],
   goal:'Use dense flint glass as a switch. Record a dark sensor below 500 nm, then light it at 600 nm or above.',
   hints:['Check a violet beam first. Keep the angle fixed.','Record a trial at 420 nm. Then move to red and check again.'],
   check(s,m,log){const hit=m.path.hit,base=log.some(r=>r.s.wave<500&&!r.hit);return [base&&s.wave>=600&&hit,s.wave+' nm → '+(hit?'active':'dark'),base||s.wave<500&&!hit?'You have a dark reading. Test a longer wavelength of at least 600 nm.':'Record a dark reading below 500 nm first.']},
   why:'Glass bends violet and red by different amounts. The small shift at the prism is enough to move the beam across the sensor edge.'},
  {lab:circuit,title:'Balance the branches',setup:{mode:1,volts:9,r1:300,r2:600},keys:['r2'],
   goal:'Keep both parallel branches within 1 mA of each other at 9 V. Resistor 1 is fixed at 300 Ω.',
   hints:['Switch on X-Ray Math to see both currents. Each branch gets the same voltage.','Match the resistances to match the currents.'],
   check(s,m){return [!m.tripped&&Math.abs(m.z.i1-m.z.i2)<=.001,meter(s,m),m.tripped?'Increase resistance and reset the fuse.':'LED 2 draws '+(m.z.i2>m.z.i1?'more. Raise':'less. Lower')+' its resistance.']},
   why:'Equal resistances across equal voltages give equal currents. The battery supplies the sum of the two.'},
  {lab:reaction,title:'Heat limit',setup:{conc:6,temp:200},keys:['temp','catalyst'],
   goal:'Make at least 12 C in 2 seconds. The sample must stay at or below 400 K and at 0.6 M.',
   hints:['Try 400 K with the catalyst off. Keep the reading.','Use the catalyst at 400 K and compare.'],
   check:(s,m)=>yieldTest(s,m,12,s.temp<=400,'The sample is too hot. Can you lower the energy barrier instead?'),
   why:'Heat speeds particles up. The catalyst changes which collisions succeed. Those are two different ways to increase yield.'},
  {lab:flight,title:'Thread the gap',setup:{speed:20,pitch:45,target:60},keys:['pitch','speed'],
   goal:'Land within 1 m of the 60 m flag on Earth. Your peak must be between 9 and 11 m.',
   hints:['Speed increases both range and height. If you overshoot the height, flatten the arc.','Try 25 m/s and an angle a little below 40°.'],
   check(s,m){const h=m.shot.peak;return landing(s,m,1,h>=9&&h<=11,h>11?'The arc is too tall. Try a flatter launch.':h<9?'The peak is too low. Add upward speed.':'The height works. Fine-tune the range.')},
   why:'Height depends on upward speed alone. Range also depends on sideways speed. You had to tune both.'},
  {lab:light,title:'Around the corner',setup:{material:0,angle:0,ly:295,ax:241,ay:295,a:-20,bx:329,by:115,b:-5},keys:['selected','a','b'],
   goal:'Bounce the beam off both mirrors to light the sensor. Rotate A to reach B, then steer with B. The prism contains air.',
   hints:['Aim A first. The reflected beam turns twice as far as the mirror.','Set A to −32°. Try B between −30° and −20°.'],
   check(s,m){const p=m.path;return [p.hit&&p.bounces===2,'A '+signed(s.a)+'° · B '+signed(s.b)+'° → '+(p.hit?'active':'dark'),p.segments.length<3?'The first reflection missed B. Turn A a few degrees.':'The beam reaches B. Keep A still and rotate B toward the sensor.']},
   why:'Each reflection preserves the angle from the mirror’s normal. A small change at A moves the spot on B a long way.'},
  {lab:circuit,title:'Just below the fuse',setup:{mode:1,volts:12,r1:300,r2:400},keys:['r1','r2'],
   goal:'At 12 V, draw 140–150 mA total. LED 1 must carry twice LED 2’s current, within 2 mA. Keep the fuse intact.',
   hints:['Aim for about 96 mA and 48 mA. If the fuse trips, raise resistance before resetting it.','Try 125 Ω on branch 1. A branch with twice the resistance draws half the current.'],
   check(s,m){const {i,i1,i2}=m.z,good=i>=.14-1e-9&&i<=.15+1e-9;return [good&&Math.abs(i1-2*i2)<=.002,meter(s,m),m.tripped?'The fuse opened. Raise the resistance, then reset the fuse.':!good?'Total '+current(i)+'. '+(i<.14?'Lower resistance to draw more.':'Raise resistance to protect the fuse.'):'Total is in range. LED 1 needs '+(i1>2*i2?'less':'more')+' current to reach the 2∶1 ratio.']},
   why:'Branch currents add at the fuse. Drawing twice the current takes half the resistance at the same voltage.'},
  {lab:reaction,title:'Limited supplies',setup:{conc:10,temp:300,catalyst:1},keys:['conc','temp'],
   goal:'Make at least 18 C in 2 seconds using at most 0.7 M and 400 K. The catalyst is already on.',
   hints:['Meet both limits first. Compare two temperatures at the same concentration.','Try 0.7 M at 400 K. The same starting positions make repeated trials comparable.'],
   check:(s,m)=>yieldTest(s,m,18,s.conc<=7&&s.temp<=400,s.conc>7?'Too much material. Reduce to 0.7 M or less.':'Stay at or below 400 K. Try a denser sample.'),
   why:'With a catalyst, 0.7 M at 400 K is enough in this model. Could a cooler sample also work? Test it before deciding.'}
];
