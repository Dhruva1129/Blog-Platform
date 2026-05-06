import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Save } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import api from '../utils/api';

export default function EditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/id/${id}`);
        setTitle(res.data.title);
        setContent(res.data.content);
        setTags(res.data.tags || []);
        setStatus(res.data.status);
      } catch (err) { setError('Failed to load post'); }
      setLoading(false);
    };
    fetchPost();
  }, [id]);

  const handleTagKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (!tags.includes(tag)) setTags([...tags, tag]);
      setTagInput('');
    }
    if (e.key === 'Backspace' && !tagInput && tags.length > 0) setTags(tags.slice(0, -1));
  };

  const removeTag = (t) => setTags(tags.filter(tag => tag !== t));

  const handleSubmit = async (newStatus) => {
    if (!title.trim() || !content.trim()) { setError('Title and content are required'); return; }
    setSaving(true); setError('');
    try {
      const res = await api.put(`/posts/${id}`, { title, content, tags, status: newStatus });
      navigate(`/post/${res.data.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    }
    setSaving(false);
  };

  if (loading) return <div className="page"><div className="loading"><div className="spinner" /></div></div>;

  return (
    <div className="page">
      <div className="container-sm">
        <div className="write-page-header">
          <h1>Edit Post</h1>
          <div className="write-actions">
            <button className="btn btn-secondary" onClick={() => handleSubmit('DRAFT')} disabled={saving}>
              <Save size={16} /> Save Draft
            </button>
            <button className="btn btn-primary" onClick={() => handleSubmit('PUBLISHED')} disabled={saving}>
              <Send size={16} /> {status === 'PUBLISHED' ? 'Update' : 'Publish'}
            </button>
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <input type="text" className="form-input" placeholder="Post title..." value={title}
            onChange={e => setTitle(e.target.value)} style={{ fontSize: '1.5rem', fontWeight: 700, padding: '16px' }} />
        </div>
        <div className="form-group">
          <label>Tags</label>
          <div className="tags-input-wrapper">
            {tags.map(t => (
              <span key={t} className="tag-chip">{t} <button onClick={() => removeTag(t)}>×</button></span>
            ))}
            <input placeholder="Add tag and press Enter..." value={tagInput}
              onChange={e => setTagInput(e.target.value)} onKeyDown={handleTagKeyDown} />
          </div>
        </div>
        <div className="form-group">
          <label>Content</label>
          <RichTextEditor content={content} onChange={setContent} />
        </div>
      </div>
    </div>
  );
}
