import { useState } from 'react';
import { api } from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    major: '',
    year: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : form;
      const result = mode === 'login' ? await api.login(payload) : await api.register(payload);
      onAuthSuccess(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(email, password) {
    setMode('login');
    setError('');
    setForm((prev) => ({ ...prev, email, password }));
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center align-items-start g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <h2 className="fw-bold text-primary mb-1">SkillBridge</h2>
              <p className="text-muted mb-4">Student Skill Exchange Platform</p>

              <div className="btn-group w-100 mb-4" role="group">
                <button
                  type="button"
                  className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                >
                  Create Account
                </button>
              </div>

              {error && <div className="alert alert-danger py-2">{error}</div>}

              <form onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Jordan Lee"
                      />
                    </div>
                    <div className="row g-2 mb-3">
                      <div className="col-7">
                        <label className="form-label">Major / Department</label>
                        <input
                          type="text"
                          className="form-control"
                          value={form.major}
                          onChange={(e) => setForm({ ...form, major: e.target.value })}
                          placeholder="Computer Science"
                        />
                      </div>
                      <div className="col-5">
                        <label className="form-label">Year</label>
                        <input
                          type="text"
                          className="form-control"
                          value={form.year}
                          onChange={(e) => setForm({ ...form, year: e.target.value })}
                          placeholder="Junior"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="student@skillbridge.edu"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In to SkillBridge'
                    : 'Register Student Account'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm bg-white">
            <div className="card-body p-4">
              <h5 className="fw-semibold mb-2">Seeded Demo Accounts</h5>
              <p className="text-muted small mb-3">
                Click any account below to pre-fill credentials for quick classroom demonstration.
              </p>
              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary text-start"
                  onClick={() => fillDemo('alice@skillbridge.edu', 'Demo@123')}
                >
                  <div className="fw-semibold">Alice Johnson (Student)</div>
                  <small className="text-muted">Teaches React, JS &bull; Wants Python, Docker</small>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary text-start"
                  onClick={() => fillDemo('bob@skillbridge.edu', 'Demo@123')}
                >
                  <div className="fw-semibold">Bob Patel (Student)</div>
                  <small className="text-muted">Teaches Python, SQL &bull; Wants React, UI Design</small>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-dark text-start"
                  onClick={() => fillDemo('admin@skillbridge.edu', 'Admin@123')}
                >
                  <div className="fw-semibold">Platform Admin (Administrator)</div>
                  <small className="text-muted">Views platform users and learning activity</small>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
