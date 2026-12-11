import { useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function StudentPortal({ groups, refreshGroups }) {
  const [tierFilter, setTierFilter] = useState('ALL');
  const [vacancyOnly, setVacancyOnly] = useState(false);
  const [message, setMessage] = useState('');

  const filteredGroups = useMemo(() => {
    return groups.filter((group) => {
      const tierMatch = tierFilter === 'ALL' || group.tier === tierFilter;
      const vacancyMatch = !vacancyOnly || Number(group.vacancies) > 0;
      return tierMatch && vacancyMatch;
    });
  }, [groups, tierFilter, vacancyOnly]);

  async function handleJoin(groupId) {
    setMessage('Submitting request...');

    try {
      const response = await fetch(`${API_URL}/join-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: 'STU9999',
          group_id: groupId
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit');
      }

      setMessage('Join request submitted successfully.');
      refreshGroups();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section>
      <div className="card">
        <h2>Group Directory</h2>
        <p>Find groups by tier and vacancy, then submit join requests.</p>
        <div className="filters">
          <select value={tierFilter} onChange={(event) => setTierFilter(event.target.value)}>
            <option value="ALL">All Tiers</option>
            <option value="A">Tier A</option>
            <option value="B">Tier B</option>
            <option value="C">Tier C</option>
            <option value="D">Tier D</option>
          </select>
          <label>
            <input
              type="checkbox"
              checked={vacancyOnly}
              onChange={(event) => setVacancyOnly(event.target.checked)}
            />
            Vacancy only
          </label>
        </div>
      </div>

      {message && <p className="banner">{message}</p>}

      <div className="grid">
        {filteredGroups.map((group) => (
          <article key={group.group_id} className="card">
            <h3>{group.group_name}</h3>
            <p>Code: {group.group_code}</p>
            <p>Tier: {group.tier}</p>
            <p>Status: {group.status}</p>
            <p>
              Members: {group.current_size}/{group.max_size} • Vacancies: {group.vacancies}
            </p>
            <button
              disabled={!group.accepting_applications || Number(group.vacancies) <= 0}
              onClick={() => handleJoin(group.group_id)}
            >
              {group.accepting_applications ? 'Apply to Join' : 'Not Accepting'}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
