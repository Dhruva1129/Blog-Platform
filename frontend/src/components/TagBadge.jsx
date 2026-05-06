export default function TagBadge({ tag, active, onClick, count }) {
  return (
    <span className={`tag-badge ${active ? 'active' : ''}`} onClick={onClick}>
      {tag}{count !== undefined && ` (${count})`}
    </span>
  );
}
