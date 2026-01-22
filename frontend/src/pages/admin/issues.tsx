import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { issuesApi, vesselsApi } from '@/lib/api';
import { Issue, Vessel, IssueStatus, IssuePriority, UserRole } from '@/types';
import { isAuthenticated, isAdmin } from '@/lib/auth';

export default function AdminIssuesPage() {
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

  const handleStatusUpdate = async (issueId: number, newStatus: IssueStatus) => {
    try {
      const updated = await issuesApi.update(issueId, { status: newStatus });
      setIssues(issues.map((i) => (i.id === issueId ? updated : i)));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update issue');
    }
  };

  const handlePriorityUpdate = async (issueId: number, newPriority: IssuePriority) => {
    try {
      const updated = await issuesApi.update(issueId, { priority: newPriority });
      setIssues(issues.map((i) => (i.id === issueId ? updated : i)));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update issue');
    }
  };

  if (!isAuthenticated()) {
    return <ProtectedRoute><div></div></ProtectedRoute>;
  }

  if (!isAdmin()) {
    return (
      <ProtectedRoute allowedRoles={[UserRole.FLEET_ADMIN]}>
        <div>Access denied. Admin only.</div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={[UserRole.FLEET_ADMIN]}>
      <div>
        <h1>All Issues</h1>
        {loading && <div className="loading">Loading issues...</div>}
        {error && <div className="error">{error}</div>}
        {!loading && !error && issues.length === 0 && (
          <div className="empty">No issues found</div>
        )}
        {!loading && !error && issues.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Vessel</th>
                <th>Category</th>
                <th>Description</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue.id}>
                  <td>{vessels[issue.vesselId]?.name || `Vessel #${issue.vesselId}`}</td>
                  <td>{issue.category}</td>
                  <td>{issue.description}</td>
                  <td>
                    <select
                      value={issue.priority}
                      onChange={(e) => handlePriorityUpdate(issue.id, e.target.value as IssuePriority)}
                      className="formSelect"
                      style={{ fontSize: '0.875rem', padding: '0.25rem' }}
                    >
                      <option value={IssuePriority.LOW}>Low</option>
                      <option value={IssuePriority.MED}>Med</option>
                      <option value={IssuePriority.HIGH}>High</option>
                    </select>
                  </td>
                  <td>
                    <select
                      value={issue.status}
                      onChange={(e) => handleStatusUpdate(issue.id, e.target.value as IssueStatus)}
                      className="formSelect"
                      style={{ fontSize: '0.875rem', padding: '0.25rem' }}
                    >
                      <option value={IssueStatus.OPEN}>Open</option>
                      <option value={IssueStatus.RESOLVED}>Resolved</option>
                    </select>
                  </td>
                  <td>{new Date(issue.createdAt).toLocaleString()}</td>
                  <td>
                    <span className={`badge badge${issue.status}`}>
                      {issue.status}
                    </span>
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
