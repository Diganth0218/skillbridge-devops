import { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getAdminOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div className="container text-muted">Loading admin overview...</div>;
  if (error) return <div className="container alert alert-danger">{error}</div>;

  const { summary, users, recentRequests } = data;

  return (
    <div className="container pb-5">
      <h3 className="fw-bold mb-1">Administrator Overview</h3>
      <p className="text-muted mb-4">Platform users, skill inventory, and learning request activity</p>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <div className="text-muted small">Registered Users</div>
            <div className="fs-2 fw-bold text-primary">{summary.totalUsers}</div>
            <small className="text-muted">
              {summary.studentsCount} students / {summary.adminsCount} admin
            </small>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <div className="text-muted small">Offered Skills</div>
            <div className="fs-2 fw-bold text-success">{summary.totalOfferedSkills}</div>
            <small className="text-muted">{summary.totalWantedSkills} skills wanted</small>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <div className="text-muted small">Learning Requests</div>
            <div className="fs-2 fw-bold text-dark">{summary.requests.total}</div>
            <small className="text-muted">{summary.requests.pending} pending</small>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <div className="text-muted small">Accepted / Rejected</div>
            <div className="fs-2 fw-bold text-info">
              {summary.requests.accepted} / {summary.requests.rejected}
            </div>
            <small className="text-muted">Completed decisions</small>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <h5 className="card-title fw-semibold mb-3">Registered Users</h5>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Major</th>
                  <th>Skills Offered</th>
                  <th>Skills Wanted</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="fw-semibold">{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'admin' ? 'bg-dark' : 'bg-primary-subtle text-primary-emphasis'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>{u.major || '-'}</td>
                    <td>{u.skillsOffered.map((s) => s.name).join(', ') || '-'}</td>
                    <td>{u.skillsWanted.map((s) => s.name).join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <h5 className="card-title fw-semibold mb-3">Recent Learning Requests</h5>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Requester</th>
                  <th>Recipient</th>
                  <th>Skill</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((r) => (
                  <tr key={r._id}>
                    <td>{r.requester?.name || 'Unknown'}</td>
                    <td>{r.recipient?.name || 'Unknown'}</td>
                    <td>{r.skillName}</td>
                    <td>
                      <span className="badge bg-secondary">{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
