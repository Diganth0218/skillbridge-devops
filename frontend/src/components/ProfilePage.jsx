import { useState } from 'react';
import { api } from '../api';

export default function ProfilePage({ user, onProfileUpdated, onAccountDeleted }) {
  const [name, setName] = useState(user.name || '');
  const [major, setMajor] = useState(user.major || '');
  const [year, setYear] = useState(user.year || '');
  const [bio, setBio] = useState(user.bio || '');
  const [skillsOffered, setSkillsOffered] = useState(user.skillsOffered || []);
  const [skillsWanted, setSkillsWanted] = useState(user.skillsWanted || []);

  const [newOffer, setNewOffer] = useState({ name: '', proficiency: 'Intermediate', description: '' });
  const [newWant, setNewWant] = useState({ name: '', priority: 'Medium' });
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function addOfferedSkill() {
    if (!newOffer.name.trim()) return;
    setSkillsOffered([...skillsOffered, { ...newOffer, name: newOffer.name.trim() }]);
    setNewOffer({ name: '', proficiency: 'Intermediate', description: '' });
  }

  function addWantedSkill() {
    if (!newWant.name.trim()) return;
    setSkillsWanted([...skillsWanted, { ...newWant, name: newWant.name.trim() }]);
    setNewWant({ name: '', priority: 'Medium' });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      const result = await api.updateProfile({
        name,
        major,
        year,
        bio,
        skillsOffered,
        skillsWanted,
      });
      onProfileUpdated(result.user);
      setStatusMsg('Profile and skills saved successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    setError('');
    try {
      await api.deleteProfile();
      onAccountDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="container pb-5">
      <h3 className="fw-bold mb-3">My Student Profile</h3>
      {statusMsg && <div className="alert alert-success py-2">{statusMsg}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <form onSubmit={handleSave}>
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">Basic Details</h5>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Major</label>
                <input
                  type="text"
                  className="form-control"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Year</label>
                <input
                  type="text"
                  className="form-control"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label">Short Bio</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="card-title mb-3">Skills I Can Teach</h5>
                <div className="row g-2 mb-3">
                  <div className="col-5">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Skill (e.g. React)"
                      value={newOffer.name}
                      onChange={(e) => setNewOffer({ ...newOffer, name: e.target.value })}
                    />
                  </div>
                  <div className="col-4">
                    <select
                      className="form-select form-select-sm"
                      value={newOffer.proficiency}
                      onChange={(e) => setNewOffer({ ...newOffer, proficiency: e.target.value })}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="col-3 d-grid">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={addOfferedSkill}
                    >
                      Add
                    </button>
                  </div>
                  <div className="col-12">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Optional description (topics you can help with)"
                      value={newOffer.description}
                      onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
                    />
                  </div>
                </div>

                {skillsOffered.length === 0 ? (
                  <p className="text-muted small">No skills offered yet.</p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {skillsOffered.map((sk, idx) => (
                      <li
                        key={`${sk.name}-${idx}`}
                        className="list-group-item d-flex justify-content-between align-items-center px-0"
                      >
                        <div>
                          <span className="fw-semibold">{sk.name}</span>{' '}
                          <span className="badge bg-primary-subtle text-primary-emphasis">
                            {sk.proficiency}
                          </span>
                          {sk.description && (
                            <div className="small text-muted">{sk.description}</div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() =>
                            setSkillsOffered(skillsOffered.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="card-title mb-3">Skills I Want to Learn</h5>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Skill (e.g. Python)"
                      value={newWant.name}
                      onChange={(e) => setNewWant({ ...newWant, name: e.target.value })}
                    />
                  </div>
                  <div className="col-3">
                    <select
                      className="form-select form-select-sm"
                      value={newWant.priority}
                      onChange={(e) => setNewWant({ ...newWant, priority: e.target.value })}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div className="col-3 d-grid">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-success"
                      onClick={addWantedSkill}
                    >
                      Add
                    </button>
                  </div>
                </div>

                {skillsWanted.length === 0 ? (
                  <p className="text-muted small">No learning interests added yet.</p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {skillsWanted.map((sk, idx) => (
                      <li
                        key={`${sk.name}-${idx}`}
                        className="list-group-item d-flex justify-content-between align-items-center px-0"
                      >
                        <div>
                          <span className="fw-semibold">{sk.name}</span>{' '}
                          <span className="badge bg-success-subtle text-success-emphasis">
                            {sk.priority} priority
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() =>
                            setSkillsWanted(skillsWanted.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary px-4" disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <div className="card border-danger-subtle shadow-sm mt-5">
        <div className="card-body d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h5 className="card-title text-danger mb-1">Danger Zone</h5>
            <p className="text-muted small mb-0">
              Permanently delete your student account and remove your pending or past learning
              requests.
            </p>
          </div>
          {!confirmDelete ? (
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => setConfirmDelete(true)}
            >
              Delete My Account
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-danger"
                disabled={deleting}
                onClick={handleDeleteAccount}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
