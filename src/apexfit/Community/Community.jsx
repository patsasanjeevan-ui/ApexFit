import { useState, useRef } from 'react';
import { useLS } from '../hooks/useLS.js';
import './Community.css';

const EMOJI_OPTIONS = ['😊', '🔥', '💪', '🏋️', '🥗', '🏃'];

const SAMPLE_POSTS = [
  {
    id: 1,
    author: 'Sarah Johnson',
    avatar: '👩‍💼',
    time: '2 hours ago',
    content: 'Just crushed my 50th workout! 💪 The consistency is finally paying off!',
    likes: 24,
    comments: ['Amazing work!', 'So inspiring!', 'Keep it up!', 'Love this energy!', 'Goal unlocked!'],
    achievement: 'Reached 50 workouts milestone'
  },
  {
    id: 2,
    author: 'Mike Chen',
    avatar: '👨‍💻',
    time: '4 hours ago',
    content: 'New personal record on deadlifts! 🏋️ 180kg x 5 reps. Feeling stronger every day!',
    likes: 18,
    comments: ['Nice PR!', 'Strong lift!', 'Keep pushing!'],
    achievement: 'PR unlocked'
  },
  {
    id: 3,
    author: 'Emma Wilson',
    avatar: '👩‍🏫',
    time: '6 hours ago',
    content: 'Started my fat loss journey today. Here\'s to consistency and dedication! 🔥',
    likes: 32,
    comments: ['You got this!', 'So motivating!', 'Stay consistent!'],
    achievement: 'Beginner on the path'
  }
];

function CommunityPost({ post, onLike, onAddComment, onDelete }) {
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const comments = Array.isArray(post.comments) ? post.comments : [];

  const handleLike = () => {
    setLiked(!liked);
    onLike(post.id);
  };

  const handleCommentToggle = () => {
    setShowComments(prev => !prev);
  };

  const handleCommentSubmit = () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText('');
    setShowComments(true);
  };

  const handleShare = async () => {
    const shareText = `${post.author} says: ${post.content}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${post.author} on ApexFit`, text: shareText });
      } catch (error) {
        // user cancelled or browser prevented sharing
        console.debug(error);
      }
      return;
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
        window.alert('Post copied to clipboard for sharing.');
      } catch (error) {
        console.error(error);
        window.alert('Unable to copy post. Please share manually.');
      }
      return;
    }
    window.alert('Share feature is not available in this browser.');
  };

  const totalComments = comments.length;

  return (
    <div className="comm-post">
      <div className="comm-post-header">
        <div className="comm-user-info">
          <div className="comm-avatar">{post.avatar}</div>
          <div className="comm-user-details">
            <div className="comm-author">{post.author}</div>
            <div className="comm-time">{post.time}</div>
          </div>
        </div>
        {post.achievement && (
          <div className="comm-badge">🏆 {post.achievement}</div>
        )}
      </div>

      <div className="comm-content">{post.content}</div>

      <div className="comm-actions">
        <button className={`comm-action ${liked ? 'liked' : ''}`} onClick={handleLike}>
          ❤️ {post.likes + (liked ? 1 : 0)} Likes
        </button>
        <button className="comm-action" onClick={handleCommentToggle}>
          💬 {totalComments} Comments
        </button>
        <button className="comm-action" onClick={handleShare}>
          📤 Share
        </button>
        <button className="comm-action comm-delete" onClick={() => onDelete(post.id)}>
          🗑 Delete
        </button>
      </div>

      {showComments && (
        <div className="comm-comments-panel">
          <div className="comm-comments-list">
            {comments.length === 0 ? (
              <div className="comm-comments-empty">No comments yet. Be the first to reply!</div>
            ) : (
              comments.map((comment, idx) => (
                <div key={idx} className="comm-comment-item">{comment}</div>
              ))
            )}
          </div>
          <div className="comm-comment-form">
            <input
              type="text"
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder="Write a quick comment..."
            />
            <button className="comm-comment-submit" onClick={handleCommentSubmit} disabled={!commentText.trim()}>
              Reply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Community() {
  const [myPosts, setMyPosts] = useLS('community_posts', []);
  const [newPost, setNewPost] = useState('');
  const [history] = useLS('fw_history', []);
  const [posts, setPosts] = useState(SAMPLE_POSTS);
  const [nextEmojiIndex, setNextEmojiIndex] = useState(0);
  const fileInputRef = useRef(null);

  const handlePostSubmit = () => {
    if (newPost.trim() === '') return;

    const post = {
      id: Math.max(...posts.map(p => p.id), 0) + 1,
      author: 'You',
      avatar: '😊',
      time: 'just now',
      content: newPost,
      likes: 0,
      comments: [],
      achievement: history.length % 10 === 0 ? '🎉 Milestone Achieved' : null
    };

    setPosts([post, ...posts]);
    setMyPosts([...myPosts, post]);
    setNewPost('');
  };

  const handleAddComment = (postId, comment) => {
    setPosts(prev => prev.map(post => post.id === postId ? {
      ...post,
      comments: [comment, ...((post.comments && Array.isArray(post.comments)) ? post.comments : [])]
    } : post));
  };

  const handleDeletePost = (postId) => {
    if (!window.confirm('Delete this post?')) return;
    setPosts(prev => prev.filter(post => post.id !== postId));
  };

  const handleAddEmoji = () => {
    const emoji = EMOJI_OPTIONS[nextEmojiIndex] || '😊';
    setNewPost(prev => `${prev}${prev ? ' ' : ''}${emoji}`);
    setNextEmojiIndex((nextEmojiIndex + 1) % EMOJI_OPTIONS.length);
  };

  const handleAddPhoto = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setNewPost(prev => `${prev}${prev ? ' ' : ''}📷 ${file.name}`);
    event.target.value = '';
  };

  const handleAddLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`;
          setNewPost(prev => `${prev}${prev ? ' ' : ''}📍 ${coords}`);
        },
        () => {
          const location = window.prompt('Enter a location or gym name');
          if (location) setNewPost(prev => `${prev}${prev ? ' ' : ''}📍 ${location}`);
        },
        { timeout: 8000 }
      );
    } else {
      const location = window.prompt('Enter a location or gym name');
      if (location) setNewPost(prev => `${prev}${prev ? ' ' : ''}📍 ${location}`);
    }
  };

  const handleLike = (postId) => {
    // In a real app, this would update the backend
    console.log(`Liked post ${postId}`);
  };

  return (
    <div className="page comm-page fade-up">
      {/* Header */}
      <div className="comm-header-section">
        <div className="comm-header-content">
          <div className="comm-header-icon">👥</div>
          <div>
            <h1 className="comm-page-title">Community</h1>
            <p className="comm-page-sub">Connect, share, and inspire each other</p>
          </div>
        </div>
      </div>

      {/* Community Stats */}
      <div className="comm-stats">
        <div className="comm-stat">
          <div className="comm-stat-value">2,847</div>
          <div className="comm-stat-label">Active Members</div>
        </div>
        <div className="comm-stat">
          <div className="comm-stat-value">{posts.length}</div>
          <div className="comm-stat-label">Posts Today</div>
        </div>
        <div className="comm-stat">
          <div className="comm-stat-value">12.5K</div>
          <div className="comm-stat-label">Total Workouts</div>
        </div>
        <div className="comm-stat">
          <div className="comm-stat-value">🏆</div>
          <div className="comm-stat-label">Weekly Challenge</div>
        </div>
      </div>

      {/* New Post */}
      <div className="comm-post-composer">
        <input type="file" ref={fileInputRef} accept="image/*" onChange={handlePhotoSelected} style={{ display: 'none' }} />
        <div className="comm-composer-header">
          <div className="comm-composer-avatar">😊</div>
          <div className="comm-composer-input-wrapper">
            <textarea
              className="comm-composer-input"
              placeholder="Share your achievement, motivation, or progress! 💪"
              value={newPost}
              onChange={e => setNewPost(e.target.value)}
              rows="3"
            />
          </div>
        </div>
        <div className="comm-composer-actions">
          <div className="comm-composer-tools">
            <button className="comm-tool-btn" title="Add photo" type="button" onClick={handleAddPhoto}>📷</button>
            <button className="comm-tool-btn" title="Add emoji" type="button" onClick={handleAddEmoji}>😊</button>
            <button className="comm-tool-btn" title="Add location" type="button" onClick={handleAddLocation}>📍</button>
          </div>
          <button
            className="comm-post-btn"
            onClick={handlePostSubmit}
            disabled={newPost.trim() === ''}
          >
            Post
          </button>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="comm-feed">
        <div className="comm-feed-header">
          <h2>📰 Feed</h2>
          <div className="comm-filters">
            <button className="comm-filter-btn active">Recent</button>
            <button className="comm-filter-btn">Popular</button>
            <button className="comm-filter-btn">Following</button>
          </div>
        </div>

        <div className="comm-posts">
          {posts.map(post => (
            <CommunityPost
              key={post.id}
              post={post}
              onLike={handleLike}
              onAddComment={handleAddComment}
              onDelete={handleDeletePost}
            />
          ))}
        </div>
      </div>

      {/* Trending Section */}
      <div className="comm-trending">
        <h2>🔥 Trending</h2>
        <div className="comm-trending-list">
          <div className="comm-trending-item">
            <div className="comm-trending-rank">1</div>
            <div className="comm-trending-content">
              <div className="comm-trending-title">#ConsistencyWins</div>
              <div className="comm-trending-count">1.2K posts</div>
            </div>
          </div>
          <div className="comm-trending-item">
            <div className="comm-trending-rank">2</div>
            <div className="comm-trending-content">
              <div className="comm-trending-title">#FitnessJourney</div>
              <div className="comm-trending-count">956 posts</div>
            </div>
          </div>
          <div className="comm-trending-item">
            <div className="comm-trending-rank">3</div>
            <div className="comm-trending-content">
              <div className="comm-trending-title">#WorkoutMotivation</div>
              <div className="comm-trending-count">842 posts</div>
            </div>
          </div>
          <div className="comm-trending-item">
            <div className="comm-trending-rank">4</div>
            <div className="comm-trending-content">
              <div className="comm-trending-title">#TransformationTuesday</div>
              <div className="comm-trending-count">734 posts</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
