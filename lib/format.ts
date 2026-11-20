export function formatMoney(amountMinor: number, currency: string, locale = "en"): string {
  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency });
  const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
  return fmt.format(amountMinor / 10 ** digits);
}

export const OUTCOMES = ["laundered_returned", "recycled", "disposed", "returned_to_brand"] as const;
export type Outcome = (typeof OUTCOMES)[number];

export const OUTCOME_LABEL: Record<Outcome, string> = {
  laundered_returned: "Laundered & re-bagged",
  recycled: "Recycled",
  disposed: "Disposed",
  returned_to_brand: "Returned to brand",
};

export const OUTCOME_HINT: Record<Outcome, string> = {
  laundered_returned: "Passes quality — back into circulation.",
  recycled: "Beyond repair — recycle responsibly.",
  disposed: "Cannot be reused or recycled.",
  returned_to_brand: "Consignment item — send back to the brand.",
};

export const JOB_TYPE_LABEL: Record<string, string> = {
  laundry: "Laundry",
  repair: "Repair",
  replace: "Replacement",
  recycle: "Recycling",
};

export const STATUS_LABEL: Record<string, string> = {
  requested: "Awaiting service",
  in_progress: "In progress",
  completed: "Completed",
};
