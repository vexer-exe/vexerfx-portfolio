import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Lock,
  Mail,
  QrCode,
} from 'lucide-react';
import { getMediaBlobUrl } from '../lib/mediaDb';
import { formatDeliveryPrice, useSiteSettings } from '../lib/siteStore';
import { BrandMark } from '../components/Icons';

export function ClientDeliveryPage({ token }: { token: string }) {
  const { settings, loading } = useSiteSettings();
  const delivery = settings.deliveries.find((d) => d.token === token);
  const [resolvedUrl, setResolvedUrl] = useState('');
  const [payNotice, setPayNotice] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const upiId = settings.upiId || 'vexerfx@upi';
  const cleanAmount = (delivery?.price || '0').replace(/[^0-9.]/g, '') || '0';
  const upiUri = useMemo(() => {
    if (!delivery) return '';
    return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      'VEXERFX'
    )}&am=${encodeURIComponent(cleanAmount)}&cu=${encodeURIComponent(
      delivery.currency || 'INR'
    )}&tn=${encodeURIComponent(delivery.title)}`;
  }, [upiId, cleanAmount, delivery]);

  useEffect(() => {
    if (!payNotice || !upiUri || delivery?.approvedToDownload) return;
    let active = true;
    void QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 2,
      color: { dark: '#0a1a3d', light: '#ffffff' },
    }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [payNotice, upiUri, delivery?.approvedToDownload]);

  useEffect(() => {
    if (!delivery) return;
    if (!delivery.videoSrc.startsWith('idb://')) {
      setResolvedUrl(delivery.videoSrc);
      return;
    }
    let active = true;
    let objUrl = '';
    const id = delivery.videoSrc.replace('idb://', '');
    void getMediaBlobUrl(id).then((url) => {
      if (!active || !url) return;
      objUrl = url;
      setResolvedUrl(url);
    });
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [delivery]);

  if (loading) {
    return (
      <div className="delivery-shell">
        <div className="delivery-card">
          <p className="small-description">Loading client delivery…</p>
        </div>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="delivery-shell">
        <div className="delivery-card">
          <BrandMark style={{ width: 32, height: 32 }} />
          <h1 className="small-subheadline">Delivery Link Not Found</h1>
          <p className="small-description">
            This temporary client link may have been removed or mistyped.
          </p>
          <a href="/" className="eb-primary-btn" style={{ textDecoration: 'none' }}>
            Back to VEXERFX
          </a>
        </div>
      </div>
    );
  }

  const isExpired = new Date(delivery.expiresAt).getTime() < Date.now();
  const formattedPrice = formatDeliveryPrice(delivery.price, delivery.currency);

  if (isExpired) {
    return (
      <div className="delivery-shell">
        <div className="delivery-card">
          <Clock size={32} />
          <h1 className="small-subheadline">Temporary Link Expired</h1>
          <p className="small-description">
            This preview link for <strong>{delivery.title}</strong> expired on{' '}
            {new Date(delivery.expiresAt).toLocaleDateString()}. Contact VEXERFX for a fresh link.
          </p>
          <a href="mailto:vexerfxwork@gmail.com" className="eb-primary-btn" style={{ textDecoration: 'none' }}>
            Contact VEXERFX
          </a>
        </div>
      </div>
    );
  }

  const handleDownload = () => {
    if (!delivery.approvedToDownload) {
      setPayNotice(true);
      return;
    }
    if (!resolvedUrl) return;
    const link = document.createElement('a');
    link.href = resolvedUrl;
    link.download = `${delivery.title.replace(/\s+/g, '-')}-VEXERFX.mp4`;
    link.click();
  };

  return (
    <div className="delivery-shell">
      <div className="delivery-card">
        <div className="delivery-head">
          <a href="/" className="admin-back-link">
            <ArrowLeft size={14} /> Portfolio
          </a>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BrandMark style={{ width: 22, height: 22 }} />
            <span className="fs-logo-word">VEXERFX DELIVERY</span>
          </div>
          <span className="tiny-description">
            Expires {new Date(delivery.expiresAt).toLocaleDateString()}
          </span>
        </div>

        <div className="delivery-title-row">
          <div>
            <span className="tiny-description">Client: {delivery.clientName}</span>
            <h1 className="small-subheadline" style={{ marginTop: 4 }}>
              {delivery.title}
            </h1>
          </div>
          <span
            className={`inv-status-pill ${
              delivery.approvedToDownload ? 'is-paid' : 'is-unpaid'
            }`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            {delivery.approvedToDownload ? (
              'DOWNLOAD APPROVED'
            ) : (
              <>
                <Banknote size={14} color="#16a34a" />
                PAY TO DOWNLOAD · {formattedPrice}
              </>
            )}
          </span>
        </div>

        {/* Free Full Video Preview */}
        <div className="delivery-player-wrap" onContextMenu={(e) => e.preventDefault()}>
          {resolvedUrl ? (
            <video
              src={resolvedUrl}
              controls
              controlsList="nodownload"
              playsInline
              className="delivery-video"
            />
          ) : (
            <div className="admin-empty">Loading preview video…</div>
          )}
          {!delivery.approvedToDownload && (
            <span className="delivery-watermark" aria-hidden="true">
              VEXERFX PREVIEW
            </span>
          )}
        </div>

        <div className="delivery-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {delivery.approvedToDownload ? (
              <CheckCircle2 size={18} color="#16a34a" />
            ) : (
              <Lock size={18} color="#d97706" />
            )}
            <span className="small-description">
              {delivery.approvedToDownload
                ? 'Payment confirmed — full quality download unlocked.'
                : `Full video viewing is free. Downloading requires payment (${formattedPrice}) or admin approval.`}
            </span>
          </div>

          <button type="button" className="eb-primary-btn" style={{ marginTop: 0 }} onClick={handleDownload}>
            {delivery.approvedToDownload ? (
              <>
                <Download size={15} style={{ display: 'inline', marginRight: 8 }} />
                Download Final Video
              </>
            ) : (
              <>
                <Banknote size={16} color="#22c55e" style={{ display: 'inline', marginRight: 8, verticalAlign: '-2px' }} />
                Pay {formattedPrice} to Download
              </>
            )}
          </button>
        </div>

        {payNotice && !delivery.approvedToDownload && (
          <div className="delivery-pay-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--fs-ink)' }}>
              <QrCode size={18} color="#16a34a" />
              <strong>Scan &amp; Pay {formattedPrice} via UPI</strong>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 18,
                alignItems: 'center',
                marginTop: 4,
              }}
            >
              {qrDataUrl && (
                <div
                  style={{
                    background: '#ffffff',
                    padding: 10,
                    borderRadius: 18,
                    border: '1px solid var(--fs-line)',
                    boxShadow: '0 8px 20px -10px rgba(var(--fs-ink-rgb), 0.16)',
                  }}
                >
                  <img
                    src={qrDataUrl}
                    alt={`UPI QR Code for ${formattedPrice}`}
                    width={176}
                    height={176}
                    style={{ display: 'block', borderRadius: 10 }}
                  />
                </div>
              )}

              <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p className="small-description" style={{ margin: 0 }}>
                  Scan with any UPI app (GPay, PhonePe, Paytm). Amount{' '}
                  <strong style={{ color: '#15803d' }}>{formattedPrice}</strong> is pre-filled
                  automatically. Once paid &amp; approved, refresh to download.
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span
                    className="gh-stack-chip"
                    style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12.5 }}
                  >
                    UPI: {upiId}
                  </span>
                  <button
                    type="button"
                    className="admin-lock-btn"
                    onClick={() => {
                      void navigator.clipboard.writeText(upiId);
                      setCopiedUpi(true);
                      setTimeout(() => setCopiedUpi(false), 1800);
                    }}
                  >
                    {copiedUpi ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedUpi ? 'Copied!' : 'Copy UPI'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a
                    href={upiUri}
                    className="eb-primary-btn"
                    style={{ marginTop: 0, textDecoration: 'none', width: 'fit-content' }}
                  >
                    <Banknote size={15} color="#22c55e" style={{ display: 'inline', marginRight: 6, verticalAlign: '-2px' }} />
                    Open UPI App ({formattedPrice})
                  </a>
                  <a
                    href={`mailto:vexerfxwork@gmail.com?subject=${encodeURIComponent(
                      `Payment / Download Approval for ${delivery.title} (${delivery.clientName})`
                    )}`}
                    className="admin-lock-btn"
                    style={{ width: 'fit-content', textDecoration: 'none' }}
                  >
                    <Mail size={14} /> Notify VEXERFX
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
