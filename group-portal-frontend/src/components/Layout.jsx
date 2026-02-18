export default function Layout({ role, onRoleChange, children }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Group Management Portal</h1>
          <p>Student + Admin workspace (Phase-1)</p>
        </div>
        <div className="role-switch">
          <label htmlFor="role">View as:</label>
          <select id="role" value={role} onChange={(event) => onRoleChange(event.target.value)}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
