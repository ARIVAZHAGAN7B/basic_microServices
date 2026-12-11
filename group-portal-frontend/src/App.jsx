import { useEffect, useState } from 'react';
import Layout from './components/Layout';
import StudentPortal from './pages/StudentPortal';
import AdminPortal from './pages/AdminPortal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function App() {
  const [role, setRole] = useState('student');
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchGroups() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/groups`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to load groups');
      }
      setGroups(data);
    } catch (fetchError) {
      setError(fetchError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGroups();
  }, []);

  return (
    <Layout role={role} onRoleChange={setRole}>
      {loading && <p>Loading groups...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && role === 'student' && (
        <StudentPortal groups={groups} refreshGroups={fetchGroups} />
      )}
      {!loading && !error && role === 'admin' && (
        <AdminPortal groups={groups} refreshGroups={fetchGroups} />
      )}
    </Layout>
  );
}
