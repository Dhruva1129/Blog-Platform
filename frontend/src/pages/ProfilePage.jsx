import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import api from '../utils/api';

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, postsRes] = await Promise.all([
          api.get(`/users/${username}`),
          api.get('/posts', { params: { size: 50 } }),
        ]);
        setProfile(userRes.data);
        setPosts((postsRes.data.content || []).filter(p => p.authorUsername === username));
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchData();
  }, [username]);

  if (loading) return <div className="page"><div className="loading"><div className="spinner" /></div></div>;
  if (!profile) return <div className="page"><div className="container"><div className="empty-state"><h3>User not found</h3></div></div></div>;

  return (
    <div className="page">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.displayName?.charAt(0)?.toUpperCase() || profile.username.charAt(0).toUpperCase()}
        </div>
        <h1>{profile.displayName || profile.username}</h1>
        <p style={{ color: 'var(--text-muted)' }}>@{profile.username}</p>
        {profile.bio && <p style={{ marginTop: 8 }}>{profile.bio}</p>}
      </div>
      <div className="container">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.3rem' }}>Posts by {profile.displayName || profile.username}</h2>
        <div className="posts-grid">
          {posts.length === 0 ? (
            <div className="empty-state"><h3>No published posts yet</h3></div>
          ) : (
            posts.map(post => <PostCard key={post.id} post={post} />)
          )}
        </div>
      </div>
    </div>
  );
}
