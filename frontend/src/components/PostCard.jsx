import { useNavigate } from 'react-router-dom';
import { MessageCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export default function PostCard({ post }) {
  const navigate = useNavigate();

  return (
    <div className="glass-card post-card" onClick={() => navigate(`/post/${post.slug}`)}>
      <div className="post-card-tags">
        {post.tags?.map(tag => (
          <span key={tag} className="tag-badge" onClick={e => { e.stopPropagation(); navigate(`/?tag=${tag}`); }}>
            {tag}
          </span>
        ))}
      </div>
      <h3>{post.title}</h3>
      <p>{post.excerpt}</p>
      <div className="post-card-meta">
        <span>{post.authorDisplayName || post.authorUsername}</span>
        <span><Calendar size={14} /> {post.publishedAt ? format(new Date(post.publishedAt), 'MMM d, yyyy') : 'Draft'}</span>
        <span><MessageCircle size={14} /> {post.commentCount || 0}</span>
      </div>
    </div>
  );
}
