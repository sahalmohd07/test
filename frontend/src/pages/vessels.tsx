import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '@/components/ProtectedRoute';
import { vesselsApi } from '@/lib/api';
import { Vessel } from '@/types';
import { isAuthenticated } from '@/lib/auth';

export default function VesselsPage() {
  const router = useRouter();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) return;

    const fetchVessels = async () => {
      try {
        const data = await vesselsApi.getAll();
        setVessels(data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load vessels');
      } finally {
        setLoading(false);
      }
    };

    fetchVessels();
  }, []);

  if (!isAuthenticated()) {
    return <ProtectedRoute><div></div></ProtectedRoute>;
  }

  return (
    <ProtectedRoute>
      <div>
        <h1>Vessels</h1>
        {loading && <div className="loading">Loading vessels...</div>}
        {error && <div className="error">{error}</div>}
        {!loading && !error && vessels.length === 0 && (
          <div className="empty">No vessels found</div>
        )}
        {!loading && !error && vessels.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>IMO</th>
                <th>Flag</th>
                <th>Type</th>
                <th>Status</th>
                <th>Last Inspection</th>
                <th>Open Issues</th>
              </tr>
            </thead>
            <tbody>
              {vessels.map((vessel) => (
                <tr key={vessel.id}>
                  <td>{vessel.name}</td>
                  <td>{vessel.imo}</td>
                  <td>{vessel.flag}</td>
                  <td>{vessel.type}</td>
                  <td>
                    <span className={`badge badge${vessel.status}`}>
                      {vessel.status}
                    </span>
                  </td>
                  <td>{new Date(vessel.lastInspectionDate).toLocaleDateString()}</td>
                  <td>
                    {vessel.openIssueCount !== undefined && (
                      <span className={vessel.openIssueCount > 0 ? 'badge badgeHigh' : 'badge badgeResolved'}>
                        {vessel.openIssueCount}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </ProtectedRoute>
  );
}
