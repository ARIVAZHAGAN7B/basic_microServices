import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function AdminPortal({ groups, refreshGroups }) {
  const [dashboard, setDashboard] = useState(null);
  const [message, setMessage] = useState('');

  async function fetchDashboard() {
    try {
      const response = await fetch(`${API_URL}/admin/dashboard`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch dashboard');
      }
      setDashboard(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function updateStatus(groupId, status) {
    setMessage('Updating status...');
    try {
      const response = await fetch(`${API_URL}/admin/groups/${groupId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          actor_id: 'FACULTY_ADMIN_1',
          reason_code: 'admin_console_change'
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update');
      }
      setMessage('Group status updated successfully.');
      refreshGroups();
      fetchDashboard();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section>
      <div className="card">
        <h2>Admin Control Panel</h2>
        <p>Manage group state and monitor pending approvals.</p>
      </div>

      {message && <p className="banner">{message}</p>}

      {dashboard && (
        <div className="stats-row">
          <div className="card stat">
            <h3>{dashboard.groupStats.total_groups}</h3>
            <p>Total Groups</p>
          </div>
          <div className="card stat">
            <h3>{dashboard.groupStats.active_groups || 0}</h3>
            <p>Active Groups</p>
          </div>
          <div className="card stat">
            <h3>{dashboard.requestStats.pending_requests || 0}</h3>
            <p>Pending Requests</p>
          </div>
        </div>
      )}

      <div className="grid">
        {groups.map((group) => (
          <article key={group.group_id} className="card">
            <h3>
              {group.group_name} ({group.tier})
            </h3>
            <p>Current status: {group.status}</p>
            <div className="button-row">
              <button onClick={() => updateStatus(group.group_id, 'Active')}>Activate</button>
              <button onClick={() => updateStatus(group.group_id, 'Frozen')}>Freeze</button>
              <button onClick={() => updateStatus(group.group_id, 'Empty')}>Mark Empty</button>
            </div>
          </article>
        ))}
      </div>

      {dashboard && (
        <div className="card">
          <h3>Recent Audit Logs</h3>
          <ul>
            {dashboard.recentAuditLogs.map((log, index) => (
              <li key={`${log.action_time}-${index}`}>
                {log.action_time}: {log.actor_id} → {log.action_type} ({log.reason_code})
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
