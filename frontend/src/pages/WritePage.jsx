import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Save } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import api from '../utils/api';

export default function WritePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleTagKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (!tags.includes(tag)) setTags([...tags, tag]);
      setTagInput('');
    }
    if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (t) => setTags(tags.filter(tag => tag !== t));

  const handleSubmit = async (status) => {
    if (!title.trim()) { setError('Title is required'); return; }
    if (!content.trim() || content === '<p></p>') { setError('Content is required'); return; }
    setSaving(true); setError('');
    try {
      const res = await api.post('/posts', { title, content, tags, status });
      navigate(`/post/${res.data.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post');
    }
    setSaving(false);
  };

  return (
    <div className="page">
      <div className="container-sm">
        <div className="write-page-header">
          <h1>Write a Post</h1>
          <div className="write-actions">
            <button className="btn btn-secondary" onClick={() => handleSubmit('DRAFT')} disabled={saving}>
              <Save size={16} /> Save Draft
            </button>
            <button className="btn btn-primary" onClick={() => handleSubmit('PUBLISHED')} disabled={saving}>
              <Send size={16} /> Publish
            </button>
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <input
            type="text" className="form-input" placeholder="Post title..."
            value={title} onChange={e => setTitle(e.target.value)}
            style={{ fontSize: '1.5rem', fontWeight: 700, padding: '16px' }}
          />
        </div>

        <div className="form-group">
          <label>Tags</label>
          <div className="tags-input-wrapper">
            {tags.map(t => (
              <span key={t} className="tag-chip">{t} <button onClick={() => removeTag(t)}>×</button></span>
            ))}
            <input
              placeholder="Add tag and press Enter..."
              value={tagInput} onChange={e => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
            />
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
