import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export function Login() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    await refresh();
    navigate("/");
  };

  const onPassword = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await api.post<{ mfaRequired?: boolean; challenge?: string }>("/auth/login", { email, password });
      if (result.mfaRequired && result.challenge) {
        setChallenge(result.challenge);
      } else {
        await finish();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  const onCode = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/auth/mfa", { challenge, code: code.replace(/\s/g, "") });
      await finish();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code did not work");
    } finally {
      setBusy(false);
    }
  };

  if (challenge) {
    return (
      <AuthCard title="Two-factor sign-in">
        <p className="muted">Enter the 6-digit code from your authenticator app.</p>
        <form onSubmit={onCode} className="stack">
          <label>
            Authentication code
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} onChange={(event) => setCode(event.target.value)} autoFocus required />
          </label>
          {error && <div className="error">{error}</div>}
          <button className="primary" disabled={busy}>
            Verify
          </button>
          <button type="button" className="link" onClick={() => setChallenge(null)}>
            Use a different account
          </button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Sign in">
      <form onSubmit={onPassword} className="stack">
        <label>
          Work email
          <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required autoFocus />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="primary" disabled={busy}>
          Sign in
        </button>
        <Link to="/forgot-password" className="small">
          Forgot your password?
        </Link>
      </form>
    </AuthCard>
  );
}
