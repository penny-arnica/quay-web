import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { HelpWidget } from "./HelpWidget";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand">
          <img src="/favicon.svg" alt="" width={32} height={32} />
          <span>Quaystone</span>
        </div>
        <h1>{title}</h1>
        {children}
      </div>
      <footer className="auth-footer">
        <Link to="/signup">Create an account</Link> · <a href="/trust.html">Trust center</a> · <a href="#help=getting started">Help</a>
      </footer>
      <HelpWidget />
    </div>
  );
}
