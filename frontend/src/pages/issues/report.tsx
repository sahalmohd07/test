import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '@/components/ProtectedRoute';
import { issuesApi, vesselsApi } from '@/lib/api';
import { Vessel, IssuePriority, UserRole } from '@/types';
import { isAuthenticated, isCrew } from '@/lib/auth';

export default function ReportIssuePage() {
  const router = useRouter();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [vesselId, setVesselId] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<IssuePriority>(IssuePriority.MED);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) return;

    const fetchVessels = async () => {
      try {
        const data = await vesselsApi.getAll();
        setVessels(data);
        if (data.length > 0) {
          setVesselId(data[0].id);
        }
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load vessels');
      }
    };

    fetchVessels();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!vesselId) {
      setError('Please select a vessel');
      return;
    }

    setLoading(true);

    try {
      await issuesApi.create({
        vesselId: Number(vesselId),
        category,
        description,
        priority,
      });
      setSuccess(true);
      setCategory('');
      setDescription('');
      setTimeout(() => {
        router.push('/issues/my');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create issue');
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <ProtectedRoute allowedRoles={[UserRole.CREW_MEMBER]}>
      <div>
        <h1>Report Issue</h1>
        <form onSubmit={handleSubmit} className="form">
          <div className="formGroup">
            <label htmlFor="vessel" className="formLabel">
              Vessel *
            </label>
            <select
              id="vessel"
              value={vesselId}
              onChange={(e) => setVesselId(e.target.value ? Number(e.target.value) : '')}
              required
              className="formSelect"
            >
              <option value="">Select a vessel</option>
              {vessels.map((vessel) => (
                <option key={vessel.id} value={vessel.id}>
                  {vessel.name} ({vessel.imo})
                </option>
              ))}
            </select>
          </div>

          <div className="formGroup">
            <label htmlFor="category" className="formLabel">
              Category *
            </label>
            <input
              id="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="formInput"
              placeholder="e.g., Engine, Navigation, Safety"
            />
          </div>

          <div className="formGroup">
            <label htmlFor="description" className="formLabel">
              Description *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="formTextarea"
              placeholder="Describe the issue in detail..."
            />
          </div>

          <div className="formGroup">
            <label htmlFor="priority" className="formLabel">
              Priority *
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as IssuePriority)}
              required
              className="formSelect"
            >
              <option value={IssuePriority.LOW}>Low</option>
              <option value={IssuePriority.MED}>Med</option>
              <option value={IssuePriority.HIGH}>High</option>
            </select>
          </div>

          {error && <div className="error">{error}</div>}
          {success && (
            <div style={{ color: '#10b981', marginBottom: '1rem' }}>
              Issue reported successfully! Redirecting...
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btnPrimary">
            {loading ? 'Submitting...' : 'Submit Issue'}
          </button>
        </form>
      </div>
    </ProtectedRoute>
  );
}
