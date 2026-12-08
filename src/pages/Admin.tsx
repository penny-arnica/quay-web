import { useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "../components/Layout";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { date } from "../lib/format";
import { useApi } from "../lib/useApi";

const OPS_EXPORT_KEY = import.meta.env.VITE_OPS_EXPORT_KEY as string;

export function Admin() {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return <div className="error">Only company admins can open the admin console.</div>;
  }
  if (!user.mfa) {
    return (
      <>
        <PageHeader title="Admin console" />
        <div className="card">
          <p>The admin console requires a two-factor sign-in. Sign out and sign in again with your authenticator app.</p>
        </div>
      </>
    );
  }
  return (
    <>
      <PageHeader title="Admin console" />
      <Branding />
      <Reports />
      <DataExport />
    </>
  );
}

function Branding() {
  const { data } = useApi<{ company: { brandColor: string; invoiceFooterHtml: string | null } }>("/company");
  const [brandColor, setBrandColor] = useState("#1f4e79");
  const [footer, setFooter] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setBrandColor(data.company.brandColor);
      setFooter(data.company.invoiceFooterHtml || "");
    }
  }, [data]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await api.put("/company/branding", { brandColor, invoiceFooterHtml: footer });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save branding");
    }
  };

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <h2>Invoice branding</h2>
      <label>
        Brand color
        <div className="row">
          <input type="color" value={brandColor} onChange={(event) => setBrandColor(event.target.value)} />
          <input value={brandColor} onChange={(event) => setBrandColor(event.target.value)} />
        </div>
      </label>
      <label>
        Invoice footer <small className="muted">Shown on every invoice. Basic HTML such as links and line breaks is allowed.</small>
        <textarea rows={3} value={footer} onChange={(event) => setFooter(event.target.value)} />
      </label>
      <div className="muted small">Preview</div>
      <div className="invoice-footer preview" dangerouslySetInnerHTML={{ __html: footer }} />
      {error && <div className="error">{error}</div>}
      <div>
        <button className="primary">Save branding</button> {saved && <span className="muted">Saved</span>}
      </div>
    </form>
  );
}

function Reports() {
  const { data, reload } = useApi<{ reports: Array<{ file: string; sizeBytes: number; generatedAt: string }> }>("/admin/reports");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const generate = async () => {
    await api.post("/admin/reports", { month });
    await reload();
  };

  return (
    <section className="card stack">
      <h2>Receivables reports</h2>
      <div className="row">
        <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        <button onClick={generate}>Generate report</button>
      </div>
      <table>
        <tbody>
          {data?.reports.map((report) => (
            <tr key={report.file}>
              <td>
                <a href={`/api/admin/reports/download?file=${encodeURIComponent(report.file)}`}>{report.file}</a>
              </td>
              <td>{(report.sizeBytes / 1024).toFixed(1)} KB</td>
              <td>{date(report.generatedAt)}</td>
            </tr>
          ))}
          {data?.reports.length === 0 && (
            <tr>
              <td className="muted">No reports yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

function DataExport() {
  const [busy, setBusy] = useState(false);

  const download = async (kind: "users" | "companies") => {
    setBusy(true);
    try {
      const data = await api.get<unknown>(`/admin/export/${kind}`, { "X-Ops-Key": OPS_EXPORT_KEY });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `quaystone-${kind}-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card stack">
      <h2>Data export</h2>
      <p className="muted">Download account data for audits and migrations.</p>
      <div className="row">
        <button disabled={busy} onClick={() => download("users")}>
          Export users
        </button>
        <button disabled={busy} onClick={() => download("companies")}>
          Export companies
        </button>
      </div>
    </section>
  );
}
