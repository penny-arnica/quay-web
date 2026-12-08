import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export function Signup() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ companyName: "", name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: event.target.value });

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/auth/signup", form);
      await refresh();
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-up failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Start invoicing with Quaystone">
      <form onSubmit={onSubmit} className="stack">
        <label>
          Company name
          <input value={form.companyName} onChange={update("companyName")} required />
        </label>
        <label>
          Your name
          <input value={form.name} onChange={update("name")} required />
        </label>
        <label>
          Work email
          <input type="email" value={form.email} onChange={update("email")} required />
        </label>
        <label>
          Password
          <input type="password" minLength={10} value={form.password} onChange={update("password")} required />
          <small className="muted">At least 10 characters.</small>
        </label>
        {error && <div className="error">{error}</div>}
        <button className="primary" disabled={busy}>
          Create account
        </button>
        <span className="small">
          Already have an account? <Link to="/login">Sign in</Link>
        </span>
      </form>
    </AuthCard>
  );
}
