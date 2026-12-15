import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import RequestModal from './RequestModal';

export default function MarketplacePage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [proficiency, setProficiency] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modalTarget, setModalTarget] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getStudents({ search, skill, proficiency });
      setStudents(data.students);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, skill, proficiency]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadStudents();
  }

  return (
    <div className="container pb-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold mb-0">Skill Marketplace</h3>
          <small className="text-muted">
            Browse peers and filter by skill name or proficiency level
          </small>
        </div>
      </div>

      {toast && <div className="alert alert-success py-2">{toast}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <form onSubmit={handleFilterSubmit} className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search student, major, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Filter offered skill (e.g. Python)"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
              >
                <option value="">All Proficiencies</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="col-md-2 d-grid">
              <button type="submit" className="btn btn-primary">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="text-muted">Loading student skill listings...</div>
      ) : students.length === 0 ? (
        <div className="alert alert-info">No student profiles match your current filters.</div>
      ) : (
        <div className="row g-4">
          {students.map((student) => (
            <div key={student.id} className="col-md-6">
              <div className="card shadow-sm border-0 h-100">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 className="fw-bold mb-0">{student.name}</h5>
                      <small className="text-muted">
                        {[student.major, student.year].filter(Boolean).join(' • ') || 'Student'}
                      </small>
                    </div>
                  </div>
                  {student.bio && <p className="small text-secondary mb-3">{student.bio}</p>}

                  <div className="mb-2">
                    <div className="small fw-semibold text-uppercase text-muted mb-1">
                      Can Teach
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {student.skillsOffered.length === 0 ? (
                        <span className="text-muted small">None listed</span>
                      ) : (
                        student.skillsOffered.map((sk, idx) => (
                          <span key={idx} className="badge bg-primary">
                            {sk.name} ({sk.proficiency})
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="small fw-semibold text-uppercase text-muted mb-1">
                      Wants to Learn
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {student.skillsWanted.length === 0 ? (
                        <span className="text-muted small">None listed</span>
                      ) : (
                        student.skillsWanted.map((sk, idx) => (
                          <span key={idx} className="badge bg-light text-dark border">
                            {sk.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-auto">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => setModalTarget({ student })}
                    >
                      Send Learning Request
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
