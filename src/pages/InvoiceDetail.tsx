import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PageHeader, StatusBadge } from "../components/Layout";
import { api } from "../lib/api";
import { date, money } from "../lib/format";
import { useApi } from "../lib/useApi";

interface InvoiceResponse {
  invoice: {
    id: number;
    number: string;
    status: string;
    issue_date: string;
    due_date: string;
    currency: string;
    subtotal_cents: number;
    tax_cents: number;
    total_cents: number;
    notes: string | null;
    customer_id: number;
    customer_name: string;
    customer_email: string | null;
    customer_address: string | null;
    company_name: string;
    brand_color: string;
    invoice_footer_html: string | null;
  };
  lines: Array<{ id: number; description: string; quantity: string; unit_price_cents: number }>;
}

export function InvoiceDetail() {
  const { id } = useParams();
  const { data, error, reload } = useApi<InvoiceResponse>(`/invoices/${id}`);
  const [saving, setSaving] = useState(false);

  if (error) {
    return <div className="error">{error}</div>;
  }
  if (!data) {
    return <p className="muted">Loading…</p>;
  }
  const { invoice, lines } = data;

  const setStatus = async (status: string) => {
    setSaving(true);
    try {
      await api.patch(`/invoices/${invoice.id}/status`, { status });
      await reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={`Invoice ${invoice.number}`}
        actions={
          <>
            {invoice.status === "draft" && (
              <button className="primary" disabled={saving} onClick={() => setStatus("sent")}>
                Mark as sent
              </button>
            )}
            {(invoice.status === "sent" || invoice.status === "overdue") && (
              <button className="primary" disabled={saving} onClick={() => setStatus("paid")}>
                Record payment
              </button>
            )}
            <a className="button" href={`/api/invoices/${invoice.id}/print`} target="_blank" rel="noreferrer">
              Print / PDF
            </a>
          </>
        }
      />
      <section className="card invoice" style={{ borderTopColor: invoice.brand_color }}>
        <div className="invoice-head">
          <div>
            <h2 style={{ color: invoice.brand_color }}>{invoice.company_name}</h2>
            <StatusBadge status={invoice.status} />
          </div>
          <div className="num">
            <div>Issued {date(invoice.issue_date)}</div>
            <div>Due {date(invoice.due_date)}</div>
          </div>
        </div>
        <div className="bill-to">
          <span className="muted">Bill to</span>
          <Link to={`/customers/${invoice.customer_id}`}>{invoice.customer_name}</Link>
          <div>{invoice.customer_email}</div>
          <div>{invoice.customer_address}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th className="num">Qty</th>
              <th className="num">Unit price</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id}>
                <td>{line.description}</td>
                <td className="num">{Number(line.quantity)}</td>
                <td className="num">{money(line.unit_price_cents, invoice.currency)}</td>
                <td className="num">{money(Math.round(Number(line.quantity) * line.unit_price_cents), invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="num">
                Subtotal
              </td>
              <td className="num">{money(invoice.subtotal_cents, invoice.currency)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="num">
                Tax
              </td>
              <td className="num">{money(invoice.tax_cents, invoice.currency)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="num">
                <strong>Total</strong>
              </td>
              <td className="num">
                <strong>{money(invoice.total_cents, invoice.currency)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
        {invoice.notes && <pre className="notes">{invoice.notes}</pre>}
        {invoice.invoice_footer_html && <footer className="invoice-footer" dangerouslySetInnerHTML={{ __html: invoice.invoice_footer_html }} />}
      </section>
    </>
  );
}
