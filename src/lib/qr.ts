import qrcode from 'qrcode-generator';

/** Makes a QR code as an SVG string. Type number 0 picks the smallest size that fits. */
export function qrSvg(data: string): string {
  const qr = qrcode(0, 'M');
  qr.addData(data);
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
}
