export default function IssueList({ issues, onEdit, onDelete }) {
  if (issues.length === 0) {
    return <p>No issues yet</p>;
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {issues.map(issue => (
        <li
          key={issue.id}
          style={{
            border: '1px solid #ccc',
            padding: 10,
            marginBottom: 8,
            borderRadius: 4,
          }}
        >
          <strong>{issue.title}</strong>{' '}
          <span style={{ color: '#666' }}>
            — {issue.status} / {issue.priority}
          </span>
          {issue.description && (
            <p style={{ margin: '4px 0' }}>{issue.description}</p>
          )}
          <button onClick={() => onEdit(issue)}>Edit</button>
          <button
            onClick={() => {
              if (window.confirm('Delete this issue?')) {
                onDelete(issue.id);
              }
            }}
            style={{ marginLeft: 8 }}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}