import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

const STATUS_BADGE = {
  pending: 'bg-warning text-dark',
  accepted: 'bg-success',
  rejected: 'bg-danger',
};

export default function RequestsPage() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getRequests();
      setIncoming(data.incoming);
      setOutgoing(data.outgoing);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function handleAction(id, status) {
    setError('');
    try {
      await api.updateRequestStatus(id, status);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container pb-5">
      <h3 className="fw-bold mb-3">Learning Requests</h3>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      {loading ? (
        <div className="text-muted">Loading requests...</div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="card-title fw-semibold mb-3">
                  Incoming Requests ({incoming.length})
                </h5>
                {incoming.length === 0 ? (
                  <p className="text-muted small">No incoming learning requests yet.</p>
                ) : (
                  <div className="d-grid gap-3">
                    {incoming.map((req) => (
                      <div key={req._id} className="border rounded p-3 bg-light">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong>{req.requester?.name || 'Student'}</strong>
                          <span className={`badge ${STATUS_BADGE[req.status]}`}>{req.status}</span>
                        </div>
                        <div className="small mb-1">
                          Skill requested: <span className="fw-semibold">{req.skillName}</span>
                        </div>
                        {req.message && (
                          <p className="small text-secondary mb-2">“{req.message}”</p>
                        )}
                        {req.status === 'pending' && (
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              onClick={() => handleAction(req._id, 'accepted')}
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleAction(req._id, 'rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="card-title fw-semibold mb-3">
                  Outgoing Requests ({outgoing.length})
                </h5>
                {outgoing.length === 0 ? (
                  <p className="text-muted small">
                    You haven&apos;t sent any learning requests yet.
                  </p>
                ) : (
                  <div className="d-grid gap-3">
                    {outgoing.map((req) => (
                      <div key={req._id} className="border rounded p-3 bg-light">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong>To: {req.recipient?.name || 'Student'}</strong>
                          <span className={`badge ${STATUS_BADGE[req.status]}`}>{req.status}</span>
                        </div>
                        <div className="small mb-1">
                          Skill requested: <span className="fw-semibold">{req.skillName}</span>
                        </div>
                        {req.message && (
                          <p className="small text-secondary mb-0">“{req.message}”</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
