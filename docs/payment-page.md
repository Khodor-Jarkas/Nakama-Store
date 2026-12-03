# How-to-pay page

`/how-to-pay` shows UPI (link, QR code, UPI ID), bank transfer details and the cash on delivery charge.
Values come from `payment` in `src/config/store.ts`. A value left `null` shows a yellow
"[Seller to fill: ...]" marker, and the UPI link and QR code stay hidden until the UPI ID and payee name are set.

## Values the seller must supply
`payment.upiId`, `payment.payeeName`, `payment.bank.accountName`, `bankName`, `accountNumber`, `ifsc`, `payment.codCharge` (rupees).
Check before launch: `npm run build && grep -r "Seller to fill" dist` must print nothing.
The repo is public, so confirm with the seller before committing real bank details.

## Optional pre-fill
`/how-to-pay?amount=499&order=NK-1042` fills the amount (`am`) and the order code (`tn`, `tr`).
Without `amount` the customer types it in their app. The cart can link here once it exists.

## Link format
`upi://pay?pa=<UPI ID>&pn=<name>&am=<amount>&cu=INR&tn=<note>&tr=<order code>`, built in `src/lib/upi.ts`.
Source: NPCI, UPI Linking Specifications v1.6 (Draft), November 2017: section 1.2 (parameters), note 4 (`%20` for spaces) and
section 2.2 (the QR code encodes the full link). Read through a mirror, https://www.labnol.org/files/linking.pdf. Check NPCI's site for a newer version.

Deliberate gaps against that document:
- `mode`, `sign` and `orgid` are left out. The spec lists them as mandatory, but its own section 1.3 step 7(c) says an unsigned link shows a warning and still proceeds. Not yet tested on real UPI apps: do that on iPhone and Android before launch.
- `tr` is mandatory only for merchant transactions and dynamic URL generation; it is sent when an order code is given.
- The QR is generated in the browser with the `qrcode` npm package.
