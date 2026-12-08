import { Link } from "react-router-dom";
import { PageHeader, StatusBadge } from "../components/Layout";
import { useAuth } from "../lib/auth";
import { date, money } from "../lib/format";
import { useApi } from "../lib/useApi";

interface SummaryResponse {
  summary: { outstanding_cents: number; overdue_cents: number; paid_this_month_cents: number; draft_count: number; invoice_count: number };
  recent: Array<{ id: number; number: string; status: string; total_cents: number; currency: string; due_date: string; customer_name: string }>;
}

export function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useApi<SummaryResponse>("/reports/summary");

  return (
    <>
      <PageHeader
        title={`Good to see you, ${user?.name.split(" ")[0] ?? ""}`}
        actions={
          <Link className="button primary" to="/invoices/new">
            New invoice
          </Link>
        }
      />
      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading…</p>}
      {data && (
        <>
          <div className="stats">
            <div className="stat">
              <span>Outstanding</span>
              <strong>{money(data.summary.outstanding_cents)}</strong>
            </div>
            <div className="stat warn">
              <span>Overdue</span>
              <strong>{money(data.summary.overdue_cents)}</strong>
            </div>
            <div className="stat ok">
              <span>Paid this month</span>
              <strong>{money(data.summary.paid_this_month_cents)}</strong>
            </div>
            <div className="stat">
              <span>Drafts</span>
              <strong>{data.summary.draft_count}</strong>
            </div>
          </div>
          <section className="card">
            <h2>Recent invoices</h2>
            <table>
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Customer</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <Link to={`/invoices/${invoice.id}`}>{invoice.number}</Link>
                    </td>
                    <td>{invoice.customer_name}</td>
                    <td>{date(invoice.due_date)}</td>
                    <td>
                      <StatusBadge status={invoice.status} />
                    </td>
                    <td className="num">{money(invoice.total_cents, invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p className="muted small">
            New to Quaystone? <a href="#help=invoice">Read the invoicing guides</a>.
          </p>
        </>
      )}
    </>
  );
}
