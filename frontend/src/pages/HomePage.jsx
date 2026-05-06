import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PostCard from '../components/PostCard';
import TagBadge from '../components/TagBadge';
import api from '../utils/api';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeTag = searchParams.get('tag') || '';

  useEffect(() => {
    fetchPosts();
    fetchTags();
  }, [activeTag]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = { size: 20 };
      if (activeTag) params.tag = activeTag;
      const res = await api.get('/posts', { params });
      setPosts(res.data.content || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const fetchTags = async () => {
    try {
      const res = await api.get('/tags');
      setTags(res.data);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="page">
      <div className="hero">
        <div className="container">
          <h1>Discover Stories & Ideas</h1>
          <p>A modern platform for writers and readers. Share your stories with the world.</p>
        </div>
      </div>

      <div className="container">
        <div className="posts-layout">
          <div className="posts-grid">
            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : posts.length === 0 ? (
              <div className="empty-state">
                <h3>No posts yet</h3>
                <p>{activeTag ? `No posts tagged "${activeTag}"` : 'Be the first to publish something!'}</p>
              </div>
            ) : (
              posts.map(post => <PostCard key={post.id} post={post} />)
            )}
          </div>

          <aside className="posts-sidebar">
            <div className="sidebar-section">
              <h3>Filter by Tag</h3>
              <div className="sidebar-tags">
                {activeTag && (
                  <TagBadge tag="All" onClick={() => navigate('/')} />
                )}
                {tags.map(t => (
                  <TagBadge
                    key={t.name}
                    tag={t.name}
                    count={t.count}
                    active={activeTag === t.name}
                    onClick={() => navigate(activeTag === t.name ? '/' : `/?tag=${t.name}`)}
                  />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
