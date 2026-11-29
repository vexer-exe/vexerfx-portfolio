import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Printer, Scissors } from 'lucide-react';
import type { InvoiceRecord } from '../lib/siteStore';
import { BrandMark } from './Icons';

interface ReceiptPrinterProps {
  open: boolean;
  mode: 'pdf' | 'png' | 'print';
  invoice: InvoiceRecord;
  totals: { subtotal: number; tax: number; total: number; advance: number; balance: number };
  onComplete: () => void;
  onClose: () => void;
}

export function ReceiptPrinter({
  open,
  mode,
  invoice,
  totals,
  onComplete,
  onClose,
}: ReceiptPrinterProps) {
  const [torn, setTorn] = useState(false);

  useEffect(() => {
    if (!open) {
      setTorn(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [open, mode, onComplete]);

  const statusLabel =
    invoice.status === 'paid'
      ? 'PAID'
      : invoice.status === 'unpaid'
        ? 'PENDING'
        : 'DRAFT';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="receipt-overlay no-print"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="receipt-printer-unit">
            <div className="receipt-printer-head">
              <div className="receipt-printer-led" />
              <span>
                {mode === 'png'
                  ? 'Printing PNG Receipt…'
                  : mode === 'pdf'
                    ? 'Preparing PDF Invoice…'
                    : 'Printing Invoice…'}
              </span>
              <Printer size={15} />
            </div>

            <div className="receipt-slot" />

            <motion.div
              className="receipt-paper"
              initial={{ y: -220, opacity: 0.4 }}
              animate={
                torn
                  ? { y: 40, rotate: -3, opacity: 0 }
                  : { y: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="receipt-head">
                <BrandMark style={{ width: 22, height: 22 }} />
                <strong>VEXERFX</strong>
                <span className={`receipt-status is-${invoice.status}`}>
                  {statusLabel}
                </span>
              </div>

              <div className="receipt-divider" />

              <div className="receipt-meta">
                <span>INVOICE #{invoice.number}</span>
                <span>{invoice.issueDate}</span>
              </div>
              <div className="receipt-client">
                To: <strong>{invoice.clientName || 'Client'}</strong>
              </div>

              <div className="receipt-divider" />

              <div className="receipt-items">
                {invoice.items.map((item) => (
                  <div key={item.id} className="receipt-row">
                    <span>
                      {item.qty}× {item.description || 'Service'}
                    </span>
                    <strong>
                      {invoice.currency}
                      {(item.qty * item.rate).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="receipt-divider" />

              {totals.advance > 0 && (
                <div className="receipt-row">
                  <span>Advance Received</span>
                  <strong>
                    -{invoice.currency}
                    {totals.advance.toFixed(2)}
                  </strong>
                </div>
              )}

              <div className="receipt-total">
                <span>{totals.advance > 0 ? 'BALANCE DUE' : 'TOTAL'}</span>
                <strong>
                  {invoice.currency}
                  {(totals.advance > 0 ? totals.balance : totals.total).toFixed(2)}
                </strong>
              </div>

              <div className="receipt-tear-row">
                <button
                  type="button"
                  className="receipt-tear-btn"
                  onClick={() => {
                    setTorn(true);
                    window.setTimeout(onClose, 320);
                  }}
                >
                  <Scissors size={13} />
                  <span>Tear Off</span>
                  <Check size={13} />
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
