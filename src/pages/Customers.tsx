import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { PageHeader, StatusBadge } from "../components/Layout";
import { api } from "../lib/api";
import { date, money } from "../lib/format";
import type { Customer } from "../lib/types";
import { useApi } from "../lib/useApi";

export function Customers() {
  const { data, error, reload } = useApi<{ customers: Customer[] }>("/customers");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", address: "", taxId: "" });

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await api.post("/customers", form);
    setForm({ name: "", email: "", address: "", taxId: "" });
    setAdding(false);
    await reload();
  };

  return (
    <>
      <PageHeader
        title="Customers"
        actions={
          <button className="primary" onClick={() => setAdding(!adding)}>
            Add customer
          </button>
        }
      />
      {adding && (
        <form className="card grid-3" onSubmit={onSubmit}>
          <label>
            Name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            Billing email
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label>
            Tax ID
            <input value={form.taxId} onChange={(event) => setForm({ ...form, taxId: event.target.value })} />
          </label>
          <label className="span-2">
            Address
            <input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
          </label>
          <div>
            <button className="primary">Save customer</button>
          </div>
        </form>
      )}
      {error && <div className="error">{error}</div>}
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th className="num">Invoices</th>
              <th className="num">Outstanding</th>
            </tr>
          </thead>
          <tbody>
            {data?.customers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <Link to={`/customers/${customer.id}`}>{customer.name}</Link>
                </td>
                <td>{customer.email}</td>
                <td className="num">{customer.invoice_count}</td>
                <td className="num">{money(customer.outstanding_cents || 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

interface CustomerResponse {
  customer: Customer & { created_at: string };
  invoices: Array<{ id: number; number: string; status: string; issue_date: string; total_cents: number; currency: string }>;
}

export function CustomerDetail() {
  const { id } = useParams();
  const { data, error } = useApi<CustomerResponse>(`/customers/${id}`);
  if (error) {
    return <div className="error">{error}</div>;
  }
  if (!data) {
    return <p className="muted">Loading…</p>;
  }
  return (
    <>
      <PageHeader title={data.customer.name} />
      <section className="card details">
        <div>
          <span className="muted">Billing email</span>
          {data.customer.email || "—"}
        </div>
        <div>
          <span className="muted">Address</span>
          {data.customer.address || "—"}
        </div>
        <div>
          <span className="muted">Tax ID</span>
          {data.customer.tax_id || "—"}
        </div>
        <div>
          <span className="muted">Customer since</span>
          {date(data.customer.created_at)}
        </div>
      </section>
      <section className="card">
        <h2>Invoices</h2>
        <table>
          <tbody>
            {data.invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>
                  <Link to={`/invoices/${invoice.id}`}>{invoice.number}</Link>
                </td>
                <td>{date(invoice.issue_date)}</td>
                <td>
                  <StatusBadge status={invoice.status} />
                </td>
                <td className="num">{money(invoice.total_cents, invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
