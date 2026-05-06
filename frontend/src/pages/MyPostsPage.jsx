import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenLine, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import api from '../utils/api';

export default function MyPostsPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        const res = await api.get('/posts/my');
        setPosts(res.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchMyPosts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts(posts.filter(p => p.id !== id));
    } catch (err) { console.error(err); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="dashboard-header">
          <h1>My Posts</h1>
          <Link to="/write" className="btn btn-primary"><PenLine size={16} /> New Post</Link>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <h3>No posts yet</h3>
            <p>Start writing your first post!</p>
            <Link to="/write" className="btn btn-primary" style={{ marginTop: 16 }}>Write a Post</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {posts.map(post => (
              <div key={post.id} className="glass-card post-list-item">
                <div className="post-list-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h3 style={{ cursor: 'pointer' }} onClick={() => post.status === 'PUBLISHED' ? navigate(`/post/${post.slug}`) : navigate(`/edit/${post.id}`)}>
                      {post.title}
                    </h3>
                    <span className={`status-badge ${post.status.toLowerCase()}`}>{post.status}</span>
                  </div>
                  <p>
                    {post.createdAt && format(new Date(post.createdAt), 'MMM d, yyyy')}
                    {post.tags?.length > 0 && ` · ${post.tags.join(', ')}`}
                  </p>
                </div>
                <div className="post-list-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/edit/${post.id}`)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(post.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
