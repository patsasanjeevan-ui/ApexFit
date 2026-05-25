import { useState } from 'react';
import { useLS } from '../hooks/useLS.js';
import './WorkoutPlans.css';

const PREDEFINED_PLANS = [
  {
    id: 1,
    name: 'Beginner Strength',
    emoji: '💪',
    difficulty: 'Beginner',
    duration: '4 weeks',
    frequency: '3x per week',
    desc: 'Build a solid foundation with basic compound movements',
    exercises: ['Standard Push-Ups', 'Bodyweight Squats', 'Dumbbell Rows', 'Glute Bridges'],
    color: '#34D399'
  },
  {
    id: 2,
    name: 'Cardio Blast',
    emoji: '🔥',
    difficulty: 'Intermediate',
    duration: '6 weeks',
    frequency: '4x per week',
    desc: 'High-intensity intervals to torch calories and build endurance',
    exercises: ['Jump Rope HIIT', 'Burpees', 'Box Jumps', 'Sprint Intervals'],
    color: '#EF4444'
  },
  {
    id: 3,
    name: 'Advanced Strength',
    emoji: '⚡',
    difficulty: 'Advanced',
    duration: '8 weeks',
    frequency: '5x per week',
    desc: 'Master heavy lifts and build serious strength and muscle',
    exercises: ['Barbell Deadlift', 'Barbell Back Squat', 'Barbell Bench Press', 'Pull-Ups'],
    color: '#F87171'
  },
  {
    id: 4,
    name: 'Fat Loss Circuit',
    emoji: '🏃',
    difficulty: 'Intermediate',
    duration: '12 weeks',
    frequency: '5x per week',
    desc: 'Combine strength and cardio for maximum fat loss results',
    exercises: ['Battle Ropes HIIT', 'Kettlebell Swings', 'Burpee Intervals', 'Box Jump Intervals'],
    color: '#FF5A1F'
  },
  {
    id: 5,
    name: 'Core Mastery',
    emoji: '💫',
    difficulty: 'Intermediate',
    duration: '6 weeks',
    frequency: '3x per week',
    desc: 'Develop a rock-solid core with progressive exercises',
    exercises: ['Plank Hold', 'Dumbbell Rows', 'Battle Ropes HIIT', 'Romanian Deadlift'],
    color: '#8B5CF6'
  },
];

function PlanCard({ plan, onSelect }) {
  return (
    <div className="plan-card" onClick={() => onSelect(plan)}>
      <div className="plan-icon">{plan.emoji}</div>
      <div className="plan-header">
        <h3 className="plan-name">{plan.name}</h3>
        <div className="plan-meta">
          <span className="plan-difficulty">{plan.difficulty}</span>
          <span className="plan-duration">⏱️ {plan.duration}</span>
        </div>
      </div>
      <p className="plan-desc">{plan.desc}</p>
      <div className="plan-frequency">
        📅 {plan.frequency}
      </div>
      <div className="plan-exercises">
        <div className="plan-ex-title">Key Exercises:</div>
        <div className="plan-ex-list">
          {plan.exercises.slice(0, 3).map((ex, i) => (
            <span key={i} className="plan-ex-tag">{ex}</span>
          ))}
          {plan.exercises.length > 3 && (
            <span className="plan-ex-tag">+{plan.exercises.length - 3}</span>
          )}
        </div>
      </div>
      <button className="plan-select-btn">Select Plan →</button>
    </div>
  );
}

function PlanDetail({ plan, onClose, onStart }) {
  return (
    <div className="plan-modal-overlay" onClick={onClose}>
      <div className="plan-modal" onClick={e => e.stopPropagation()}>
        <button className="plan-close-btn" onClick={onClose}>✕</button>

        <div className="plan-detail-header">
          <div className="plan-detail-icon">{plan.emoji}</div>
          <div>
            <h2 className="plan-detail-name">{plan.name}</h2>
            <p className="plan-detail-desc">{plan.desc}</p>
          </div>
        </div>

        <div className="plan-detail-grid">
          <div className="plan-detail-item">
            <div className="plan-detail-label">Difficulty</div>
            <div className="plan-detail-value">{plan.difficulty}</div>
          </div>
          <div className="plan-detail-item">
            <div className="plan-detail-label">Duration</div>
            <div className="plan-detail-value">{plan.duration}</div>
          </div>
          <div className="plan-detail-item">
            <div className="plan-detail-label">Frequency</div>
            <div className="plan-detail-value">{plan.frequency}</div>
          </div>
          <div className="plan-detail-item">
            <div className="plan-detail-label">Exercises</div>
            <div className="plan-detail-value">{plan.exercises.length} workouts</div>
          </div>
        </div>

        <div className="plan-detail-section">
          <h3>🏋️ Included Exercises</h3>
          <ul className="plan-detail-ex-list">
            {plan.exercises.map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </div>

        <div className="plan-detail-section">
          <h3>📋 What You'll Learn</h3>
          <ul className="plan-detail-benefits">
            <li>✓ Proper form and technique for all exercises</li>
            <li>✓ Progressive overload strategies</li>
            <li>✓ Recovery and nutrition tips</li>
            <li>✓ Tracking and measuring progress</li>
            <li>✓ Customization for your fitness level</li>
          </ul>
        </div>

        <div className="plan-detail-actions">
          <button className="plan-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="plan-btn-start" onClick={() => onStart(plan)}>Start This Plan →</button>
        </div>
      </div>
    </div>
  );
}

export default function WorkoutPlans() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activePlan, setActivePlan] = useLS('active_workout_plan', null);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
  };

  const handleStartPlan = (plan) => {
    setActivePlan(plan);
    setSelectedPlan(null);
  };

  return (
    <div className="page plan-page fade-up">
      {/* Header */}
      <div className="plan-header-section">
        <div className="plan-header-content">
          <div className="plan-header-icon">📅</div>
          <div>
            <h1 className="plan-page-title">Workout Plans</h1>
            <p className="plan-page-sub">Structured programs designed for your fitness journey</p>
          </div>
        </div>
      </div>

      {/* Active Plan Alert */}
      {activePlan && (
        <div className="plan-active-alert">
          <div className="plan-alert-icon">{activePlan.emoji}</div>
          <div className="plan-alert-content">
            <div className="plan-alert-title">Currently Following: {activePlan.name}</div>
            <div className="plan-alert-sub">Keep up the great work! You're making progress.</div>
          </div>
          <button className="plan-alert-btn" onClick={() => setActivePlan(null)}>
            Change Plan
          </button>
        </div>
      )}

      {/* Plans Grid */}
      <div className="plans-grid">
        {PREDEFINED_PLANS.map(plan => (
          <PlanCard key={plan.id} plan={plan} onSelect={handleSelectPlan} />
        ))}
      </div>

      {/* Modal */}
      {selectedPlan && (
        <PlanDetail
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          onStart={handleStartPlan}
        />
      )}

      {/* Info Section */}
      <div className="plan-info-section">
        <h2>💡 How to Use Workout Plans</h2>
        <div className="plan-info-grid">
          <div className="plan-info-card">
            <div className="plan-info-num">1</div>
            <h3>Choose a Plan</h3>
            <p>Select a program that matches your fitness level and goals</p>
          </div>
          <div className="plan-info-card">
            <div className="plan-info-num">2</div>
            <h3>Follow Consistently</h3>
            <p>Stick to the recommended frequency and exercise selection</p>
          </div>
          <div className="plan-info-card">
            <div className="plan-info-num">3</div>
            <h3>Log Your Workouts</h3>
            <p>Use the Fitness Tracker to record sets, reps, and weight</p>
          </div>
          <div className="plan-info-card">
            <div className="plan-info-num">4</div>
            <h3>Track Progress</h3>
            <p>View analytics to see your improvement over time</p>
          </div>
        </div>
      </div>
    </div>
  );
}
