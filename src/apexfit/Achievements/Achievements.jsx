import { useMemo, useEffect } from 'react';
import { useLS } from '../hooks/useLS.js';
import './Achievements.css';

const ACHIEVEMENTS = [
  { id: 1, name: '🔥 First Step', desc: 'Complete your first workout', icon: '🔥', requirement: { type: 'workouts', value: 1 } },
  { id: 2, name: '⚡ Week Warrior', desc: 'Complete 7 workouts in a week', icon: '⚡', requirement: { type: 'weeklyWorkouts', value: 7 } },
  { id: 3, name: '💪 Strength Seeker', desc: 'Complete 10 strength exercises', icon: '💪', requirement: { type: 'categoryCount', category: 'Strength', value: 10 } },
  { id: 4, name: '🏃 Cardio Champion', desc: 'Burn 1000 calories', icon: '🏃', requirement: { type: 'totalCalories', value: 1000 } },
  { id: 5, name: '🎯 Month Master', desc: 'Maintain streak for 30 days', icon: '🎯', requirement: { type: 'streak', value: 30 } },
  { id: 6, name: '🌟 Consistency King', desc: 'Complete 50 workouts', icon: '🌟', requirement: { type: 'workouts', value: 50 } },
  { id: 7, name: '💯 Perfect Set', desc: 'Complete all reps of a 5-set workout', icon: '💯', requirement: { type: 'maxSets', value: 5 } },
  { id: 8, name: '🚀 Speed Demon', desc: 'Complete a HIIT workout', icon: '🚀', requirement: { type: 'categoryCount', category: 'Fat Loss', value: 1 } },
];

function AchievementCard({ achievement, unlocked, progress, maxProgress }) {
  const progressPct = maxProgress > 0 ? Math.min((progress / maxProgress) * 100, 100) : 0;
  
  return (
    <div className={`ach-card ${unlocked ? 'unlocked' : 'locked'}`}>
      <div className="ach-header">
        <div className="ach-icon">{achievement.icon}</div>
        {unlocked && <div className="ach-badge">✓</div>}
      </div>
      <div className="ach-body">
        <h3 className="ach-title">{achievement.name}</h3>
        <p className="ach-desc">{achievement.desc}</p>
        {!unlocked && (
          <div className="ach-progress-container">
            <div className="ach-progress-bar">
              <div className="ach-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="ach-progress-text">{Math.floor(progressPct)}%</div>
          </div>
        )}
        {unlocked && <div className="ach-unlocked-text">Unlocked! 🎉</div>}
      </div>
    </div>
  );
}

export default function Achievements() {
  const [history] = useLS('fw_history', []);
  const [unlockedAchievements, setUnlockedAchievements] = useLS('achievements_unlocked', []);

  const stats = useMemo(() => {
    const totalWorkouts = history.length;
    const totalCalories = history.reduce((a, h) => a + (h.cal || 0), 0);
    const strengthCount = history.filter(h => h.cat === 'Strength').length;
    const fatLossCount = history.filter(h => h.cat === 'Fat Loss').length;
    
    // Calculate weekly workouts (last 7 days)
    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weeklyWorkouts = history.filter(h => new Date(h.date) >= sevenDaysAgo).length;

    // Calculate streak
    let streak = 0;
    if (history.length > 0) {
      const sortedHistory = [...history].sort((a, b) => new Date(b.date) - new Date(a.date));
      const uniqueDates = [...new Set(sortedHistory.map(h => h.date?.split('T')[0]))];
      
      for (let i = 0; i < uniqueDates.length; i++) {
        const currentDate = new Date(uniqueDates[i]);
        const expectedDate = i === 0 ? new Date() : new Date(uniqueDates[i - 1]);
        expectedDate.setDate(expectedDate.getDate() - i);
        
        const curr = currentDate.toISOString().split('T')[0];
        const exp = expectedDate.toISOString().split('T')[0];
        
        if (curr === exp) streak++;
        else break;
      }
    }

    return { totalWorkouts, totalCalories, strengthCount, fatLossCount, weeklyWorkouts, streak };
  }, [history]);

  const achievementProgress = useMemo(() => {
    const progress = {};
    ACHIEVEMENTS.forEach(ach => {
      const req = ach.requirement;
      let current = 0, max = req.value;

      if (req.type === 'workouts') current = stats.totalWorkouts;
      else if (req.type === 'weeklyWorkouts') current = stats.weeklyWorkouts;
      else if (req.type === 'totalCalories') current = stats.totalCalories;
      else if (req.type === 'categoryCount') {
        current = req.category === 'Strength' ? stats.strengthCount : stats.fatLossCount;
      } else if (req.type === 'streak') current = stats.streak;
      else if (req.type === 'maxSets') current = history.reduce((a, h) => Math.max(a, parseInt(h.sets) || 0), 0);

      progress[ach.id] = { current, max, unlocked: current >= max };
    });
    return progress;
  }, [stats, history]);

  // Auto-unlock achievements
  useEffect(() => {
    const newUnlocked = [];
    ACHIEVEMENTS.forEach(ach => {
      if (achievementProgress[ach.id]?.unlocked && !unlockedAchievements.includes(ach.id)) {
        newUnlocked.push(ach.id);
      }
    });
    if (newUnlocked.length > 0) {
      setUnlockedAchievements([...unlockedAchievements, ...newUnlocked]);
    }
  }, [achievementProgress, unlockedAchievements, setUnlockedAchievements]);

  const totalUnlocked = unlockedAchievements.length;
  const unlockedPct = Math.round((totalUnlocked / ACHIEVEMENTS.length) * 100);

  return (
    <div className="page ach-page fade-up">
      {/* Header */}
      <div className="ach-header-section">
        <div className="ach-header-content">
          <div className="ach-header-icon">🏆</div>
          <div>
            <h1 className="ach-page-title">Achievements</h1>
            <p className="ach-page-sub">Unlock badges and celebrate your fitness milestones</p>
          </div>
        </div>
      </div>

      {/* Progress Stats */}
      <div className="ach-stats">
        <div className="ach-stat-item">
          <div className="ach-stat-label">Badges Unlocked</div>
          <div className="ach-stat-value">{totalUnlocked}/{ACHIEVEMENTS.length}</div>
          <div className="ach-stat-progress">
            <div className="ach-stat-progress-bar">
              <div className="ach-stat-progress-fill" style={{ width: `${unlockedPct}%` }} />
            </div>
          </div>
        </div>

        <div className="ach-stat-item">
          <div className="ach-stat-label">Total Workouts</div>
          <div className="ach-stat-value">{stats.totalWorkouts}</div>
        </div>

        <div className="ach-stat-item">
          <div className="ach-stat-label">Total Calories</div>
          <div className="ach-stat-value">{stats.totalCalories}</div>
        </div>

        <div className="ach-stat-item">
          <div className="ach-stat-label">Current Streak</div>
          <div className="ach-stat-value">{stats.streak} days</div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="ach-grid">
        {ACHIEVEMENTS.map(achievement => {
          const progress = achievementProgress[achievement.id] || { current: 0, max: 1, unlocked: false };
          const isUnlocked = unlockedAchievements.includes(achievement.id);
          return (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              unlocked={isUnlocked}
              progress={progress.current}
              maxProgress={progress.max}
            />
          );
        })}
      </div>

      {/* Empty State */}
      {history.length === 0 && (
        <div className="ach-empty">
          <div className="ach-empty-icon">🎯</div>
          <h3>Start Your Journey</h3>
          <p>Complete workouts to unlock achievements and earn badges!</p>
        </div>
      )}
    </div>
  );
}
