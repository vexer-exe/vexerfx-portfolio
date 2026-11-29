import type { ThemeState } from '../config/theme';
import type { InvoiceRecord } from './siteStore';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function downloadInvoiceImage(
  invoice: InvoiceRecord,
  totals: { subtotal: number; tax: number; total: number; advance: number; balance: number },
  theme: ThemeState
) {
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const ink = theme.ink || '#0a1a3d';
  const lightBg = '#f5f8fe';

  // Outer card background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  roundRect(ctx, 48, 48, W - 96, H - 96, 36);
  ctx.clip();

  // Top light section
  const splitY = 900;
  ctx.fillStyle = lightBg;
  ctx.fillRect(48, 48, W - 96, splitY - 48);

  // Bottom dark ink section
  ctx.fillStyle = ink;
  ctx.fillRect(48, splitY, W - 96, H - 48 - splitY);

  // Header: Invoice To + No. Invoice / Date
  const padX = 112;
  ctx.fillStyle = 'rgba(10, 26, 61, 0.55)';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText('INVOICE TO', padX, 130);

  ctx.fillStyle = ink;
  ctx.font = '700 34px Inter, system-ui, sans-serif';
  ctx.fillText(invoice.clientName || 'Client Name', padX, 174);
  if (invoice.clientCompany) {
    ctx.fillStyle = 'rgba(10, 26, 61, 0.65)';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    ctx.fillText(invoice.clientCompany, padX, 208);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText(`No. Invoice: #${invoice.number}`, W - padX, 140);
  ctx.fillText(`Date: ${invoice.issueDate}`, W - padX, 174);
  ctx.fillText(`Due: ${invoice.dueDate}`, W - padX, 208);
  ctx.textAlign = 'left';

  // Divider 1
  ctx.strokeStyle = 'rgba(10, 26, 61, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 250);
  ctx.lineTo(W - padX, 250);
  ctx.stroke();

  // Hero: Invoice + VEXERFX Pill
  ctx.fillStyle = ink;
  ctx.font = '700 96px Inter, system-ui, sans-serif';
  ctx.fillText('Invoice', padX, 390);
  ctx.fillStyle = 'rgba(10, 26, 61, 0.72)';
  ctx.font = '400 22px Inter, system-ui, sans-serif';
  ctx.fillText('Digital Ideas. Built to Succeed.', padX, 434);

  // Brand pill
  const pillW = 240;
  const pillH = 62;
  const pillX = W - padX - pillW;
  const pillY = 335;
  ctx.fillStyle = ink;
  roundRect(ctx, pillX, pillY, pillW, pillH, 999);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText('VEXERFX', pillX + 36, pillY + 39);

  // Payment Status Badge (PAID / PENDING / DRAFT)
  const statusText =
    invoice.status === 'paid'
      ? 'PAID'
      : invoice.status === 'unpaid'
        ? 'PENDING'
        : 'DRAFT';
  const statusColor =
    invoice.status === 'paid'
      ? '#16a34a'
      : invoice.status === 'unpaid'
        ? '#d97706'
        : '#64748b';
  ctx.fillStyle = statusColor;
  roundRect(ctx, W - padX - 130, pillY + 78, 130, 34, 999);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(statusText, W - padX - 65, pillY + 100);
  ctx.textAlign = 'left';

  // V logo inside pill
  ctx.save();
  ctx.translate(pillX + pillW - 56, pillY + 15);
  ctx.scale(0.32, 0.32);
  ctx.fillStyle = '#ffffff';
  const logoPath = new Path2D('M12 24H35L50 52H57L47 74H37L12 24ZM66 36H88L79 52H57L66 36Z');
  ctx.fill(logoPath);
  ctx.restore();

  // Divider 2
  ctx.beginPath();
  ctx.moveTo(padX, 510);
  ctx.lineTo(W - padX, 510);
  ctx.stroke();

  // Terms & Contact Box
  ctx.fillStyle = 'rgba(10, 26, 61, 0.6)';
  ctx.font = '700 17px Inter, system-ui, sans-serif';
  ctx.fillText('TERMS & CONDITIONS', padX, 565);

  ctx.fillStyle = 'rgba(10, 26, 61, 0.78)';
  ctx.font = '400 20px Inter, system-ui, sans-serif';
  const words = (invoice.notes || '').split(' ');
  let line = '';
  let ty = 605;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 520) {
      ctx.fillText(line, padX, ty);
      line = w;
      ty += 30;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, padX, ty);

  // Contact info box
  const boxX = W - padX - 380;
  const boxY = 540;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.strokeStyle = 'rgba(10, 26, 61, 0.2)';
  roundRect(ctx, boxX, boxY, 380, 175, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(10, 26, 61, 0.6)';
  ctx.font = '700 15px Inter, system-ui, sans-serif';
  ctx.fillText('FIND US FOR MORE INFORMATION', boxX + 26, boxY + 40);
  ctx.fillStyle = ink;
  ctx.font = '500 19px Inter, system-ui, sans-serif';
  ctx.fillText('vexerfxwork@gmail.com', boxX + 26, boxY + 80);
  ctx.fillText('github.com/vexer-exe', boxX + 26, boxY + 114);
  ctx.fillText('Available Worldwide · Remote', boxX + 26, boxY + 148);

  // Bottom Table Headers
  let rowY = splitY + 86;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.font = '600 17px Inter, system-ui, sans-serif';
  ctx.fillText('ITEM DESCRIPTION', padX, rowY);
  ctx.textAlign = 'right';
  ctx.fillText('UNIT PRICE', W - padX - 290, rowY);
  ctx.fillText('QTY', W - padX - 150, rowY);
  ctx.fillText('AMOUNT', W - padX, rowY);
  ctx.textAlign = 'left';

  rowY += 26;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.beginPath();
  ctx.moveTo(padX, rowY);
  ctx.lineTo(W - padX, rowY);
  ctx.stroke();

  for (const item of invoice.items.slice(0, 7)) {
    rowY += 56;
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 22px Inter, system-ui, sans-serif';
    ctx.fillText(item.description || 'Service Deliverable', padX, rowY);
    ctx.textAlign = 'right';
    ctx.fillText(`${invoice.currency}${item.rate.toFixed(2)}`, W - padX - 290, rowY);
    ctx.fillText(String(item.qty).padStart(2, '0'), W - padX - 150, rowY);
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    ctx.fillText(`${invoice.currency}${(item.qty * item.rate).toFixed(2)}`, W - padX, rowY);
    ctx.textAlign = 'left';

    rowY += 24;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(padX, rowY);
    ctx.lineTo(W - padX, rowY);
    ctx.stroke();
  }

  // Bottom Totals Pill
  const totY = H - 170;
  const subText =
    totals.advance > 0
      ? `ADVANCE: ${invoice.currency}${totals.advance.toFixed(2)}`
      : `SUB TOTAL: ${invoice.currency}${totals.subtotal.toFixed(2)}`;
  const totText =
    totals.advance > 0
      ? `BALANCE DUE: ${invoice.currency}${totals.balance.toFixed(2)}`
      : `TOTAL: ${invoice.currency}${totals.total.toFixed(2)}`;
  const groupW = 500;
  const groupX = W - padX - groupW;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  roundRect(ctx, groupX, totY, groupW, 60, 999);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText(subText, groupX + 24, totY + 37);

  ctx.fillStyle = '#ffffff';
  roundRect(ctx, groupX + 225, totY + 6, groupW - 231, 48, 999);
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.font = '700 19px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(totText, groupX + 225 + (groupW - 231) / 2, totY + 37);
  ctx.restore();

  const link = document.createElement('a');
  link.download = `VEXERFX-Invoice-${invoice.number}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
