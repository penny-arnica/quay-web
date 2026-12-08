export interface Promo {
  code: string;
  percentOff: number;
  plans: string[];
  description: string;
}

const PROMOS: Promo[] = [
  { code: "WELCOME20", percentOff: 20, plans: ["growth", "business"], description: "20% off for your first year" },
  { code: "ANNUAL15", percentOff: 15, plans: ["growth", "business"], description: "15% off when paying annually" },
  { code: "PARTNER25", percentOff: 25, plans: ["business"], description: "Accounting partner discount" },
];

export function findPromo(code: string, plan: string): Promo | null {
  const promo = PROMOS.find((candidate) => candidate.code === code.trim().toUpperCase());
  if (!promo || !promo.plans.includes(plan)) {
    return null;
  }
  return promo;
}
