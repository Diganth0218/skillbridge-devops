import { useEffect, useState } from 'react';
import { api } from '../api';
import RequestModal from './RequestModal';

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modalTarget, setModalTarget] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getMatches()
      .then((data) => {
        if (active) setMatches(data.matches);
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

  return (
    <div className="container pb-5">
      <h3 className="fw-bold mb-1">Recommended Peer Matches</h3>
      <p className="text-muted mb-4">
        Ranked using clear, explainable criteria based on the skills you want to learn and mutual
        exchange opportunities.
      </p>

      {toast && <div className="alert alert-success py-2">{toast}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      {loading ? (
        <div className="text-muted">Finding matching peers...</div>
      ) : matches.length === 0 ? (
        <div className="alert alert-info">
          No direct skill matches yet. Add skills you want to learn in <strong>My Profile</strong>{' '}
          to discover matching students!
        </div>
      ) : (
        <div className="row g-4">
          {matches.map((match) => (
            <div key={match.student.id} className="col-lg-6">
              <div className="card shadow-sm border-0 h-100">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 className="fw-bold mb-0">{match.student.name}</h5>
                      <small className="text-muted">
                        {[match.student.major, match.student.year].filter(Boolean).join(' • ')}
                      </small>
                    </div>
                    <div className="text-end">
                      <span className="badge bg-primary fs-6">Score: {match.score}</span>
                      {match.isMutual && (
                        <div className="mt-1">
                          <span className="badge bg-success">Mutual Exchange</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="small fw-semibold text-muted text-uppercase mb-1">
                      Why You Matched
                    </div>
                    <ul className="small mb-0 ps-3">
                      {match.reasons.map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() =>
                        setModalTarget({
                          student: match.student,
                          defaultSkill: match.matchedSkills[0]?.name || '',
                        })
                      }
                    >
                      Request {match.matchedSkills[0]?.name || 'Session'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <RequestModal
        target={modalTarget}
        onClose={() => setModalTarget(null)}
        onSent={(msg) => setToast(msg)}
      />
    </div>
  );
}
