export const CATS = ["Phone","Wallet","Keys","Bag","Clothing","Books","ID Card","Electronics","Other"];
export const STATUS: Record<string,[string,string]> = {
  submitted: ["Submitted","We received the report."], under_review: ["Under Review","Staff are looking at it."],
  possible_match: ["Possible Match","A similar report exists."], claim_requested: ["Claim Requested","Someone has claimed this item. Staff are checking."],
  verified: ["Verified","Claim approved. Collect it from the “May I Help You?” desk."], returned: ["Returned","The item was handed to its owner."], closed: ["Closed","This report is finished."] };
export const photoUrl = (p?: string | null) => p ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/item-photos/${p}` : null;
