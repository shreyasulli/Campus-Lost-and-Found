/** The single source of truth for an item's journey through the desk. */
export const STATUS_FLOW = ["submitted", "under_review", "claim_requested", "returned"] as const;
export type Status = (typeof STATUS_FLOW)[number];

export const STATUS_LABEL: Record<Status, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  claim_requested: "Claim Requested",
  returned: "Returned",
};

/** Badge colours, kept inside the site theme (ink / tag / found / lost). */
export const STATUS_STYLE: Record<Status, string> = {
  submitted: "bg-ink text-paper",
  under_review: "bg-tag text-ink",
  claim_requested: "bg-found text-white",
  returned: "bg-ink/10 text-ink",
};

export const STATUS_HINT: Record<Status, string> = {
  submitted: "Reported on the site. Waiting for the desk to pick it up.",
  under_review: "Staff are checking the item and its details.",
  claim_requested: "Someone claimed it. Bring your ID to the desk.",
  returned: "Handed over. This listing is closed.",
};

export const label = (s: string) => STATUS_LABEL[s as Status] ?? s;
export const styleOf = (s: string) => STATUS_STYLE[s as Status] ?? "bg-ink/10 text-ink";
/** Anything not yet handed over can still be claimed or matched. */
export const isOpen = (s: string) => s !== "returned";
