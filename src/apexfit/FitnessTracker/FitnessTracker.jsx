import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLS } from '../hooks/useLS.js';
import './FitnessTracker.css';

/* ─── EXERCISE DATA ─── */
const EXERCISES = [
  // ── BEGINNER (Beginner Friendly) ──
  { name:'Standard Push-Ups',      cat:'Beginner', calPerSet:8,  sets:3, reps:12, img:'/training_section_images/Standard Push-Ups.png', muscle:'Chest · Triceps · Shoulders', difficulty:'Beginner', equipment:'None', steps:['Get into a high plank — hands slightly wider than shoulders.','Keep body in a straight line: head to heels, core tight.','Lower chest to 1 inch off the floor, elbows 45° from body.','Exhale and push explosively back to start.','Keep hips level — no sagging or piking.'], tips:'If full push-ups are hard, start on knees. Add 1 rep each workout.' },
  { name:'Bodyweight Squats',      cat:'Beginner', calPerSet:7,  sets:3, reps:20, img:'/training_section_images/Bodyweight Squats.png', muscle:'Quads · Glutes · Core', difficulty:'Beginner', equipment:'None', steps:['Feet shoulder-width, toes pointing out 30°.','Arms extend forward as you descend for balance.','Push knees out and sit back, keeping chest tall.','Descend until thighs are at least parallel to the floor.','Drive through whole foot to stand, squeezing glutes at top.'], tips:'Imagine sitting back onto a chair behind you. Never let knees collapse inward.' },
  { name:'Glute Bridges',          cat:'Beginner', calPerSet:6,  sets:3, reps:20, img:'/training_section_images/Glute Bridges.png', muscle:'Glutes · Hamstrings · Core', difficulty:'Beginner', equipment:'None', steps:['Lie on back, knees bent at 90°, feet flat on floor hip-width.','Arms flat at sides for stability, core braced.','Drive through heels and squeeze glutes to lift hips.','Hips rise until body is in a straight line: knees–hips–shoulders.','Hold peak squeeze 2 seconds. Lower slowly.'], tips:'Squeeze as hard as possible at the top. Push through heels, not forefoot.' },
  { name:'Wall Sit',               cat:'Beginner', calPerSet:6,  sets:3, reps:1,  img:'/training_section_images/Wall Sit.png', muscle:'Quads · Glutes · Core', difficulty:'Beginner', equipment:'Wall', steps:['Stand with back flat against a smooth wall.','Slide down until thighs are parallel to the floor (90° knee angle).','Knees directly above ankles — feet flat on floor.','Back presses fully flat against wall, arms at sides or on thighs.','Hold position, breathing steadily, for the target duration.'], tips:'If knees are past toes, walk feet forward. The burn is the point — embrace it.' },
  { name:'Dumbbell Lunges',        cat:'Beginner', calPerSet:9,  sets:3, reps:12, img:'/training_section_images/Dumbbell Lunges.png', muscle:'Quads · Glutes · Hamstrings', difficulty:'Beginner', equipment:'Dumbbells', steps:['Stand tall, dumbbells at sides, core engaged.','Step forward with right foot, roughly 2–3 feet.','Lower hips until both knees are at 90°. Front knee stays over ankle.','Back knee hovers 1–2 inches from the floor.','Push through front heel to return to start. Alternate legs.'], tips:'Keep torso upright — don\'t lean forward. Long enough stride to protect knees.' },
  { name:'Jump Rope',              cat:'Beginner', calPerSet:12, sets:4, reps:50, img:'/training_section_images/Jump Rope.png', muscle:'Full Body · Calves · Cardio', difficulty:'Beginner', equipment:'Jump Rope', steps:['Hold handles at hip level, elbows slightly bent and tucked.','Swing rope from wrists — minimal arm movement.','Jump just 1–2 inches off the ground on the balls of your feet.','Land softly with knees slightly bent to absorb impact.','Keep rhythm consistent — aim for 1 rotation per jump.'], tips:'Use a rope adjusted to armpit height. Small wrist circles, not big arm swings.' },
  { name:'Incline Walk',           cat:'Beginner', calPerSet:10, sets:3, reps:1,  img:'/training_section_images/Incline Walk.png', muscle:'Glutes · Calves · Cardio', difficulty:'Beginner', equipment:'Treadmill', steps:['Set treadmill incline to 10–15% and speed to 5–6 km/h.','Stand tall — avoid gripping the handrails.','Walk with full foot contact, heel-to-toe stride.','Maintain upright posture, slight forward lean.','Walk continuously for 15–20 minutes without stopping.'], tips:'Never hold the handrails — it defeats the purpose and reduces calorie burn significantly.' },
  { name:'Plank Hold',             cat:'Beginner', calPerSet:8,  sets:3, reps:1,  img:'/training_section_images/Plank Hold.png', muscle:'Core · Shoulders · Glutes', difficulty:'Beginner', equipment:'None', steps:['Place forearms on floor, elbows directly under shoulders.','Extend legs, feet together, toes on floor.','Lift hips to create a straight line from head to heels.','Brace core hard — imagine bracing for a punch.','Hold position, breathing steadily.'], tips:'Quality beats time. A 20-second solid plank beats a 60-second sagging one.' },
  { name:'Dumbbell Curls',         cat:'Beginner', calPerSet:6,  sets:3, reps:15, img:'/training_section_images/Dumbbell Curls.png', muscle:'Biceps · Brachialis', difficulty:'Beginner', equipment:'Dumbbells', steps:['Stand with dumbbells at sides, palms forward, elbows pinned to torso.','Curl both dumbbells up simultaneously, squeezing biceps.','Fully contract at top — hold 1 second.','Lower slowly over 3 seconds.','Full extension at bottom without swinging.'], tips:'Elbows must not travel forward. If they do, reduce weight.' },
  { name:'Dumbbell Row',           cat:'Beginner', calPerSet:9,  sets:3, reps:12, img:'/training_section_images/Dumbbell Row.png', muscle:'Lats · Rhomboids · Biceps', difficulty:'Beginner', equipment:'Dumbbell + Bench', steps:['Place same-side knee and hand on bench for support.','Hold dumbbell with opposite hand, arm fully extended.','Keep back flat and parallel to the floor.','Pull elbow back and up, keeping it close to your body.','Squeeze lats at the top, lower slowly for 2–3 seconds.'], tips:'Think of pulling with your elbow, not your hand. Don\'t rotate your torso.' },

  // ── INTERMEDIATE (Medium) ──
  { name:'Barbell Bench Press',    cat:'Intermediate', calPerSet:12, sets:3, reps:10, img:'/training_section_images/Barbell Bench Press.png', muscle:'Chest · Triceps · Shoulders', difficulty:'Intermediate', equipment:'Barbell + Bench', steps:['Lie flat on bench, feet planted firmly on floor.','Grip bar slightly wider than shoulder-width, wrists straight.','Unrack bar and lower it slowly to mid-chest (3 sec).','Press explosively back up until arms are fully extended.','Keep shoulder blades retracted and back slightly arched.'], tips:'Keep elbows at 45°–75° angle from torso — never flare fully out.' },
  { name:'Pull-Ups',               cat:'Intermediate', calPerSet:10, sets:3, reps:8,  img:'/training_section_images/Pull-Ups.png', muscle:'Lats · Biceps · Rear Delts', difficulty:'Intermediate', equipment:'Pull-up Bar', steps:['Hang from bar with overhand grip, hands slightly wider than shoulders.','Depress and retract scapulae — pull shoulder blades into back pockets.','Pull elbows down and back, driving chest toward the bar.','Chin clears the bar at the top. Hold 1 second.','Lower slowly to a full dead hang over 2–3 seconds.'], tips:'Quality over quantity — a slow negative builds far more strength than kipping reps.' },
  { name:'Romanian Deadlift',      cat:'Intermediate', calPerSet:11, sets:3, reps:10, img:'/training_section_images/Romanian Deadlift.png', muscle:'Hamstrings · Glutes · Lower Back', difficulty:'Intermediate', equipment:'Barbell / Dumbbells', steps:['Stand holding bar at hip level, feet hip-width, slight knee bend.','Hinge at hips, pushing them backward as bar slides down thighs.','Keep back flat and bar close to legs throughout the movement.','Lower until you feel a strong stretch in hamstrings (mid-shin).','Drive hips forward to return to standing. Squeeze glutes at top.'], tips:'Feel the hamstring stretch, not lower back pain. If lower back aches, reduce range.' },
  { name:'Kettlebell Swings',      cat:'Intermediate', calPerSet:14, sets:4, reps:15, img:'/training_section_images/Kettlebell Swings.png', muscle:'Glutes · Hamstrings · Core', difficulty:'Intermediate', equipment:'Kettlebell', steps:['Stand feet shoulder-width, kettlebell between feet slightly forward.','Hinge at hips, grip kettlebell, hike it back between legs.','Explosively drive hips forward — do NOT squat the movement.','Bell floats up to chest/eye height from hip power alone.','As bell falls, hinge immediately and repeat in one fluid motion.'], tips:'This is a hip hinge, not a squat. Arms just guide the bell — power comes from glutes.' },
  { name:'Burpees',                cat:'Intermediate', calPerSet:16, sets:4, reps:15, img:'/training_section_images/Burpees.png', muscle:'Full Body · Cardio', difficulty:'Intermediate', equipment:'None', steps:['Stand tall, then squat and place hands on floor.','Jump or step feet back to a high plank position.','Perform a push-up — chest touches the floor.','Jump or step feet forward to outside of hands.','Explode upward into a jump, arms overhead. Land soft.'], tips:'Maintain a rigid plank in the down position. Breathe out on the jump.' },
  { name:'Box Jumps',              cat:'Intermediate', calPerSet:13, sets:4, reps:10, img:'/training_section_images/Box Jumps.png', muscle:'Quads · Glutes · Calves', difficulty:'Intermediate', equipment:'Plyo Box', steps:['Stand facing box 1–2 feet away, feet hip-width.','Swing arms back and bend knees to load the jump.','Explode upward, swinging arms forward for momentum.','Land softly with both feet fully on box, knees bent.','Stand up fully on box. Step down carefully — do not jump down.'], tips:'Full hip extension at the top is the goal. Step down, never jump down to protect knees.' },
  { name:'Battle Ropes HIIT',      cat:'Intermediate', calPerSet:18, sets:4, reps:1,  img:'/training_section_images/Battle Ropes HIIT.png', muscle:'Shoulders · Arms · Core', difficulty:'Intermediate', equipment:'Battle Ropes', steps:['Stand with feet shoulder-width, slight squat, hold one rope in each hand.','Alternate arms — slam one rope down as the other goes up.','Keep core engaged, hips slightly back throughout.','Go all-out for 30 seconds. Rest 30–45 seconds.','Vary patterns: alternating, double-slam, waves, or circles.'], tips:'The limiting factor is cardiovascular — push through the burn and maintain form.' },
  { name:'Pistol Squats',          cat:'Intermediate', calPerSet:10, sets:3, reps:8,  img:'/training_section_images/Pistol Squats.png', muscle:'Quads · Glutes · Balance', difficulty:'Intermediate', equipment:'None', steps:['Stand on one leg, extend other leg straight forward off the floor.','Arms extended forward for counterbalance.','Sit back and down on one leg, keeping heel on floor.','Descend until hamstring touches calf at full depth.','Drive through heel to stand. Keep extended leg off the floor throughout.'], tips:'Use a TRX or doorframe for assistance until you build strength and balance.' },

  // ── ADVANCED (Hard) ──
  { name:'Barbell Back Squat',     cat:'Advanced', calPerSet:15, sets:4, reps:8,  img:'/training_section_images/Barbell Back Squat.png', muscle:'Quads · Glutes · Hamstrings', difficulty:'Advanced', equipment:'Barbell + Rack', steps:['Place bar on upper traps, feet shoulder-width apart, toes out 30°.','Brace core hard — take a deep breath and hold (Valsalva).','Break at the hips and knees simultaneously, sit back and down.','Descend until hip crease is below parallel to knee.','Drive through whole foot and extend hips and knees to stand.'], tips:'Push knees out in line with toes. Chest stays up throughout the movement.' },
  { name:'Barbell Deadlift',       cat:'Advanced', calPerSet:18, sets:3, reps:5,  img:'/training_section_images/Barbell Deadlift.png', muscle:'Full Body · Lower Back · Hamstrings', difficulty:'Advanced', equipment:'Barbell', steps:['Stand with bar over mid-foot, feet hip-width, toes slightly out.','Hinge at hips, grip bar just outside legs, arms vertical.','Set your back — chest up, lats engaged, natural curve in spine.','Push floor away, keeping bar dragging close to shins.','Lock out hips and knees simultaneously at the top. Lower with control.'], tips:'Bar must stay in contact with legs the entire lift. Never round your lower back.' },
  { name:'Muscle-Ups',             cat:'Advanced', calPerSet:15, sets:3, reps:5,  img:'/training_section_images/Muscle-Ups.png', muscle:'Lats · Chest · Triceps · Core', difficulty:'Advanced', equipment:'Pull-up Bar', steps:['Start in a dead hang with a false grip (wrists over bar).','Perform an explosive pull-up, generating maximum momentum.','As chin reaches bar, transition: lean forward, hips toward bar.','Drive elbows down and back, transitioning from pull to push.','Lock out arms fully at the top. Lower slowly.'], tips:'Master strict pull-ups and dips first. The transition is all about timing and hip drive.' },
  { name:'Sprint Intervals',       cat:'Advanced', calPerSet:20, sets:6, reps:1,  img:'/training_section_images/Sprint Intervals.png', muscle:'Full Body · Legs · Cardio', difficulty:'Advanced', equipment:'Track / Treadmill', steps:['Warm up with 5 min light jog before starting.','Sprint at 90–100% maximum effort for 30 seconds.','Walk or slow jog for 30–60 seconds to recover.','Repeat for designated number of sets.','Cool down with 5 min light walk and stretching.'], tips:'True max effort — if you can hold a conversation, you\'re not sprinting hard enough.' },

  // ── FAT LOSS ──
  { name:'Burpee Intervals',       cat:'Fat Loss', calPerSet:20, sets:5, reps:15, img:'/training_section_images/Burpees.png', muscle:'Full Body · Cardio', difficulty:'Intermediate', equipment:'None', steps:['Do 15 burpees as fast as possible with good form.','Rest 30 seconds. Repeat.','Keep intensity high — maximum effort on each rep.','Focus on keeping hips up in plank position.','No pausing mid-set — keep momentum going.'], tips:'The goal is sustained heart rate elevation — speed matters as much as form here.' },
  { name:'Jump Rope HIIT',         cat:'Fat Loss', calPerSet:18, sets:5, reps:100,img:'/training_section_images/Jump Rope.png', muscle:'Full Body · Calves · Cardio', difficulty:'Beginner', equipment:'Jump Rope', steps:['Jump at max speed for 45 seconds.','Rest for 15 seconds.','Vary: single, double-unders, alternating feet.','Keep core tight and land softly on balls of feet.','Increase speed each round if possible.'], tips:'For double-unders, flick wrists faster — don\'t jump higher. Timing is key.' },
  { name:'Incline Walk HIIT',      cat:'Fat Loss', calPerSet:15, sets:4, reps:1,  img:'/training_section_images/Incline Walk.png', muscle:'Glutes · Calves · Cardio', difficulty:'Beginner', equipment:'Treadmill', steps:['Alternate: 2 min incline walk (15%) at 5.5 km/h.','Then 1 min flat sprint at 10–12 km/h.','Repeat for 20–30 minutes.','No handrail support during incline walk.','Keep heart rate in fat-burning zone (65–75% max).'], tips:'The incline walk + sprint combo burns more fat than steady-state cardio alone.' },
  { name:'Battle Ropes Fat Burn',  cat:'Fat Loss', calPerSet:20, sets:5, reps:1,  img:'/training_section_images/Battle Ropes HIIT.png', muscle:'Shoulders · Arms · Core · Cardio', difficulty:'Intermediate', equipment:'Battle Ropes', steps:['30 seconds of double-arm slams.','15 second rest.','30 seconds of alternating arm waves.','15 second rest.','30 seconds of lateral waves.'], tips:'Focus on explosive power each slam — not just moving the ropes. Drive from your core.' },
  { name:'Kettlebell Cardio',      cat:'Fat Loss', calPerSet:16, sets:4, reps:20, img:'/training_section_images/Kettlebell Swings.png', muscle:'Glutes · Hamstrings · Core · Cardio', difficulty:'Intermediate', equipment:'Kettlebell', steps:['Swing 20 reps, then immediately do 10 goblet squats.','Rest 30 seconds.','Maintain heart rate above 70% throughout.','Focus on hip snap — explosive drive each rep.','No pausing between swing-squat combo.'], tips:'This combo turns a strength move into a fat-burning circuit. Go heavier as you adapt.' },
  { name:'Box Jump Intervals',     cat:'Fat Loss', calPerSet:18, sets:5, reps:10, img:'/training_section_images/Box Jumps.png', muscle:'Quads · Glutes · Calves · Cardio', difficulty:'Intermediate', equipment:'Plyo Box', steps:['Perform 10 box jumps with max height and speed.','Step down after each jump (don\'t jump off).','Rest 30 seconds between sets.','Focus on explosive takeoff and soft landing.','Increase box height as you get stronger.'], tips:'Box jumps burn fat because they activate fast-twitch muscles — these require huge energy.' },
  { name:'Sprint Finishers',       cat:'Fat Loss', calPerSet:22, sets:8, reps:1,  img:'/training_section_images/Sprint Intervals.png', muscle:'Full Body · Legs · Cardio', difficulty:'Advanced', equipment:'Track', steps:['Sprint 100m at 95% effort.','Walk back (90 seconds recovery).','Sprint again — maintain speed across all sets.','Arms drive hard — pump them to increase leg speed.','Cool down with 5 min light jog.'], tips:'The last 3 sets should feel nearly impossible. If they don\'t, you\'re not going fast enough.' },
];

const CAT_COLOR = { Beginner:'#34D399', Intermediate:'#FBBF24', Advanced:'#F87171', 'Fat Loss':'#FF5A1F' };
const CAT_BG    = { Beginner:'rgba(52,211,153,0.12)', Intermediate:'rgba(251,191,36,0.12)', Advanced:'rgba(248,113,113,0.12)', 'Fat Loss':'rgba(255,90,31,0.12)' };
const CAT_ICON  = { Beginner:'🌱', Intermediate:'⚡', Advanced:'🔥', 'Fat Loss':'💪' };
const CAT_DESC  = { Beginner:'Beginner Friendly Workouts', Intermediate:'Medium Intensity Workouts', Advanced:'Hard & Heavy Workouts', 'Fat Loss':'Fat Burning Circuits' };

const DIFF_COLOR = { Beginner:'#34d399', Intermediate:'#fbbf24', Advanced:'#f87171' };
const ALL_CATS   = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Fat Loss'];

function getCalRange(c) {
  if (c <= 7) return 'low';
  if (c <= 12) return 'medium';
  if (c <= 16) return 'high';
  return 'extreme';
}

/* ─── RING PROGRESS ─── */
function RingProgress({ value, max, size, stroke, color, label, sub }) {
  const s = size||80, st = stroke||7;
  const r = (s-st)/2, circ = 2*Math.PI*r;
  const dash = Math.min(value/Math.max(max,1),1)*circ;
  const col = color||'#a3e635';
  return (
    <div className="ft-ring-wrap" style={{width:s,height:s}}>
      <svg width={s} height={s} style={{transform:'rotate(-90deg)'}}>
        <circle cx={s/2} cy={s/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={st}/>
        <circle cx={s/2} cy={s/2} r={r} fill="none" stroke={col} strokeWidth={st}
          strokeDasharray={dash+' '+circ} strokeLinecap="round"
          style={{transition:'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)',filter:'drop-shadow(0 0 6px '+col+'88)'}}
        />
      </svg>
      <div className="ft-ring-inner">
        <span className="ft-ring-val">{label}</span>
        {sub && <span className="ft-ring-sub">{sub}</span>}
      </div>
    </div>
  );
}

/* ─── SET TRACKER ─── */
function SetTracker({ sets, completedSets, onToggle }) {
  return (
    <div className="ft-sets-row">
      {Array.from({length:sets}).map((_,i)=>(
        <button key={i} className={'ft-set-dot'+(i<completedSets?' done':'')}
          onClick={()=>onToggle(i)} title={'Set '+(i+1)}>
          {i<completedSets?'✓':i+1}
        </button>
      ))}
    </div>
  );
}

/* ─── STEP-BY-STEP PANEL ─── */
function TrainingSteps({ exercise, onClose }) {
  const [activeStep, setActiveStep] = useState(0);
  return createPortal(
    <div className="ft-steps-overlay" onClick={onClose}>
      <div className="ft-steps-modal" onClick={e=>e.stopPropagation()}>
        <div className="ft-steps-header">
          <div className="ft-steps-header-img">
            <img src={exercise.img} alt={exercise.name} onError={e=>{e.target.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80';}}/>
            <div className="ft-steps-img-gradient"/>
            <div className="ft-steps-header-meta">
              <span className="ft-steps-cat-tag" style={{color:CAT_COLOR[exercise.cat],background:CAT_BG[exercise.cat]}}>{exercise.cat}</span>
              <span className="ft-steps-diff-tag" style={{color:DIFF_COLOR[exercise.difficulty]}}>{exercise.difficulty}</span>
            </div>
            <button className="ft-steps-close" onClick={onClose}>✕</button>
          </div>
          <div className="ft-steps-title-area">
            <div className="ft-steps-ex-name">{exercise.name}</div>
            <div className="ft-steps-ex-muscle">{exercise.muscle}</div>
            <div className="ft-steps-ex-equip"><span>🏋</span> {exercise.equipment}</div>
          </div>
        </div>
        <div className="ft-steps-stats">
          {[{val:exercise.sets,lbl:'SETS'},{val:exercise.reps,lbl:'REPS'},{val:exercise.calPerSet,lbl:'CAL/SET'},{val:Math.round(exercise.calPerSet*exercise.sets),lbl:'TOTAL KCAL'}].map((s,i)=>(
            <div key={i} className="ft-steps-stat"><span className="ft-steps-stat-val">{s.val}</span><span className="ft-steps-stat-lbl">{s.lbl}</span></div>
          ))}
        </div>
        <div className="ft-steps-body">
          <div className="ft-steps-section-title">STEP-BY-STEP GUIDE</div>
          <div className="ft-steps-list">
            {exercise.steps.map((step,i)=>(
              <div key={i} className={'ft-step-item'+(activeStep===i?' active':'')+(activeStep>i?' done':'')} onClick={()=>setActiveStep(i)}>
                <div className="ft-step-num">{activeStep>i?'✓':i+1}</div>
                <div className="ft-step-text">{step}</div>
              </div>
            ))}
          </div>
          {exercise.tips && (
            <div className="ft-steps-tip">
              <span className="ft-steps-tip-icon">💡</span>
              <div><div className="ft-steps-tip-label">PRO TIP</div><div className="ft-steps-tip-text">{exercise.tips}</div></div>
            </div>
          )}
          <div className="ft-steps-nav">
            <button className="ft-steps-nav-btn" disabled={activeStep===0} onClick={()=>setActiveStep(s=>Math.max(0,s-1))}>← PREV</button>
            <div className="ft-steps-nav-dots">
              {exercise.steps.map((_,i)=>(
                <button key={i} className={'ft-steps-nav-dot'+(i===activeStep?' active':'')+(i<activeStep?' done':'')} onClick={()=>setActiveStep(i)}/>
              ))}
            </div>
            <button className="ft-steps-nav-btn" disabled={activeStep===exercise.steps.length-1} onClick={()=>setActiveStep(s=>Math.min(exercise.steps.length-1,s+1))}>NEXT →</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ════════════ MAIN COMPONENT ════════════ */
export default function FitnessTracker() {
  const [history, setHistory] = useLS('fw_history', []);
  const [recIdx, setRecIdx] = useState(0);
  const [skipped, setSkipped] = useState([]);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [selectedAlt, setSelectedAlt] = useState(null);
  const [form, setForm] = useState({ exercise:'', sets:'', reps:'', weight:'', notes:'' });
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState('recommend');
  const [catFilter, setCatFilter] = useState('All');
  const [completedSets, setCompletedSets] = useState(0);
  const [searchQ, setSearchQ] = useState('');
  const [logFilter, setLogFilter] = useState('all');
  const [stepsExercise, setStepsExercise] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const todayHistory = history.filter(h=>h.date&&h.date.startsWith(today));
  const totalToday = todayHistory.reduce((a,h)=>a+(h.cal||0),0);
  const goalCal = 400;

  const availableRecs = EXERCISES.filter((_,i)=>!skipped.includes(i));
  const currentRec = availableRecs[recIdx%Math.max(availableRecs.length,1)];
  const currentRange = currentRec?getCalRange(currentRec.calPerSet):'medium';
  const alternatives = EXERCISES.filter(ex=>ex.name!==(currentRec&&currentRec.name)&&getCalRange(ex.calPerSet)===currentRange).slice(0,6);

  const filteredByCat = catFilter==='All'?EXERCISES:EXERCISES.filter(e=>e.cat===catFilter);
  const searchedLog = searchQ?filteredByCat.filter(e=>e.name.toLowerCase().includes(searchQ.toLowerCase())):filteredByCat;

  const showT = msg=>{setToast(msg);setTimeout(()=>setToast(''),3000);};

  const handleSkip = ()=>{
    const fullIdx = EXERCISES.findIndex(e=>e.name===(currentRec&&currentRec.name));
    if(fullIdx!==-1){setSkipped(s=>{const n=[...s,fullIdx];return n.length>=EXERCISES.length?[]:n;});}
    setRecIdx(i=>i+1);setCompletedSets(0);showT('Skipped — next exercise loaded');
  };
  const handleReplace = ()=>{setSelectedAlt(null);setReplaceOpen(true);};
  const confirmReplace = ()=>{
    if(!selectedAlt)return;
    const fullIdx=EXERCISES.findIndex(e=>e.name===(currentRec&&currentRec.name));
    if(fullIdx!==-1&&!skipped.includes(fullIdx))setSkipped(s=>[...s,fullIdx]);
    setReplaceOpen(false);setCompletedSets(0);showT('Replaced with '+selectedAlt.name);
  };

  const logExercise=(ex,customSets,customReps,weight,notes)=>{
    const cal=Math.round((ex.calPerSet||10)*(customSets||ex.sets));
    const entry={exercise:ex.name,name:ex.name,cat:ex.cat,sets:customSets||ex.sets,reps:customReps||ex.reps,weight:weight||'',cal,notes:notes||'',date:new Date().toISOString()};
    setHistory(h=>[entry,...h]);
    try { const w = JSON.parse(localStorage.getItem('fw_wallet') || '{"balance":0,"coins":0}'); w.coins = (w.coins || 0) + 5; localStorage.setItem('fw_wallet', JSON.stringify(w)); }
    catch (error) { console.error(error); }
    showT(ex.name + ' logged · +5 ApexCoins');
    return entry;
  };
  const logRecommended=()=>{if(!currentRec)return;logExercise(currentRec,currentRec.sets,currentRec.reps,'','');setRecIdx(i=>i+1);setCompletedSets(0);};
  const logCustom=()=>{
    const ex=EXERCISES.find(e=>e.name===form.exercise);
    if(!ex){showT('Select an exercise first');return;}
    if(!form.sets||!form.reps){showT('Enter sets and reps');return;}
    logExercise(ex,parseInt(form.sets),parseInt(form.reps),form.weight,form.notes);
    setForm({exercise:'',sets:'',reps:'',weight:'',notes:''});
  };
  const deleteEntry=idx=>{setHistory(h=>h.filter((_,i)=>i!==idx));showT('Entry removed');};
  const toggleSet=i=>setCompletedSets(i<completedSets?i:i+1);
  const imgSrc=img=>img||'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80';
  const historyFiltered=logFilter==='all'?todayHistory:todayHistory.filter(h=>h.cat&&h.cat.toLowerCase()===logFilter);

  return (
    <div className="page ft-page fade-up">
      {/* HEADER */}
      <div className="ft-header">
        <div className="ft-header-left">
          <div className="ft-header-tag">WORKOUT COMMAND CENTER</div>
          <h1 className="ft-header-title">Fitness<span>Tracker</span></h1>
          <p className="ft-header-sub">Calorie-optimized recommendations · Real-time session logging</p>
        </div>
        <div className="ft-header-stats">
          <RingProgress value={totalToday} max={goalCal} size={90} stroke={8} color="#a3e635" label={totalToday} sub="kcal"/>
          <div className="ft-header-stat-stack">
            <div className="ft-hstat"><span className="ft-hstat-val">{todayHistory.length}</span><span className="ft-hstat-lbl">EXERCISES</span></div>
            <div className="ft-hstat-div"/>
            <div className="ft-hstat"><span className="ft-hstat-val">{Math.round((totalToday/goalCal)*100)}%</span><span className="ft-hstat-lbl">GOAL</span></div>
          </div>
        </div>
      </div>

      {/* Category stats row */}
      <div className="ft-cat-overview">
        {['Beginner','Intermediate','Advanced','Fat Loss'].map(cat=>{
          const count = EXERCISES.filter(e=>e.cat===cat).length;
          const tabId = cat==='Fat Loss'?'fatloss':cat.toLowerCase();
          return (
            <button key={cat} className={`ft-cat-pill ${tab===tabId?'active':''}`}
              style={{'--cp':CAT_COLOR[cat],'--cpb':CAT_BG[cat]}}
              onClick={()=>setTab(tabId)}>
              <span className="ft-cp-icon">{CAT_ICON[cat]}</span>
              <span className="ft-cp-name">{cat}</span>
              <span className="ft-cp-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* NAV TABS — 7 sections */}
      <div className="ft-nav">
        {[
          {id:'recommend', label:'MISSION',       icon:'🎯'},
          {id:'beginner',  label:'BEGINNER',       icon:'🌱'},
          {id:'intermediate',label:'INTERMEDIATE', icon:'⚡'},
          {id:'advanced',  label:'ADVANCED',       icon:'🔥'},
          {id:'fatloss',   label:'FAT LOSS',       icon:'💪'},
          {id:'log',       label:'LOG',            icon:'✍️'},
          {id:'history',   label:'DEBRIEF',        icon:'📊'},
        ].map(t=>(
          <button key={t.id} className={'ft-nav-btn'+(tab===t.id?' active':'')} onClick={()=>setTab(t.id)}>
            <span className="ft-nav-icon">{t.icon}</span>
            <span className="ft-nav-label">{t.label}</span>
            {t.id==='history'&&todayHistory.length>0&&<span className="ft-nav-badge">{todayHistory.length}</span>}
          </button>
        ))}
      </div>

      {/* MISSION TAB */}
      {tab==='recommend'&&currentRec&&(
        <div className="ft-mission">
          <div className="ft-mission-card">
            <div className="ft-mission-img-wrap">
              <img src={imgSrc(currentRec.img)} alt={currentRec.name} className="ft-mission-img"
                onError={e=>{e.target.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80';}}/>
              <div className="ft-mission-img-gradient"/>
              <div className="ft-mission-img-top">
                <span className="ft-cat-tag" style={{color:CAT_COLOR[currentRec.cat],borderColor:CAT_COLOR[currentRec.cat]+'55',background:CAT_BG[currentRec.cat]}}>
                  {CAT_ICON[currentRec.cat]} {currentRec.cat.toUpperCase()}
                </span>
                <span className="ft-diff-tag" style={{color:DIFF_COLOR[currentRec.difficulty],borderColor:DIFF_COLOR[currentRec.difficulty]+'55',background:DIFF_COLOR[currentRec.difficulty]+'20'}}>
                  {currentRec.difficulty}
                </span>
              </div>
              <span className="ft-mission-counter">{(recIdx%Math.max(availableRecs.length,1))+1} / {availableRecs.length}</span>
              <button className="ft-steps-trigger" onClick={()=>setStepsExercise(currentRec)}>
                <span>📋</span> VIEW STEP-BY-STEP GUIDE
              </button>
            </div>
            <div className="ft-mission-title-row">
              <div>
                <div className="ft-mission-name">{currentRec.name}</div>
                <div className="ft-mission-muscle">{currentRec.muscle} · {currentRec.equipment}</div>
              </div>
              <button className="ft-guide-btn" onClick={()=>setStepsExercise(currentRec)}>📋</button>
            </div>
            <div className="ft-mission-stats">
              {[{val:currentRec.sets,lbl:'SETS'},{val:currentRec.reps,lbl:'REPS'},{val:currentRec.calPerSet,lbl:'CAL/SET'},{val:Math.round(currentRec.calPerSet*currentRec.sets),lbl:'TOTAL KCAL'}].map((s,i)=>(
                <div key={i} className="ft-mission-stat"><span className="ft-mission-stat-val">{s.val}</span><span className="ft-mission-stat-lbl">{s.lbl}</span></div>
              ))}
            </div>
            <div className="ft-sets-section">
              <div className="ft-sets-header">
                <span className="ft-sets-label">SET TRACKER</span>
                {completedSets>0&&<span className="ft-sets-status">{completedSets===currentRec.sets?'✓ All sets done — log it!':(currentRec.sets-completedSets)+' remaining'}</span>}
              </div>
              <SetTracker sets={currentRec.sets} completedSets={completedSets} onToggle={toggleSet}/>
            </div>
            <div className="ft-inline-steps">
              <div className="ft-inline-steps-label">QUICK FORM CUES</div>
              <ol className="ft-inline-steps-list">
                {currentRec.steps.map((step,i)=><li key={i} className="ft-inline-step">{step}</li>)}
              </ol>
              {currentRec.tips&&<div className="ft-inline-tip"><span>💡</span> {currentRec.tips}</div>}
            </div>
            <div className="ft-mission-actions">
              <button className="ft-log-btn" onClick={logRecommended}>LOG EXERCISE</button>
              <button className="ft-skip-btn" onClick={handleSkip}>SKIP</button>
              <button className="ft-replace-btn" onClick={handleReplace}>SWAP</button>
            </div>
          </div>

          <div className="ft-mission-queue">
            <div className="ft-queue-header">
              <span className="ft-queue-title">EXERCISE QUEUE</span>
              <span className="ft-queue-count">{availableRecs.length} available</span>
            </div>
            <div className="ft-queue-list">
              {availableRecs.map((ex,i)=>{
                const isActive=ex.name===currentRec.name;
                return (
                  <button key={i} className={'ft-queue-item'+(isActive?' active':'')}
                    onClick={()=>{setRecIdx(i);setCompletedSets(0);}}>
                    <div className="ft-queue-thumb">
                      <img src={imgSrc(ex.img)} alt={ex.name} onError={e=>{e.target.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=100&q=60';}}/>
                      {isActive&&<div className="ft-queue-active-ring"/>}
                    </div>
                    <div className="ft-queue-info">
                      <div className="ft-queue-name">{ex.name}</div>
                      <div className="ft-queue-meta">
                        <span style={{color:CAT_COLOR[ex.cat]}}>{CAT_ICON[ex.cat]} {ex.cat}</span>
                        <span className="ft-qdot">·</span><span>{ex.sets}×{ex.reps}</span>
                        <span className="ft-qdot">·</span><span>{Math.round(ex.calPerSet*ex.sets)} kcal</span>
                      </div>
                    </div>
                    <div className="ft-queue-kcal" style={{color:isActive?'#a3e635':''}}>{Math.round(ex.calPerSet*ex.sets)}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── CATEGORY TABS: Beginner, Intermediate, Advanced, Fat Loss ── */}
      {['beginner','intermediate','advanced','fatloss'].includes(tab)&&(()=>{
        const catMap = {beginner:'Beginner',intermediate:'Intermediate',advanced:'Advanced',fatloss:'Fat Loss'};
        const catName = catMap[tab];
        const catExercises = EXERCISES.filter(e=>e.cat===catName);
        return (
          <div className="ft-cat-section">
            <div className="ft-cat-section-header" style={{'--csc':CAT_COLOR[catName],'--csb':CAT_BG[catName]}}>
              <span className="ft-csh-icon">{CAT_ICON[catName]}</span>
              <div>
                <div className="ft-csh-title">{catName} Workouts</div>
                <div className="ft-csh-desc">{CAT_DESC[catName]}</div>
              </div>
              <span className="ft-csh-count">{catExercises.length} exercises</span>
            </div>
            <div className="ft-cat-ex-grid">
              {catExercises.map((ex,i)=>{
                const isActive=form.exercise===ex.name;
                return (
                  <div key={i} className={'ft-cat-ex-card'+(isActive?' active':'')}
                    style={{'--cec':CAT_COLOR[ex.cat]}}>
                    <div className="ft-cat-ex-img">
                      <img src={imgSrc(ex.img)} alt={ex.name}
                        onError={e=>{e.target.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300&q=60';}}/>
                      <div className="ft-cat-ex-overlay"/>
                      <span className="ft-cat-ex-diff" style={{color:DIFF_COLOR[ex.difficulty]}}>{ex.difficulty}</span>
                      <button className="ft-cat-ex-guide" onClick={e=>{e.stopPropagation();setStepsExercise(ex);}} title="View guide">📋</button>
                    </div>
                    <div className="ft-cat-ex-body">
                      <div className="ft-cat-ex-name">{ex.name}</div>
                      <div className="ft-cat-ex-muscle">{ex.muscle}</div>
                      <div className="ft-cat-ex-meta">
                        <span>{ex.sets}×{ex.reps}</span>
                        <span>·</span>
                        <span style={{color:CAT_COLOR[ex.cat]}}>{Math.round(ex.calPerSet*ex.sets)} kcal</span>
                        <span>·</span>
                        <span>{ex.equipment}</span>
                      </div>
                      <div className="ft-cat-ex-actions">
                        <button className="ft-cat-quick-log" onClick={()=>{logExercise(ex,ex.sets,ex.reps,'','');showT(ex.name+' logged!');}}>
                          ⚡ Quick Log
                        </button>
                        <button className="ft-cat-select-btn" onClick={()=>{setForm(f=>({...f,exercise:ex.name,sets:String(ex.sets),reps:String(ex.reps)}));setTab('log');}}>
                          Custom →
                        </button>
                      </div>
                    </div>
                    {isActive&&<div className="ft-cat-selected-badge">Selected</div>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* LOG TAB */}
      {tab==='log'&&(
        <div className="ft-log-page">
          {/* Category description banner */}
          {catFilter!=='All'&&(
            <div className="ft-cat-banner" style={{'--cb':CAT_COLOR[catFilter],'--cbb':CAT_BG[catFilter]}}>
              <span className="ft-cb-icon">{CAT_ICON[catFilter]}</span>
              <div>
                <div className="ft-cb-name">{catFilter}</div>
                <div className="ft-cb-desc">{CAT_DESC[catFilter]}</div>
              </div>
              <span className="ft-cb-count">{EXERCISES.filter(e=>e.cat===catFilter).length} workouts</span>
            </div>
          )}
          <div className="ft-log-controls">
            <div className="ft-log-search-wrap">
              <span className="ft-log-search-icon">⌕</span>
              <input className="ft-log-search" placeholder="Search exercises..." value={searchQ} onChange={e=>setSearchQ(e.target.value)}/>
            </div>
            <div className="ft-log-cats">
              {ALL_CATS.map(c=>(
                <button key={c}
                  className={'ft-cat-btn'+(catFilter===c?' active':'')}
                  style={catFilter===c&&c!=='All'?{color:CAT_COLOR[c],borderColor:CAT_COLOR[c]+'66',background:CAT_BG[c]}:{}}
                  onClick={()=>setCatFilter(c)}>
                  {c!=='All'&&<span>{CAT_ICON[c]}</span>} {c}
                </button>
              ))}
            </div>
          </div>

          <div className="ft-ex-select-grid">
            {searchedLog.map((ex,i)=>{
              const isActive=form.exercise===ex.name;
              return (
                <button key={i} className={'ft-ex-select-card'+(isActive?' active':'')}
                  style={{'--cat-color':CAT_COLOR[ex.cat]}}
                  onClick={()=>setForm(f=>({...f,exercise:ex.name,sets:String(ex.sets),reps:String(ex.reps)}))}>
                  <div className="ft-ex-select-img">
                    <img src={imgSrc(ex.img)} alt={ex.name} onError={e=>{e.target.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200&q=60';}}/>
                    <div className="ft-ex-select-overlay"/>
                    <span className="ft-ex-select-diff" style={{color:DIFF_COLOR[ex.difficulty]}}>{ex.difficulty}</span>
                    <span className="ft-ex-cat-tag" style={{background:CAT_BG[ex.cat],color:CAT_COLOR[ex.cat]}}>{CAT_ICON[ex.cat]}</span>
                  </div>
                  <div className="ft-ex-select-body">
                    <div className="ft-ex-select-name">{ex.name}</div>
                    <div className="ft-ex-select-meta" style={{color:CAT_COLOR[ex.cat]}}>{ex.cat} · {Math.round(ex.calPerSet*ex.sets)} kcal</div>
                  </div>
                  {isActive&&<div className="ft-ex-select-check">✓</div>}
                  <button className="ft-ex-view-steps" onClick={e=>{e.stopPropagation();setStepsExercise(ex);}} title="View steps">📋</button>
                </button>
              );
            })}
          </div>

          {form.exercise&&(
            <div className="ft-log-form-panel">
              <div className="ft-log-form-header">
                <div>
                  <div className="ft-log-form-tag">LOGGING</div>
                  <div className="ft-log-form-name">{form.exercise}</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  <button className="ft-guide-btn-sm" onClick={()=>setStepsExercise(EXERCISES.find(e=>e.name===form.exercise))}>📋 Guide</button>
                  <button className="ft-log-form-clear" onClick={()=>setForm({exercise:'',sets:'',reps:'',weight:'',notes:''})}>Clear</button>
                </div>
              </div>
              <div className="ft-log-form-fields">
                <div className="ft-field"><label>SETS</label><input type="number" min="1" max="20" value={form.sets} onChange={e=>setForm(f=>({...f,sets:e.target.value}))} placeholder="3"/></div>
                <div className="ft-field"><label>REPS</label><input type="number" min="1" max="200" value={form.reps} onChange={e=>setForm(f=>({...f,reps:e.target.value}))} placeholder="10"/></div>
                <div className="ft-field"><label>WEIGHT (kg)</label><input type="number" min="0" value={form.weight} onChange={e=>setForm(f=>({...f,weight:e.target.value}))} placeholder="Optional"/></div>
                <div className="ft-field ft-field-full"><label>NOTES</label><input value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="Felt strong today..."/></div>
              </div>
              {form.sets&&form.reps&&<div className="ft-log-preview">~{Math.round((EXERCISES.find(e=>e.name===form.exercise)||{calPerSet:10}).calPerSet*parseInt(form.sets||1))} kcal estimated</div>}
              <button className="ft-log-submit-btn" onClick={logCustom}>⚡ LOG EXERCISE — +5 COINS</button>
            </div>
          )}
        </div>
      )}

      {/* DEBRIEF TAB */}
      {tab==='history'&&(
        <div className="ft-debrief">
          <div className="ft-debrief-summary">
            <div className="ft-debrief-stat">
              <RingProgress value={totalToday} max={goalCal} size={70} stroke={6} color="#a3e635" label={totalToday} sub="kcal"/>
              <div>
                <div className="ft-ds-val">{totalToday} kcal</div>
                <div className="ft-ds-lbl">TOTAL BURNED</div>
                <div className="ft-ds-goal">{Math.round((totalToday/goalCal)*100)}% of {goalCal} kcal goal</div>
              </div>
            </div>
            <div className="ft-debrief-stat">
              <RingProgress value={todayHistory.length} max={8} size={70} stroke={6} color="#38bdf8" label={todayHistory.length} sub="done"/>
              <div>
                <div className="ft-ds-val">{todayHistory.length} exercises</div>
                <div className="ft-ds-lbl">COMPLETED TODAY</div>
                <div className="ft-ds-goal">
                  {['Beginner','Intermediate','Advanced','Fat Loss'].map(c=>`${todayHistory.filter(h=>h.cat===c).length} ${c.toLowerCase()}`).join(' · ')}
                </div>
              </div>
            </div>
          </div>

          {todayHistory.length>0&&(
            <div className="ft-debrief-filters">
              {['all','beginner','intermediate','advanced','fat loss'].map(f=>(
                <button key={f} className={'ft-df-btn'+(logFilter===f?' active':'')} onClick={()=>setLogFilter(f)}>
                  {f.toUpperCase()}{f!=='all'?` (${todayHistory.filter(h=>h.cat&&h.cat.toLowerCase()===f).length})`:''}
                </button>
              ))}
            </div>
          )}

          {historyFiltered.length===0?(
            <div className="ft-empty">
              <div className="ft-empty-icon">⚡</div>
              <div className="ft-empty-title">No exercises logged today</div>
              <p>Head to the Mission tab and start your session.</p>
              <button className="ft-empty-cta" onClick={()=>setTab('recommend')}>START MISSION</button>
            </div>
          ):(
            <div className="ft-history-list">
              {historyFiltered.map((entry,i)=>(
                <div key={i} className="ft-hist-entry"
                  style={{'--entry-color':CAT_COLOR[entry.cat]||'#a3e635',animationDelay:(i*0.04)+'s'}}>
                  <div className="ft-hist-entry-accent"/>
                  <div className="ft-hist-entry-cat" style={{color:CAT_COLOR[entry.cat]}}>{CAT_ICON[entry.cat]} {entry.cat}</div>
                  <div className="ft-hist-entry-info">
                    <div className="ft-hist-entry-name">{entry.name||entry.exercise}</div>
                    <div className="ft-hist-entry-meta">
                      <span>{entry.sets} sets</span><span className="ft-hist-dot">·</span>
                      <span>{entry.reps} reps</span>
                      {entry.weight?<><span className="ft-hist-dot">·</span><span>{entry.weight} kg</span></>:null}
                      {entry.notes?<><span className="ft-hist-dot">·</span><span className="ft-hist-note">"{entry.notes}"</span></>:null}
                    </div>
                  </div>
                  <div className="ft-hist-entry-cal"><span className="ft-hist-cal-val">{entry.cal}</span><span className="ft-hist-cal-lbl">kcal</span></div>
                  <button className="ft-hist-del" onClick={()=>deleteEntry(history.findIndex(h=>JSON.stringify(h)===JSON.stringify(entry)))}>✕</button>
                </div>
              ))}
              <div className="ft-hist-total">
                <span className="ft-hist-total-label">SESSION TOTAL</span>
                <span className="ft-hist-total-val">{totalToday} KCAL</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* REPLACE MODAL */}
      {replaceOpen&&(
        <div className="ft-modal-overlay" onClick={()=>setReplaceOpen(false)}>
          <div className="ft-modal" onClick={e=>e.stopPropagation()}>
            <div className="ft-modal-header">
              <div><div className="ft-modal-tag">EXERCISE SWAP</div><div className="ft-modal-title">Replace {currentRec&&currentRec.name}</div></div>
              <button className="ft-modal-close" onClick={()=>setReplaceOpen(false)}>✕</button>
            </div>
            <p className="ft-modal-desc">Alternatives with similar calorie burn ({currentRange} intensity):</p>
            <div className="ft-alts-grid">
              {alternatives.map((alt,i)=>(
                <button key={i} className={'ft-alt-card'+(selectedAlt&&selectedAlt.name===alt.name?' selected':'')}
                  style={{'--alt-color':CAT_COLOR[alt.cat]}} onClick={()=>setSelectedAlt(alt)}>
                  <div className="ft-alt-img"><img src={imgSrc(alt.img)} alt={alt.name} onError={e=>{e.target.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200&q=60';}}/></div>
                  <div className="ft-alt-name">{alt.name}</div>
                  <div className="ft-alt-meta">{CAT_ICON[alt.cat]} {alt.cat} · {alt.sets}×{alt.reps}</div>
                  <div className="ft-alt-cal" style={{color:CAT_COLOR[alt.cat]}}>~{Math.round(alt.calPerSet*alt.sets)} kcal</div>
                  {selectedAlt&&selectedAlt.name===alt.name&&<div className="ft-alt-check">✓</div>}
                </button>
              ))}
            </div>
            <div className="ft-modal-footer">
              <button className="ft-modal-confirm" onClick={confirmReplace} disabled={!selectedAlt}>CONFIRM SWAP</button>
              <button className="ft-modal-cancel" onClick={()=>setReplaceOpen(false)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      {stepsExercise&&<TrainingSteps exercise={stepsExercise} onClose={()=>setStepsExercise(null)}/>}

      <div className={'ft-toast'+(toast?' visible':'')}><span className="ft-toast-dot"/>{toast}</div>
    </div>
  );
}
