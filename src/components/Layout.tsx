import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { HelpWidget } from "./HelpWidget";

export function Layout() {
  const { user, company, signOut } = useAuth();
  const navigate = useNavigate();

  const onSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="shell">
      <aside className="sidebar" style={{ borderTopColor: company?.brandColor }}>
        <div className="brand">
          <img src="/favicon.svg" alt="" width={28} height={28} />
          <span>Quaystone</span>
        </div>
        <div className="company-name">{company?.name}</div>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/invoices">Invoices</NavLink>
          <NavLink to="/customers">Customers</NavLink>
          <NavLink to="/settings">Settings</NavLink>
          {user?.role === "admin" && <NavLink to="/admin">Admin console</NavLink>}
        </nav>
        <div className="sidebar-footer">
          <div className="whoami">
            {user?.name}
            <small>{user?.email}</small>
          </div>
          <button type="button" className="link" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
      <HelpWidget />
    </div>
  );
}

export function PageHeader({ title, actions }: { title: string; actions?: React.ReactNode }) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      <div className="actions">{actions}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}
