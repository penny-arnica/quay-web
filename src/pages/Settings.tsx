import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/Layout";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { date, money } from "../lib/format";
import { findPromo } from "../lib/promo";
import { useApi } from "../lib/useApi";

const TABS: Array<[string, string]> = [
  ["profile", "Profile"],
  ["team", "Team"],
  ["billing", "Plan & billing"],
  ["integrations", "Integrations"],
];

export function Settings() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "profile";
  return (
    <>
      <PageHeader title="Settings" />
      <div className="tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? "active" : ""} onClick={() => setParams({ tab: key })}>
            {label}
          </button>
        ))}
      </div>
      {tab === "profile" && <Profile />}
      {tab === "team" && <Team />}
      {tab === "billing" && <Billing />}
      {tab === "integrations" && <Integrations />}
    </>
  );
}

function Profile() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [saved, setSaved] = useState(false);
  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await api.patch("/me", { name });
    await refresh();
    setSaved(true);
  };
  return (
    <form className="card stack narrow" onSubmit={onSubmit}>
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label>
        Email
        <input value={user?.email} disabled />
      </label>
      <p className="muted small">Two-factor sign-in: {user?.mfa ? "this session used two-factor sign-in" : "not used for this session"}. Ask Quaystone support to enable it for your account.</p>
      <div>
        <button className="primary">Save</button> {saved && <span className="muted">Saved</span>}
      </div>
    </form>
  );
}

function Team() {
  const { data } = useApi<{ members: Array<{ id: number; name: string; email: string; role: string; totp_enabled: boolean; last_login_at: string | null }> }>("/team");
  return (
    <section className="card">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Two-factor</th>
            <th>Last sign-in</th>
          </tr>
        </thead>
        <tbody>
          {data?.members.map((member) => (
            <tr key={member.id}>
              <td>{member.name}</td>
              <td>{member.email}</td>
              <td>{member.role}</td>
              <td>{member.totp_enabled ? "On" : "Off"}</td>
              <td>{date(member.last_login_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">To invite teammates, contact support@quaystone.io.</p>
    </section>
  );
}

interface Plan {
  code: string;
  name: string;
  monthly_price_cents: number;
  invoice_limit: number | null;
}

function Billing() {
  const { user, refresh } = useAuth();
  const plans = useApi<{ plans: Plan[] }>("/billing/plans");
  const subscription = useApi<{ subscription: { plan_code: string; plan_name: string; price_cents: number; discount_percent: string; promo_code: string | null } | null }>(
    "/billing/subscription",
  );
  const [selected, setSelected] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const current = subscription.data?.subscription;
  const plan = plans.data?.plans.find((candidate) => candidate.code === selected);

  const applyPromo = () => {
    const promo = findPromo(promoCode, selected);
    if (!promo) {
      setDiscountPercent(0);
      setPromoMessage("That promo code is not valid for this plan.");
      return;
    }
    setDiscountPercent(promo.percentOff);
    setPromoMessage(`${promo.code}: ${promo.description}`);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await api.post("/billing/subscription", { plan: selected, promoCode: discountPercent ? promoCode : null, discountPercent });
      await subscription.reload();
      await refresh();
      setSelected("");
      setPromoCode("");
      setDiscountPercent(0);
      setPromoMessage(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the plan");
    }
  };

  return (
    <section className="card stack">
      {current && (
        <p>
          You are on <strong>{current.plan_name}</strong> at {money(current.price_cents)}/month
          {Number(current.discount_percent) > 0 && ` (${Number(current.discount_percent)}% off with ${current.promo_code})`}.
        </p>
      )}
      <div className="plans">
        {plans.data?.plans.map((candidate) => (
          <button
            type="button"
            key={candidate.code}
            className={`plan ${selected === candidate.code ? "selected" : ""} ${current?.plan_code === candidate.code ? "current" : ""}`}
            onClick={() => {
              setSelected(candidate.code);
              setDiscountPercent(0);
              setPromoMessage(null);
            }}
          >
            <strong>{candidate.name}</strong>
            <span>{money(candidate.monthly_price_cents)}/month</span>
            <small>{candidate.invoice_limit ? `${candidate.invoice_limit} invoices a month` : "Unlimited invoices, branding and reports"}</small>
          </button>
        ))}
      </div>
      {plan && user?.role === "admin" && (
        <form onSubmit={onSubmit} className="stack narrow">
          <label>
            Promo code
            <div className="row">
              <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="WELCOME20" />
              <button type="button" onClick={applyPromo} disabled={!promoCode}>
                Apply
              </button>
            </div>
          </label>
          {promoMessage && <div className="muted small">{promoMessage}</div>}
          <p>
            New price: <strong>{money(Math.round((plan.monthly_price_cents * (100 - discountPercent)) / 100))}/month</strong>
          </p>
          {error && <div className="error">{error}</div>}
          <div>
            <button className="primary">Switch to {plan.name}</button>
          </div>
        </form>
      )}
      {plan && user?.role !== "admin" && <p className="muted">Ask a company admin to change the plan.</p>}
    </section>
  );
}

function Integrations() {
  return (
    <section className="card stack">
      <h2>Accounting integrations</h2>
      <p>
        Xero sync and the QuickBooks bridge read your invoices and customers through the Quaystone partner API at <code>/api/partner/v1</code>. Each integration
        authenticates with a signed token issued by your account manager.
      </p>
      <ul>
        <li>
          <strong>Xero sync</strong>: invoices and payments, every 15 minutes.
        </li>
        <li>
          <strong>QuickBooks bridge</strong>: customers and invoices, nightly.
        </li>
      </ul>
      <p className="muted small">
        Need help? <a href="#help=integration">Read the integration guide</a>.
      </p>
    </section>
  );
}
