import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { issuesApi, vesselsApi } from '@/lib/api';
import { Issue, Vessel, UserRole } from '@/types';
import { isAuthenticated, isCrew } from '@/lib/auth';

export default function MyIssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [vessels, setVessels] = useState<Record<number, Vessel>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) return;

    const fetchData = async () => {
      try {
        const [issuesData, vesselsData] = await Promise.all([
          issuesApi.getAll(),
          vesselsApi.getAll(),
        ]);

        setIssues(issuesData);
        const vesselsMap: Record<number, Vessel> = {};
        vesselsData.forEach((v) => {
          vesselsMap[v.id] = v;
        });
        setVessels(vesselsMap);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load issues');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (!isAuthenticated()) {
    return <ProtectedRoute><div></div></ProtectedRoute>;
  }

  if (!isCrew()) {
    return (
      <ProtectedRoute allowedRoles={[UserRole.CREW_MEMBER]}>
        <div>Access denied. Crew members only.</div>
      </ProtectedRoute>
    );
  }

  const getRecommendation = (issue: Issue): string => {
    if (issue.priority === 'High') {
      return 'Immediate attention required. Contact maintenance team.';
    }
    if (issue.priority === 'Med') {
      return 'Schedule inspection within 7 days.';
    }
    return 'Monitor and address during next scheduled maintenance.';
  };

  return (
    <ProtectedRoute allowedRoles={[UserRole.CREW_MEMBER]}>
      <div>
        <h1>My Issues</h1>
        {loading && <div className="loading">Loading issues...</div>}
        {error && <div className="error">{error}</div>}
        {!loading && !error && issues.length === 0 && (
          <div className="empty">No issues reported yet</div>
        )}
        {!loading && !error && issues.length > 0 && (
          <div>
            {issues.map((issue) => (
              <div key={issue.id} className="card">
                <div className="cardTitle">
                  {vessels[issue.vesselId]?.name || `Vessel #${issue.vesselId}`} - {issue.category}
                </div>
                <p><strong>Status:</strong> <span className={`badge badge${issue.status}`}>{issue.status}</span></p>
                <p><strong>Priority:</strong> <span className={`badge badge${issue.priority}`}>{issue.priority}</span></p>
                <p><strong>Description:</strong> {issue.description}</p>
                <p><strong>Reported:</strong> {new Date(issue.createdAt).toLocaleString()}</p>
                <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '4px' }}>
                  <strong>Recommendation:</strong> {getRecommendation(issue)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
