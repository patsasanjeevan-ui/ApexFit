import { useState } from 'react';
import { useLS } from '../hooks/useLS.js';
import './ProgressGallery.css';

export default function ProgressGallery() {
  const [photos, setPhotos] = useLS('progress_photos', []);
  const [newPhoto, setNewPhoto] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    weight: '',
    image: '',
    measurements: { chest: '', waist: '', hips: '', arms: '' },
  });
  const [showForm, setShowForm] = useState(false);
  const [history] = useLS('fw_history', []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPhoto(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setNewPhoto(prev => ({ ...prev, image: '' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNewPhoto(prev => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleMeasurementChange = (e, key) => {
    const { value } = e.target;
    setNewPhoto(prev => ({
      ...prev,
      measurements: { ...prev.measurements, [key]: value }
    }));
  };

  const handleAddPhoto = () => {
    if (newPhoto.title && newPhoto.date) {
      const photo = {
        id: Math.max(...photos.map(p => p.id), 0) + 1,
        ...newPhoto,
        addedDate: new Date().toISOString(),
      };
      setPhotos([photo, ...photos]);
      setNewPhoto({
        title: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        weight: '',
        image: '',
        measurements: { chest: '', waist: '', hips: '', arms: '' },
      });
      setShowForm(false);
    }
  };

  const handleDeletePhoto = (id) => {
    setPhotos(photos.filter(p => p.id !== id));
  };

  const stats = {
    totalWorkouts: history.length,
    totalCalories: history.reduce((a, h) => a + (h.cal || 0), 0),
    currentStreak: history.length > 0 ? 1 : 0,
  };

  return (
    <div className="page pg-page fade-up">
      {/* Header */}
      <div className="pg-header-section">
        <div className="pg-header-content">
          <div className="pg-header-icon">📸</div>
          <div>
            <h1 className="pg-page-title">Progress Gallery</h1>
            <p className="pg-page-sub">Track your transformation journey with photos and measurements</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="pg-stats">
        <div className="pg-stat-card">
          <div className="pg-stat-icon">📸</div>
          <div className="pg-stat-label">Progress Photos</div>
          <div className="pg-stat-value">{photos.length}</div>
        </div>
        <div className="pg-stat-card">
          <div className="pg-stat-icon">🏋️</div>
          <div className="pg-stat-label">Total Workouts</div>
          <div className="pg-stat-value">{stats.totalWorkouts}</div>
        </div>
        <div className="pg-stat-card">
          <div className="pg-stat-icon">🔥</div>
          <div className="pg-stat-label">Total Calories</div>
          <div className="pg-stat-value">{stats.totalCalories}</div>
        </div>
        <div className="pg-stat-card">
          <div className="pg-stat-icon">🎯</div>
          <div className="pg-stat-label">Progress Tracked</div>
          <div className="pg-stat-value">{photos.length > 0 ? '✓' : '–'}</div>
        </div>
      </div>

      {/* Add Photo Form */}
      {!showForm ? (
        <button className="pg-add-btn" onClick={() => setShowForm(true)}>
          ➕ Add Progress Photo
        </button>
      ) : (
        <div className="pg-form-container">
          <h2 className="pg-form-title">📸 Log Your Progress</h2>
          
          <div className="pg-form-group">
            <label className="pg-label">Photo Title *</label>
            <input
              type="text"
              name="title"
              className="pg-input"
              placeholder="e.g., Month 1 Check-in, Before & After"
              value={newPhoto.title}
              onChange={handleInputChange}
            />
          </div>

          <div className="pg-form-group">
            <label className="pg-label">Date *</label>
            <input
              type="date"
              name="date"
              className="pg-input"
              value={newPhoto.date}
              onChange={handleInputChange}
            />
          </div>

          <div className="pg-form-group">
            <label className="pg-label">Upload Photo</label>
            <input
              type="file"
              accept="image/*"
              className="pg-input pg-file-input"
              onChange={handleFileChange}
            />
            {newPhoto.image && (
              <div className="pg-photo-preview">
                <img src={newPhoto.image} alt="Preview" className="pg-photo-preview-img" />
              </div>
            )}
          </div>

          <div className="pg-form-group">
            <label className="pg-label">Description</label>
            <textarea
              name="description"
              className="pg-textarea"
              placeholder="How are you feeling? What changes have you noticed?"
              value={newPhoto.description}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <div className="pg-form-group">
            <label className="pg-label">Weight (kg)</label>
            <input
              type="number"
              name="weight"
              className="pg-input"
              placeholder="e.g., 75"
              step="0.1"
              value={newPhoto.weight}
              onChange={handleInputChange}
            />
          </div>

          <div className="pg-measurements">
            <h3 className="pg-measurements-title">📏 Body Measurements (optional)</h3>
            <div className="pg-measurements-grid">
              <div className="pg-form-group">
                <label className="pg-label">Chest (cm)</label>
                <input
                  type="number"
                  className="pg-input"
                  step="0.1"
                  value={newPhoto.measurements.chest}
                  onChange={(e) => handleMeasurementChange(e, 'chest')}
                />
              </div>
              <div className="pg-form-group">
                <label className="pg-label">Waist (cm)</label>
                <input
                  type="number"
                  className="pg-input"
                  step="0.1"
                  value={newPhoto.measurements.waist}
                  onChange={(e) => handleMeasurementChange(e, 'waist')}
                />
              </div>
              <div className="pg-form-group">
                <label className="pg-label">Hips (cm)</label>
                <input
                  type="number"
                  className="pg-input"
                  step="0.1"
                  value={newPhoto.measurements.hips}
                  onChange={(e) => handleMeasurementChange(e, 'hips')}
                />
              </div>
              <div className="pg-form-group">
                <label className="pg-label">Arms (cm)</label>
                <input
                  type="number"
                  className="pg-input"
                  step="0.1"
                  value={newPhoto.measurements.arms}
                  onChange={(e) => handleMeasurementChange(e, 'arms')}
                />
              </div>
            </div>
          </div>

          <div className="pg-form-actions">
            <button className="pg-btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="pg-btn-submit" onClick={handleAddPhoto}>Save Progress Entry</button>
          </div>
        </div>
      )}

      {/* Photos Gallery */}
      <div className="pg-gallery">
        {photos.length === 0 ? (
          <div className="pg-empty">
            <div className="pg-empty-icon">📸</div>
            <h3>No Progress Photos Yet</h3>
            <p>Start documenting your fitness journey! Track your transformation with photos and measurements.</p>
          </div>
        ) : (
          <div className="pg-photos-grid">
            {photos.map(photo => (
              <div key={photo.id} className="pg-photo-card">
                <div className="pg-photo-header">
                  <h3 className="pg-photo-title">{photo.title}</h3>
                  <button
                    className="pg-delete-btn"
                    onClick={() => handleDeletePhoto(photo.id)}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>

                {photo.image ? (
                  <div className="pg-photo-placeholder pg-photo-loaded">
                    <img src={photo.image} alt={photo.title} className="pg-photo-loaded-img" />
                  </div>
                ) : (
                  <div className="pg-photo-placeholder">
                    📸 Photo Placeholder
                  </div>
                )}

                <div className="pg-photo-meta">
                  <div className="pg-meta-item">
                    <span className="pg-meta-label">📅 Date:</span>
                    <span className="pg-meta-value">
                      {new Date(photo.date).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  {photo.weight && (
                    <div className="pg-meta-item">
                      <span className="pg-meta-label">⚖️ Weight:</span>
                      <span className="pg-meta-value">{photo.weight} kg</span>
                    </div>
                  )}
                </div>

                {photo.description && (
                  <div className="pg-photo-desc">{photo.description}</div>
                )}

                {Object.values(photo.measurements).some(v => v) && (
                  <div className="pg-measurements-display">
                    {photo.measurements.chest && (
                      <div className="pg-measure">🫀 Chest: {photo.measurements.chest} cm</div>
                    )}
                    {photo.measurements.waist && (
                      <div className="pg-measure">⭕ Waist: {photo.measurements.waist} cm</div>
                    )}
                    {photo.measurements.hips && (
                      <div className="pg-measure">📊 Hips: {photo.measurements.hips} cm</div>
                    )}
                    {photo.measurements.arms && (
                      <div className="pg-measure">💪 Arms: {photo.measurements.arms} cm</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips Section */}
      <div className="pg-tips-section">
        <h2>💡 Tips for Progress Tracking</h2>
        <div className="pg-tips-grid">
          <div className="pg-tip-card">
            <div className="pg-tip-icon">📷</div>
            <h3>Consistent Photos</h3>
            <p>Take photos in the same lighting, time of day, and pose for better comparison</p>
          </div>
          <div className="pg-tip-card">
            <div className="pg-tip-icon">📏</div>
            <h3>Measurements Matter</h3>
            <p>Record body measurements monthly to track changes that the scale won't show</p>
          </div>
          <div className="pg-tip-card">
            <div className="pg-tip-icon">📝</div>
            <h3>Document Progress</h3>
            <p>Write notes about how you feel, energy levels, and non-physical changes</p>
          </div>
          <div className="pg-tip-card">
            <div className="pg-tip-icon">📊</div>
            <h3>Be Patient</h3>
            <p>Real transformation takes time. Review photos every 4-8 weeks for noticeable changes</p>
          </div>
        </div>
      </div>
    </div>
  );
}
