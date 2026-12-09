import { useState, useEffect } from 'react';
import IssueList from './IssueList';
import IssueForm from './IssueForm';
import './App.css';

const API = 'http://127.0.0.1:8000';

export default function App() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  const fetchIssues = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.append('status', filterStatus);
      if (filterPriority) params.append('priority', filterPriority);
      const res = await fetch(`${API}/issues?${params.toString()}`);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      setIssues(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, filterPriority]);

  const handleSave = async (data) => {
    try {
      const url = editing
        ? `${API}/issues/${editing.id}`
        : `${API}/issues`;
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail?.[0]?.msg || 'Save failed');
      }
      setEditing(null);
      fetchIssues();
    } catch (e) {
      alert(`Error: ${e.message}`);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/issues/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      fetchIssues();
    } catch (e) {
      alert(`Error: ${e.message}`);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: 20 }}>
      <h1>Issues</h1>

      <div style={{ marginBottom: 16 }}>
        <label>Status filter: </label>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="">All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Closed</option>
        </select>

        <label style={{ marginLeft: 16 }}>Priority filter: </label>
        <select
          value={filterPriority}
          onChange={e => setFilterPriority(e.target.value)}
        >
          <option value="">All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>

      <h2>{editing ? 'Edit issue' : 'Create new issue'}</h2>
      <IssueForm
        initial={editing}
        onSave={handleSave}
        onCancel={editing ? () => setEditing(null) : null}
      />

      <h2>Issues list</h2>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      {!loading && !error && (
        <IssueList
          issues={issues}
          onEdit={setEditing}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}