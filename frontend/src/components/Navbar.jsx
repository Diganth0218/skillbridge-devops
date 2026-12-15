export default function Navbar({ user, activeTab, onSelectTab, onLogout }) {
  const navItems =
    user.role === 'admin'
      ? [{ id: 'admin', label: 'Admin Overview' }]
      : [
          { id: 'marketplace', label: 'Skill Marketplace' },
          { id: 'matches', label: 'Skill Matches' },
          { id: 'requests', label: 'Learning Requests' },
          { id: 'profile', label: 'My Profile' },
        ];

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
      <div className="container">
        <span className="navbar-brand fw-bold">
          SkillBridge <span className="badge bg-light text-primary ms-1">Student Exchange</span>
        </span>
        <div className="d-flex flex-wrap align-items-center gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn btn-sm ${
                activeTab === item.id ? 'btn-light text-primary fw-semibold' : 'btn-outline-light'
              }`}
              onClick={() => onSelectTab(item.id)}
            >
              {item.label}
            </button>
          ))}
          <span className="text-white-50 small ms-2 d-none d-md-inline">
            {user.name} ({user.role})
          </span>
          <button type="button" className="btn btn-sm btn-warning ms-2" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
