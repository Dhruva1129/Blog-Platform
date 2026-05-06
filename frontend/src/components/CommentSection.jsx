import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import api from '../utils/api';

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const res = await api.get(`/posts/${postId}/comments`);
      setComments(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/posts/${postId}/comments`, { content: content.trim() });
      setComments([res.data, ...comments]);
      setContent('');
    } catch (err) { console.error(err); }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${id}`);
      setComments(comments.filter(c => c.id !== id));
    } catch (err) { console.error(err); }
  };

  return (
    <div className="comments-section">
      <h2>Comments ({comments.length})</h2>

      {user ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <textarea
            className="form-input"
            placeholder="Share your thoughts..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={3}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !content.trim()}>
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
          <Link to="/login">Sign in</Link> to leave a comment.
        </p>
      )}

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : comments.length === 0 ? (
        <div className="empty-state"><h3>No comments yet</h3><p>Be the first to share your thoughts!</p></div>
      ) : (
        comments.map(comment => (
          <div key={comment.id} className="comment-item">
            <div className="comment-header">
              <div>
                <span className="comment-author">{comment.authorDisplayName || comment.authorUsername}</span>
                <span className="comment-date" style={{ marginLeft: 12 }}>
                  {format(new Date(comment.createdAt), 'MMM d, yyyy · h:mm a')}
                </span>
              </div>
              {user?.id === comment.authorId && (
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(comment.id)} style={{ padding: '4px 8px' }}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            <div className="comment-body">{comment.content}</div>
          </div>
        ))
      )}
    </div>
  );
}
