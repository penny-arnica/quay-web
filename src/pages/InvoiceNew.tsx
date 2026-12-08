import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/Layout";
import { api } from "../lib/api";
import { money, today } from "../lib/format";
import type { Customer } from "../lib/types";
import { useApi } from "../lib/useApi";

interface LineDraft {
  description: string;
  quantity: string;
  unitPrice: string;
}

export function InvoiceNew() {
  const navigate = useNavigate();
  const { data } = useApi<{ customers: Customer[] }>("/customers");
  const [customerId, setCustomerId] = useState("");
  const [issueDate, setIssueDate] = useState(today());
  const [dueDate, setDueDate] = useState(today(30));
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<LineDraft[]>([{ description: "", quantity: "1", unitPrice: "" }]);
  const [error, setError] = useState<string | null>(null);

  const subtotal = lines.reduce((sum, line) => sum + Math.round(Number(line.quantity || 0) * Number(line.unitPrice || 0) * 100), 0);
  const tax = Math.round((subtotal * Number(taxRate || 0)) / 100);

  const updateLine = (index: number, field: keyof LineDraft, value: string) => {
    setLines(lines.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await api.post<{ invoice: { id: number } }>("/invoices", {
        customerId: Number(customerId),
        issueDate,
        dueDate,
        currency,
        taxRatePercent: Number(taxRate),
        notes,
        lines: lines.map((line) => ({ description: line.description, quantity: Number(line.quantity), unitPriceCents: Math.round(Number(line.unitPrice) * 100) })),
      });
      navigate(`/invoices/${result.invoice.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the invoice");
    }
  };

  return (
    <>
      <PageHeader title="New invoice" />
      <form className="card stack" onSubmit={onSubmit}>
        <div className="grid-3">
          <label>
            Customer
            <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
              <option value="">Choose a customer</option>
              {data?.customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Issue date
            <input type="date" value={issueDate} onChange={(event) => setIssueDate(event.target.value)} required />
          </label>
          <label>
            Due date
            <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
          </label>
          <label>
            Currency
            <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
              <option>CAD</option>
            </select>
          </label>
          <label>
            Tax rate (%)
            <input type="number" min={0} max={30} step="0.01" value={taxRate} onChange={(event) => setTaxRate(event.target.value)} />
          </label>
        </div>
        <table className="lines">
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit price</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={index}>
                <td>
                  <input value={line.description} onChange={(event) => updateLine(index, "description", event.target.value)} required />
                </td>
                <td>
                  <input type="number" min="0.01" step="0.01" value={line.quantity} onChange={(event) => updateLine(index, "quantity", event.target.value)} required />
                </td>
                <td>
                  <input type="number" min="0" step="0.01" value={line.unitPrice} onChange={(event) => updateLine(index, "unitPrice", event.target.value)} required />
                </td>
                <td>
                  {lines.length > 1 && (
                    <button type="button" className="link" onClick={() => setLines(lines.filter((_, i) => i !== index))}>
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="link" onClick={() => setLines([...lines, { description: "", quantity: "1", unitPrice: "" }])}>
          + Add line
        </button>
        <label>
          Notes <small className="muted">Markdown is supported on the printed invoice.</small>
          <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Payment instructions, thank-you note…" />
        </label>
        <div className="totals">
          <span>Subtotal {money(subtotal, currency)}</span>
          <span>Tax {money(tax, currency)}</span>
          <strong>Total {money(subtotal + tax, currency)}</strong>
        </div>
        {error && <div className="error">{error}</div>}
        <div>
          <button className="primary">Create draft</button>
        </div>
      </form>
    </>
  );
}
