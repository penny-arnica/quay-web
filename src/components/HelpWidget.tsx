import { useEffect, useRef, useState } from "react";

interface Article {
  title: string;
  summary: string;
  url: string;
  keywords: string[];
}

const ARTICLES: Article[] = [
  { title: "Creating your first invoice", summary: "Add a customer, line items and send it.", url: "/invoices/new", keywords: ["invoice", "create", "new", "send"] },
  { title: "Invoice numbering", summary: "Numbers follow INV-YEAR-0001 and restart each year.", url: "/invoices", keywords: ["invoice", "number", "numbering", "year"] },
  { title: "Marking an invoice as paid", summary: "Record payments received outside Quaystone.", url: "/invoices", keywords: ["paid", "payment", "status"] },
  { title: "Customer records", summary: "Billing addresses, tax IDs and contacts.", url: "/customers", keywords: ["customer", "tax", "address", "contact"] },
  { title: "Two-factor sign-in", summary: "Admins sign in with an authenticator app code.", url: "/settings", keywords: ["2fa", "mfa", "totp", "two-factor", "authenticator", "login"] },
  { title: "Changing your plan", summary: "Upgrade, downgrade or apply a promo code.", url: "/settings?tab=billing", keywords: ["plan", "billing", "upgrade", "promo", "discount"] },
  { title: "Invoice branding", summary: "Brand color and the footer printed on every invoice.", url: "/admin", keywords: ["brand", "branding", "footer", "logo", "color"] },
  { title: "Accounting integrations", summary: "Connect Xero sync or the QuickBooks bridge.", url: "/settings?tab=integrations", keywords: ["xero", "quickbooks", "integration", "partner", "api"] },
];

function highlight(text: string, term: string): string {
  if (!term) {
    return text;
  }
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (index === -1) {
    return text;
  }
  return `${text.slice(0, index)}<mark>${text.slice(index, index + term.length)}</mark>${text.slice(index + term.length)}`;
}

function search(term: string): Article[] {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return ARTICLES.slice(0, 4);
  }
  return ARTICLES.filter((article) => words.some((word) => article.title.toLowerCase().includes(word) || article.keywords.some((keyword) => keyword.startsWith(word))));
}

function readHashTerm(): string | null {
  const match = window.location.hash.match(/^#help=(.*)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function HelpWidget() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromHash = () => {
      const hashTerm = readHashTerm();
      if (hashTerm !== null) {
        setTerm(hashTerm);
        setOpen(true);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  useEffect(() => {
    if (!open || !resultsRef.current) {
      return;
    }
    const results = search(term);
    resultsRef.current.innerHTML = results.length
      ? results.map((article) => `<a class="help-article" href="${article.url}"><strong>${highlight(article.title, term)}</strong><span>${article.summary}</span></a>`).join("")
      : `<p class="help-empty">No articles match <strong>${term}</strong>. Try another word or email <a href="mailto:support@quaystone.io">support@quaystone.io</a>.</p>`;
  }, [open, term]);

  return (
    <div className={`help-widget ${open ? "open" : ""}`}>
      {open && (
        <div className="help-panel" role="dialog" aria-label="Help">
          <div className="help-header">
            <strong>How can we help?</strong>
            <button type="button" className="link" onClick={() => setOpen(false)} aria-label="Close help">
              ×
            </button>
          </div>
          <input autoFocus placeholder="Search help articles" value={term} onChange={(event) => setTerm(event.target.value)} />
          <div className="help-results" ref={resultsRef} />
        </div>
      )}
      <button type="button" className="help-button" onClick={() => setOpen(!open)}>
        ? Help
      </button>
    </div>
  );
}
