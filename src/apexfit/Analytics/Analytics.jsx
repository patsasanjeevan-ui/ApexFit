import { useState, useMemo } from 'react';
import { useLS } from '../hooks/useLS.js';
import './Analytics.css';

const CATEGORIES = ['Strength', 'Cardio', 'Core', 'Beginner', 'Intermediate', 'Advanced', 'Fat Loss'];
const CAT_COLORS = {
  'Strength': '#3B82F6',
  'Cardio': '#EF4444',
  'Core': '#8B5CF6',
  'Beginner': '#34D399',
  'Intermediate': '#FBBF24',
  'Advanced': '#F87171',
  'Fat Loss': '#FF5A1F'
};

export default function Analytics() {
  const [history] = useLS('fw_history', []);
  const [timeRange, setTimeRange] = useState('week'); // week, month, all
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredHistory = useMemo(() => {
    let filtered = history;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(h => h.cat === selectedCategory || h.category === selectedCategory);
    }

    if (timeRange !== 'all') {
      const now = new Date();
      const days = timeRange === 'week' ? 7 : 30;
      const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(h => new Date(h.date) >= cutoff);
    }

    return filtered;
  }, [history, timeRange, selectedCategory]);

  const analytics = useMemo(() => {
    const totalWorkouts = filteredHistory.length;
    const totalCalories = filteredHistory.reduce((a, h) => a + (h.cal || 0), 0);
    const totalSets = filteredHistory.reduce((a, h) => a + (parseInt(h.sets) || 0), 0);
    const totalReps = filteredHistory.reduce((a, h) => a + (parseInt(h.reps) || 0), 0);
    const avgCalories = totalWorkouts > 0 ? Math.round(totalCalories / totalWorkouts) : 0;

    // Category breakdown
    const catBreakdown = {};
    filteredHistory.forEach(h => {
      const cat = h.cat || h.category || 'Unknown';
      if (!catBreakdown[cat]) catBreakdown[cat] = { count: 0, cal: 0 };
      catBreakdown[cat].count++;
      catBreakdown[cat].cal += h.cal || 0;
    });

    // Top exercises
    const exerciseMap = {};
    filteredHistory.forEach(h => {
      const name = h.name || h.exercise || 'Unknown';
      if (!exerciseMap[name]) exerciseMap[name] = { count: 0, totalCal: 0 };
      exerciseMap[name].count++;
      exerciseMap[name].totalCal += h.cal || 0;
    });

    const topExercises = Object.entries(exerciseMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.totalCal - a.totalCal)
      .slice(0, 5);

    // Daily distribution
    const dailyMap = {};
    filteredHistory.forEach(h => {
      const date = h.date?.split('T')[0] || 'Unknown';
      if (!dailyMap[date]) dailyMap[date] = { count: 0, cal: 0 };
      dailyMap[date].count++;
      dailyMap[date].cal += h.cal || 0;
    });

    return { totalWorkouts, totalCalories, totalSets, totalReps, avgCalories, catBreakdown, topExercises, dailyMap };
  }, [filteredHistory]);

  const dailyEntries = Object.entries(analytics.dailyMap)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 14);

  const maxCal = dailyEntries.length > 0
    ? Math.max(...dailyEntries.map(([, d]) => d.cal))
    : 1;

  // Show full-page empty state when no workout history at all
  if (history.length === 0) {
    return (
      <div className="page ana-page fade-up">
        <div className="ana-header-section">
          <div className="ana-header-content">
            <div className="ana-header-icon">📊</div>
            <div>
              <h1 className="ana-page-title">Analytics</h1>
              <p className="ana-page-sub">Deep dive into your workout performance</p>
            </div>
          </div>
        </div>
        <div className="ana-empty-state ana-empty-center">
          <div className="ana-empty-icon-big">📊</div>
          <h3>No Analytics Data Yet</h3>
          <p>Start logging workouts in the <strong>Training</strong> section to unlock detailed insights — calories burned, top exercises, daily trends, and more!</p>
          <div className="ana-empty-cta-row">
            <a href="/fitness" className="btn">⚡ Go to Training</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page ana-page fade-up">
      {/* Header */}
      <div className="ana-header-section">
        <div className="ana-header-content">
          <div className="ana-header-icon">📊</div>
          <div>
            <h1 className="ana-page-title">Analytics</h1>
            <p className="ana-page-sub">Deep dive into your workout performance</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="ana-controls">
        <div className="ana-time-range">
          <button
            className={`ana-btn ${timeRange === 'week' ? 'active' : ''}`}
            onClick={() => setTimeRange('week')}
          >
            📅 Week
          </button>
          <button
            className={`ana-btn ${timeRange === 'month' ? 'active' : ''}`}
            onClick={() => setTimeRange('month')}
          >
            📆 Month
          </button>
          <button
            className={`ana-btn ${timeRange === 'all' ? 'active' : ''}`}
            onClick={() => setTimeRange('all')}
          >
            🗓️ All Time
          </button>
        </div>

        <div className="ana-categories">
          <button
            className={`ana-cat-chip ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('All')}
          >
            All
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`ana-cat-chip ${selectedCategory === cat ? 'active' : ''}`}
              style={selectedCategory === cat ? { '--cat-color': CAT_COLORS[cat] } : {}}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* No data for this filter */}
      {filteredHistory.length === 0 ? (
        <div className="ana-filter-empty">
          <span>🔍</span>
          <p>No workouts found for this filter. Try changing the time range or category.</p>
        </div>
      ) : (
        <>
          {/* Key Metrics */}
          <div className="ana-metrics">
            <div className="ana-metric-card">
              <div className="ana-metric-icon">🏋️</div>
              <div className="ana-metric-label">Total Workouts</div>
              <div className="ana-metric-value">{analytics.totalWorkouts}</div>
            </div>

            <div className="ana-metric-card">
              <div className="ana-metric-icon">🔥</div>
              <div className="ana-metric-label">Total Calories</div>
              <div className="ana-metric-value">{analytics.totalCalories}</div>
            </div>

            <div className="ana-metric-card">
              <div className="ana-metric-icon">📈</div>
              <div className="ana-metric-label">Avg Cal/Workout</div>
              <div className="ana-metric-value">{analytics.avgCalories}</div>
            </div>

            <div className="ana-metric-card">
              <div className="ana-metric-icon">💪</div>
              <div className="ana-metric-label">Total Sets</div>
              <div className="ana-metric-value">{analytics.totalSets}</div>
            </div>

            <div className="ana-metric-card">
              <div className="ana-metric-icon">🔢</div>
              <div className="ana-metric-label">Total Reps</div>
              <div className="ana-metric-value">{analytics.totalReps}</div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="ana-section">
            <h2 className="ana-section-title">📂 Category Breakdown</h2>
            <div className="ana-category-list">
              {Object.entries(analytics.catBreakdown).length === 0 ? (
                <p className="ana-empty-msg">No category data available.</p>
              ) : (
                Object.entries(analytics.catBreakdown)
                  .sort((a, b) => b[1].cal - a[1].cal)
                  .map(([cat, data]) => (
                    <div key={cat} className="ana-category-item">
                      <div className="ana-cat-info">
                        <div
                          className="ana-cat-color"
                          style={{ backgroundColor: CAT_COLORS[cat] || '#999' }}
                        />
                        <div className="ana-cat-details">
                          <div className="ana-cat-name">{cat}</div>
                          <div className="ana-cat-stat">{data.count} workouts</div>
                        </div>
                      </div>
                      <div className="ana-cat-calories">🔥 {data.cal} kcal</div>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Top Exercises */}
          <div className="ana-section">
            <h2 className="ana-section-title">🏆 Top Exercises</h2>
            <div className="ana-exercise-list">
              {analytics.topExercises.length > 0 ? (
                analytics.topExercises.map((ex, idx) => (
                  <div key={idx} className="ana-exercise-item">
                    <div className="ana-ex-rank">#{idx + 1}</div>
                    <div className="ana-ex-info">
                      <div className="ana-ex-name">{ex.name}</div>
                      <div className="ana-ex-stat">{ex.count} times · 🔥 {ex.totalCal} kcal</div>
                    </div>
                    <div className="ana-ex-bar-container">
                      <div className="ana-ex-bar">
                        <div
                          className="ana-ex-bar-fill"
                          style={{
                            width: `${(ex.totalCal / (analytics.topExercises[0]?.totalCal || 1)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="ana-empty-msg">No exercises yet. Start working out! 💪</p>
              )}
            </div>
          </div>

          {/* Daily Insights */}
          {dailyEntries.length > 0 && (
            <div className="ana-section">
              <h2 className="ana-section-title">📅 Daily Insights</h2>
              <div className="ana-daily-grid">
                {dailyEntries.map(([date, data]) => {
                  const pct = maxCal > 0 ? (data.cal / maxCal) * 100 : 5;
                  return (
                    <div key={date} className="ana-daily-card" title={`${date}: ${data.count} workouts, ${data.cal} kcal`}>
                      <div className="ana-daily-bar">
                        <div
                          className="ana-daily-bar-fill"
                          style={{ height: `${Math.max(pct, 5)}%` }}
                        />
                      </div>
                      <div className="ana-daily-label">{new Date(date + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
