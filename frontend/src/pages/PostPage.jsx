import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';
import CommentSection from '../components/CommentSection';
import api from '../utils/api';

export default function PostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${slug}`);
        setPost(res.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchPost();
  }, [slug]);

  if (loading) return <div className="page"><div className="loading"><div className="spinner" /></div></div>;
  if (!post) return <div className="page"><div className="container"><div className="empty-state"><h3>Post not found</h3></div></div></div>;

  return (
    <div className="page">
      <article className="post-detail">
        <header className="post-detail-header">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {post.tags?.map(tag => (
              <Link key={tag} to={`/?tag=${tag}`} className="tag-badge">{tag}</Link>
            ))}
          </div>
          <h1>{post.title}</h1>
          <div className="post-detail-meta">
            <div className="post-detail-author">
              <UserIcon size={16} />
              <Link to={`/profile/${post.authorUsername}`}>
                {post.authorDisplayName || post.authorUsername}
              </Link>
            </div>
            {post.publishedAt && (
              <span><Calendar size={14} /> {format(new Date(post.publishedAt), 'MMMM d, yyyy')}</span>
            )}
          </div>
        </header>
        <div className="post-detail-content" dangerouslySetInnerHTML={{ __html: post.content }} />
        <CommentSection postId={post.id} />
      </article>
    </div>
  );
}
