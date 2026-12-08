import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { api } from "../lib/api";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await api.post("/auth/forgot-password", { email });
    setSent(true);
  };

  return (
    <AuthCard title="Reset your password">
      {sent ? (
        <p>If an account exists for {email}, we sent a link to choose a new password. The link expires in one hour.</p>
      ) : (
        <form onSubmit={onSubmit} className="stack">
          <label>
            Work email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoFocus />
          </label>
          <button className="primary">Send reset link</button>
        </form>
      )}
      <Link to="/login" className="small">
        Back to sign in
      </Link>
    </AuthCard>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await api.post("/auth/reset-password", { token: params.get("token"), password });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the password");
    }
  };

  return (
    <AuthCard title="Choose a new password">
      {done ? (
        <p>
          Your password was changed. <Link to="/login">Sign in</Link>
        </p>
      ) : (
        <form onSubmit={onSubmit} className="stack">
          <label>
            New password
            <input type="password" minLength={10} value={password} onChange={(event) => setPassword(event.target.value)} required autoFocus />
          </label>
          {error && <div className="error">{error}</div>}
          <button className="primary">Save password</button>
        </form>
      )}
    </AuthCard>
  );
}
