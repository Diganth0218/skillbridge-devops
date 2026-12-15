import { useState } from 'react';
import { api } from '../api';

export default function RequestModal({ target, onClose, onSent }) {
  const defaultSkill = target?.defaultSkill || target?.student?.skillsOffered?.[0]?.name || '';
  const [skillName, setSkillName] = useState(defaultSkill);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!target) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.sendRequest({
        recipientId: target.student.id,
        skillName,
        message,
      });
      onSent(`Learning request sent to ${target.student.name} for ${skillName}!`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal d-block bg-dark bg-opacity-50" tabIndex="-1" role="dialog">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">Request Learning Session</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
            </div>
            <div className="modal-body">
              <p className="mb-3">
                Recipient: <strong>{target.student.name}</strong>
              </p>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <div className="mb-3">
                <label className="form-label">Skill to Learn</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="e.g. Python"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Message (optional)</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Introduce yourself and suggest what you could exchange..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
