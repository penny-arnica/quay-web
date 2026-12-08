import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, StatusBadge } from "../components/Layout";
import { date, money } from "../lib/format";
import type { InvoiceRow } from "../lib/types";
import { useApi } from "../lib/useApi";

const COLUMNS: Array<[string, string]> = [
  ["number", "Number"],
  ["customer", "Customer"],
  ["issued", "Issued"],
  ["due", "Due"],
  ["status", "Status"],
  ["total", "Total"],
];

export function Invoices() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const sort = params.get("sort") || "issued";
  const dir = params.get("dir") || "desc";
  const status = params.get("status") || "";

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (search) {
        next.set("q", search);
      } else {
        next.delete("q");
      }
      if (next.toString() !== params.toString()) {
        setParams(next, { replace: true });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search, params, setParams]);

  const query = new URLSearchParams({ sort, dir, ...(params.get("q") ? { q: params.get("q")! } : {}), ...(status ? { status } : {}) });
  const { data, loading, error } = useApi<{ invoices: InvoiceRow[] }>(`/invoices?${query.toString()}`);

  const setSort = (column: string) => {
    const next = new URLSearchParams(params);
    next.set("sort", column);
    next.set("dir", sort === column && dir === "asc" ? "desc" : "asc");
    setParams(next);
  };

  const setStatus = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) {
      next.set("status", value);
    } else {
      next.delete("status");
    }
    setParams(next);
  };

  return (
    <>
      <PageHeader
        title="Invoices"
        actions={
          <Link className="button primary" to="/invoices/new">
            New invoice
          </Link>
        }
      />
      <div className="toolbar">
        <input className="search" placeholder="Search by number or customer" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="overdue">Overdue</option>
          <option value="paid">Paid</option>
          <option value="void">Void</option>
        </select>
      </div>
      {error && <div className="error">{error}</div>}
      <section className="card">
        <table>
          <thead>
            <tr>
              {COLUMNS.map(([key, label]) => (
                <th key={key} className={key === "total" ? "num sortable" : "sortable"} onClick={() => setSort(key)}>
                  {label} {sort === key ? (dir === "asc" ? "▲" : "▼") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>
                  <Link to={`/invoices/${invoice.id}`}>{invoice.number}</Link>
                </td>
                <td>{invoice.customer_name}</td>
                <td>{date(invoice.issue_date)}</td>
                <td>{date(invoice.due_date)}</td>
                <td>
                  <StatusBadge status={invoice.status} />
                </td>
                <td className="num">{money(invoice.total_cents, invoice.currency)}</td>
              </tr>
            ))}
            {!loading && data?.invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No invoices match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
