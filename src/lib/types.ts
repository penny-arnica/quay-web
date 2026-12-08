export interface User {
  id: number;
  companyId: number;
  email: string;
  name: string;
  role: "admin" | "member";
  mfa?: boolean;
}

export interface CompanySummary {
  id: number;
  name: string;
  plan: string;
  brandColor: string;
}

export interface InvoiceRow {
  id: number;
  number: string;
  status: string;
  issue_date: string;
  due_date: string;
  total_cents: number;
  currency: string;
  customer_name: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string | null;
  address?: string | null;
  tax_id?: string | null;
  invoice_count?: number;
  outstanding_cents?: number;
}
