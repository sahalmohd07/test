import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '@/components/ProtectedRoute';
import { vesselsApi, maintenanceApi } from '@/lib/api';
import { Vessel, VesselStatus, UserRole } from '@/types';
import { isAuthenticated, isAdmin } from '@/lib/auth';

export default function AdminVesselsPage() {
  const router = useRouter();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingVessel, setEditingVessel] = useState<Vessel | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);

  // Form state
  const [name, setName] = useState('');
  const [imo, setImo] = useState('');
  const [flag, setFlag] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState<VesselStatus>(VesselStatus.ACTIVE);
  const [lastInspectionDate, setLastInspectionDate] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) return;

    fetchVessels();
  }, []);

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

  const handleCreate = () => {
    setEditingVessel(null);
    setName('');
    setImo('');
    setFlag('');
    setType('');
    setStatus(VesselStatus.ACTIVE);
    setLastInspectionDate(new Date().toISOString().split('T')[0]);
    setShowForm(true);
  };

  const handleEdit = (vessel: Vessel) => {
    setEditingVessel(vessel);
    setName(vessel.name);
    setImo(vessel.imo);
    setFlag(vessel.flag);
    setType(vessel.type);
    setStatus(vessel.status);
    setLastInspectionDate(vessel.lastInspectionDate);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this vessel?')) return;

    try {
      await vesselsApi.delete(id);
      fetchVessels();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete vessel');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (editingVessel) {
        await vesselsApi.update(editingVessel.id, {
          name,
          imo,
          flag,
          type,
          status,
          lastInspectionDate,
        });
      } else {
        await vesselsApi.create({
          name,
          imo,
          flag,
          type,
          status,
          lastInspectionDate,
        });
      }
      setShowForm(false);
      fetchVessels();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save vessel');
    }
  };

  const handleMaintenanceScan = async () => {
    setScanning(true);
    setScanResult(null);
    try {
      const result = await maintenanceApi.scan();
      setScanResult(result);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to run maintenance scan');
    } finally {
      setScanning(false);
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1>Manage Vessels</h1>
          <div>
            <button onClick={handleMaintenanceScan} disabled={scanning} className="btn btnSecondary" style={{ marginRight: '1rem' }}>
              {scanning ? 'Scanning...' : 'Run Maintenance Scan'}
            </button>
            <button onClick={handleCreate} className="btn btnPrimary">
              Add Vessel
            </button>
          </div>
        </div>

        {scanResult && (
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h2>Maintenance Scan Results</h2>
            <p><strong>Scanned Vessels:</strong> {scanResult.scannedVessels}</p>
            <p><strong>Timestamp:</strong> {new Date(scanResult.timestamp).toLocaleString()}</p>
            <table style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Vessel</th>
                  <th>IMO</th>
                  <th>Days Since Inspection</th>
                  <th>Open Issues</th>
                  <th>Needs Attention</th>
                  <th>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {scanResult.results.map((result: any, idx: number) => (
                  <tr key={idx}>
                    <td>{result.vesselName}</td>
                    <td>{result.imo}</td>
                    <td>{result.daysSinceInspection}</td>
                    <td>{result.openIssueCount}</td>
                    <td>
                      <span className={result.needsAttention ? 'badge badgeHigh' : 'badge badgeResolved'}>
                        {result.needsAttention ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{result.recommendation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showForm && (
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h2>{editingVessel ? 'Edit Vessel' : 'Create Vessel'}</h2>
            <form onSubmit={handleSubmit} className="form">
              <div className="formGroup">
                <label className="formLabel">Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="formInput"
                />
              </div>
              <div className="formGroup">
                <label className="formLabel">IMO *</label>
                <input
                  type="text"
                  value={imo}
                  onChange={(e) => setImo(e.target.value)}
                  required
                  className="formInput"
                />
              </div>
              <div className="formGroup">
                <label className="formLabel">Flag *</label>
                <input
                  type="text"
                  value={flag}
                  onChange={(e) => setFlag(e.target.value)}
                  required
                  className="formInput"
                />
              </div>
              <div className="formGroup">
                <label className="formLabel">Type *</label>
                <input
                  type="text"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  required
                  className="formInput"
                />
              </div>
              <div className="formGroup">
                <label className="formLabel">Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as VesselStatus)}
                  required
                  className="formSelect"
                >
                  <option value={VesselStatus.ACTIVE}>Active</option>
                  <option value={VesselStatus.INACTIVE}>Inactive</option>
                  <option value={VesselStatus.MAINTENANCE}>Maintenance</option>
                </select>
              </div>
              <div className="formGroup">
                <label className="formLabel">Last Inspection Date *</label>
                <input
                  type="date"
                  value={lastInspectionDate}
                  onChange={(e) => setLastInspectionDate(e.target.value)}
                  required
                  className="formInput"
                />
              </div>
              {error && <div className="error">{error}</div>}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btnPrimary">
                  {editingVessel ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn btnSecondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading && <div className="loading">Loading vessels...</div>}
        {error && !showForm && <div className="error">{error}</div>}
        {!loading && !error && vessels.length === 0 && (
          <div className="empty">No vessels found. Create one to get started.</div>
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
                <th>Actions</th>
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
                  <td>
                    <button
                      onClick={() => handleEdit(vessel)}
                      className="btn btnSecondary"
                      style={{ marginRight: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(vessel.id)}
                      className="btn btnDanger"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                      Delete
                    </button>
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
