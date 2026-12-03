// Builds a UPI payment link per NPCI's "UPI Linking Specifications" (v1.6 draft, Nov 2017),
// section 1.2: upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...&tr=...
// `pa` and `pn` are mandatory. If `am` is left out the amount is editable in the customer's app.
// `mode`, `sign` and `orgid` are left out (see docs/payment-page.md).

export interface UpiLinkInput {
  payeeAddress: string; // pa
  payeeName: string; // pn
  amount?: number; // am, rupees
  note?: string; // tn
  reference?: string; // tr
}

export function buildUpiLink(i: UpiLinkInput): string {
  const params: [string, string][] = [
    ['pa', i.payeeAddress],
    ['pn', i.payeeName],
  ];
  if (i.amount !== undefined && Number.isFinite(i.amount) && i.amount > 0) {
    params.push(['am', i.amount.toFixed(2)]);
  }
  params.push(['cu', 'INR']);
  if (i.note) params.push(['tn', i.note]);
  if (i.reference) params.push(['tr', i.reference]);
  // encodeURIComponent writes a space as %20, as the spec's note 4 (RFC 3986) requires.
  // '@' is legal in a query string and is kept readable, as in the UPI ID name@bank.
  return 'upi://pay?' + params.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%40/g, '@')}`).join('&');
}
