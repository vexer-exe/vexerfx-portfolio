import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Banknote,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Film,
  ImagePlus,
  LayoutDashboard,
  Lock,
  Mail,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { BrandMark } from '../components/Icons';
import GlideSelect from '../components/GlideSelect';
import { ReceiptPrinter } from '../components/ReceiptPrinter';
import { SparklineMetricCard } from '../components/SparklineMetricCard';
import { THEME_PRESETS, type ThemeState } from '../config/theme';
import { VIDEO_SOURCES } from '../config/videos';
import { deleteMediaBlob, saveMediaBlob } from '../lib/mediaDb';
import { downloadInvoiceImage } from '../lib/invoiceExport';
import {
  formatDeliveryPrice,
  useSiteSettings,
  type AppointmentItem,
  type ClientDeliveryItem,
  type DeliveryCurrency,
  type ExtraWorkItem,
  type InvoiceRecord,
  type VideoSlotKey,
} from '../lib/siteStore';

type AdminTab = 'overview' | 'media' | 'appointments' | 'invoices' | 'deliveries' | 'theme';

const ADMIN_TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'media', label: 'Media & Works', icon: Film },
  { id: 'appointments', label: 'Appointments', icon: CalendarClock },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'deliveries', label: 'Client Deliveries', icon: Send },
  { id: 'theme', label: 'Theme & Status', icon: Palette },
];

const EDITABLE_VIDEO_SLOTS: { key: VideoSlotKey; title: string; ratio: string }[] = [
  { key: 'heroShowreel', title: 'Center Showreel (Homepage & Work)', ratio: '16:9' },
  { key: 'heroLeftReel', title: 'Homepage Edit Reel (Left)', ratio: '9:16' },
  { key: 'heroRightShowcase', title: 'Homepage Featured Cut (Right)', ratio: '9:16' },
  { key: 'project01', title: 'Work — ChatGPT Creative Reel', ratio: '16:9' },
  { key: 'project02', title: 'Work — Ultimate Editors 2.0', ratio: '9:16' },
  { key: 'project03', title: 'Work — West Brook Real Estate', ratio: '9:16' },
  { key: 'project04', title: 'Work — Hopewell Community Edit', ratio: '9:16' },
];

const BUNDLED_CLIPS = [
  { label: 'ChatGPT — Creative Prompt Reel (16:9)', src: VIDEO_SOURCES.project01 },
  { label: 'Ultimate Editors 2.0 — SaaS Motion (9:16)', src: VIDEO_SOURCES.project02 },
  { label: 'West Brook — Luxury Real Estate (9:16)', src: VIDEO_SOURCES.project03 },
  { label: 'Hopewell — Community & Property (9:16)', src: VIDEO_SOURCES.project04 },
];

function detectMediaRatio(file: File, type: 'video' | 'image'): Promise<string> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    if (type === 'image') {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 16;
        const h = img.naturalHeight || 9;
        URL.revokeObjectURL(url);
        resolve(`${w} / ${h}`);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve('16 / 9');
      };
      img.src = url;
    } else {
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      vid.onloadedmetadata = () => {
        const w = vid.videoWidth || 16;
        const h = vid.videoHeight || 9;
        URL.revokeObjectURL(url);
        resolve(`${w} / ${h}`);
      };
      vid.onerror = () => {
        URL.revokeObjectURL(url);
        resolve('16 / 9');
      };
      vid.src = url;
    }
  });
}

function createBlankInvoice(index: number): InvoiceRecord {
  const today = new Date();
  const due = new Date(today.getTime() + 7 * 86400000);
  return {
    id: `inv-${Date.now()}`,
    number: `VFX-${String(index + 1).padStart(3, '0')}`,
    clientName: '',
    clientCompany: '',
    clientEmail: '',
    issueDate: today.toISOString().slice(0, 10),
    dueDate: due.toISOString().slice(0, 10),
    currency: '$',
    taxPercent: 0,
    advanceReceived: 0,
    paymentMethod: 'Bank Transfer',
    status: 'draft',
    notes: 'Thank you for choosing VEXERFX. Payment due within 7 days.',
    items: [],
  };
}

export function AdminDashboard() {
  const {
    settings,
    updateSettings,
    fetchAppointments,
    updateAppointmentStatus,
    deleteAppointment,
  } = useSiteSettings();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [passcode, setPasscode] = useState(
    () => window.sessionStorage.getItem('vexerfx_admin_pass') || ''
  );
  const [passInput, setPassInput] = useState('');
  const [unlocked, setUnlocked] = useState(
    () => Boolean(window.sessionStorage.getItem('vexerfx_admin_pass'))
  );
  const [authError, setAuthError] = useState('');

  const [draftTheme, setDraftTheme] = useState<ThemeState>(settings.theme);
  const [draftVideos, setDraftVideos] = useState<Partial<Record<VideoSlotKey, string>>>(
    settings.videos
  );
  const [availableForWork, setAvailableForWork] = useState(settings.availableForWork);
  const [statusText, setStatusText] = useState(settings.statusText);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [saveNotice, setSaveNotice] = useState('');

  // Extra Works upload state
  const [extraTitle, setExtraTitle] = useState('');
  const [extraService, setExtraService] = useState('Video Editing');
  const [extraType, setExtraType] = useState<'video' | 'image'>('video');
  const [extraRatio, setExtraRatio] = useState('9 / 16');
  const [extraUrl, setExtraUrl] = useState('');
  const [extraFile, setExtraFile] = useState<File | null>(null);

  // Invoice Generator state (list-first: editor closed until button/row clicked)
  const [invoiceFilter, setInvoiceFilter] = useState<'all' | 'draft' | 'unpaid' | 'paid'>('all');
  const [editingInvoice, setEditingInvoice] = useState(false);
  const [printerModal, setPrinterModal] = useState<{
    open: boolean;
    mode: 'pdf' | 'png' | 'print';
  }>({ open: false, mode: 'pdf' });
  const [selectedInvId, setSelectedInvId] = useState<string>('');
  const [draftInvoice, setDraftInvoice] = useState<InvoiceRecord>(() =>
    createBlankInvoice(settings.invoices.length)
  );

  // Client Video Delivery state
  const [delClientName, setDelClientName] = useState('');
  const [delTitle, setDelTitle] = useState('');
  const [delPrice, setDelPrice] = useState('150');
  const [delCurrency, setDelCurrency] = useState<DeliveryCurrency>('USD');
  const [delExpiryDays, setDelExpiryDays] = useState('7');
  const [delVideoUrl, setDelVideoUrl] = useState('');
  const [delVideoFile, setDelVideoFile] = useState<File | null>(null);
  const [delCopiedId, setDelCopiedId] = useState('');
  const [editingDelId, setEditingDelId] = useState('');
  const [editDelPrice, setEditDelPrice] = useState('');
  const [editDelCurrency, setEditDelCurrency] = useState<DeliveryCurrency>('USD');
  const [upiDraft, setUpiDraft] = useState(settings.upiId || 'vexerfx@upi');

  useEffect(() => {
    setDraftTheme(settings.theme);
    setDraftVideos(settings.videos);
    setAvailableForWork(settings.availableForWork);
    setStatusText(settings.statusText);
    setUpiDraft(settings.upiId || 'vexerfx@upi');
  }, [settings]);

  const loadAppointments = async (code: string) => {
    const items = await fetchAppointments(code);
    setAppointments(items);
  };

  useEffect(() => {
    if (unlocked && passcode) {
      void loadAppointments(passcode);
    }
  }, [unlocked, passcode]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = passInput.trim();
    if (!code) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    if (code !== 'vexerfx@545482') {
      const ok = await updateSettings({}, code);
      if (!ok) {
        setAuthError('Invalid passcode.');
        return;
      }
    }
    setAuthError('');
    setPasscode(code);
    window.sessionStorage.setItem('vexerfx_admin_pass', code);
    setUnlocked(true);
    await loadAppointments(code);
  };

  const showSaved = (msg: string) => {
    setSaveNotice(msg);
    window.setTimeout(() => setSaveNotice(''), 2500);
  };

  const handleSaveSettings = async (
    partial: Parameters<typeof updateSettings>[0],
    message: string
  ) => {
    const ok = await updateSettings(partial, passcode);
    if (ok) showSaved(message);
  };

  const handlePickExtraFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const type: 'video' | 'image' = file.type.startsWith('image/') ? 'image' : 'video';
    setExtraFile(file);
    setExtraType(type);
    if (!extraTitle) {
      setExtraTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    const ratio = await detectMediaRatio(file, type);
    setExtraRatio(ratio);
  };

  const handleAddExtraWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraTitle.trim() || (!extraFile && !extraUrl.trim())) return;

    const id = `work-${Date.now()}`;
    let src = extraUrl.trim();
    if (extraFile) {
      await saveMediaBlob(id, extraFile);
      src = `idb://${id}`;
    }

    const newItem: ExtraWorkItem = {
      id,
      title: extraTitle.trim(),
      service: extraService,
      mediaType: extraType,
      src,
      aspectRatio: extraRatio || '16 / 9',
      createdAt: new Date().toISOString(),
    };

    const nextExtra = [newItem, ...settings.extraWorks];
    await handleSaveSettings({ extraWorks: nextExtra }, 'Added to Works');
    setExtraTitle('');
    setExtraUrl('');
    setExtraFile(null);
  };

  const handleDeleteExtraWork = async (item: ExtraWorkItem) => {
    if (item.src.startsWith('idb://')) {
      await deleteMediaBlob(item.src.replace('idb://', ''));
    }
    const nextExtra = settings.extraWorks.filter((w) => w.id !== item.id);
    await handleSaveSettings({ extraWorks: nextExtra }, 'Removed from Works');
  };

  const invoiceTotals = useMemo(() => {
    const subtotal = draftInvoice.items.reduce(
      (sum, item) => sum + item.qty * item.rate,
      0
    );
    const tax = subtotal * (draftInvoice.taxPercent / 100);
    const total = subtotal + tax;
    const advance = Math.max(0, draftInvoice.advanceReceived || 0);
    const balance = Math.max(0, total - advance);
    return { subtotal, tax, total, advance, balance };
  }, [draftInvoice]);

  const filteredInvoices = useMemo(() => {
    if (invoiceFilter === 'all') return settings.invoices;
    return settings.invoices.filter((inv) => inv.status === invoiceFilter);
  }, [settings.invoices, invoiceFilter]);

  const handleSaveInvoice = async () => {
    const exists = settings.invoices.some((inv) => inv.id === draftInvoice.id);
    const nextInvoices = exists
      ? settings.invoices.map((inv) => (inv.id === draftInvoice.id ? draftInvoice : inv))
      : [draftInvoice, ...settings.invoices];
    setSelectedInvId(draftInvoice.id);
    await handleSaveSettings({ invoices: nextInvoices }, `Invoice ${draftInvoice.number} saved`);
  };

  const handleDeleteInvoice = async (id: string) => {
    const nextInvoices = settings.invoices.filter((inv) => inv.id !== id);
    if (selectedInvId === id) {
      setSelectedInvId('');
      setEditingInvoice(false);
    }
    await handleSaveSettings({ invoices: nextInvoices }, 'Invoice deleted');
  };

  const appointmentMetrics = useMemo(() => {
    const total = appointments.length;
    const newCount = appointments.filter((a) => a.status === 'new').length;
    const reviewed = appointments.filter((a) => a.status === 'reviewed').length;
    const booked = appointments.filter((a) => a.status === 'booked').length;
    const rate = total > 0 ? Math.round((booked / total) * 100) : 0;

    const now = new Date();
    // Real last 7 days
    const weeklyPoints = Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - idx));
      const key = d.toISOString().slice(0, 10);
      const count = appointments.filter((a) => a.created_at.slice(0, 10) === key).length;
      const label = d.toLocaleDateString([], { weekday: 'short' });
      return { label, value: count, displayValue: `${count}` };
    });
    const weeklyTotal = weeklyPoints.reduce((s, p) => s + p.value, 0);

    // Real 4-week buckets for current 28 days
    const monthlyPoints = Array.from({ length: 4 }, (_, wIdx) => {
      const start = new Date(now);
      start.setDate(now.getDate() - (3 - wIdx) * 7 - 6);
      const end = new Date(now);
      end.setDate(now.getDate() - (3 - wIdx) * 7);
      const count = appointments.filter((a) => {
        const t = new Date(a.created_at).getTime();
        return t >= start.setHours(0, 0, 0, 0) && t <= end.setHours(23, 59, 59, 999);
      }).length;
      return { label: `W${wIdx + 1}`, value: count, displayValue: `${count}` };
    });
    const monthlyTotal = monthlyPoints.reduce((s, p) => s + p.value, 0);

    // Real Q1-Q4 for current year
    const year = now.getFullYear();
    const yearlyPoints = Array.from({ length: 4 }, (_, qIdx) => {
      const count = appointments.filter((a) => {
        const dt = new Date(a.created_at);
        return dt.getFullYear() === year && Math.floor(dt.getMonth() / 3) === qIdx;
      }).length;
      return { label: `Q${qIdx + 1}`, value: count, displayValue: `${count}` };
    });
    const yearlyTotal = yearlyPoints.reduce((s, p) => s + p.value, 0);

    return {
      total,
      newCount,
      reviewed,
      booked,
      rate,
      weeklyPoints,
      weeklyTotal,
      monthlyPoints,
      monthlyTotal,
      yearlyPoints,
      yearlyTotal,
    };
  }, [appointments]);

  const invoiceStats = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let pendingCount = 0;
    for (const inv of settings.invoices) {
      const amt =
        inv.items.reduce((s, i) => s + i.qty * i.rate, 0) * (1 + inv.taxPercent / 100);
      const adv = Math.max(0, inv.advanceReceived || 0);
      if (inv.status === 'paid') {
        paid += amt;
      } else if (inv.status === 'unpaid') {
        paid += Math.min(amt, adv);
        pending += Math.max(0, amt - adv);
        pendingCount += 1;
      } else if (adv > 0) {
        paid += Math.min(amt, adv);
      }
    }
    return { totalCount: settings.invoices.length, paid, pending, pendingCount };
  }, [settings.invoices]);

  if (!unlocked) {
    return (
      <div className="admin-shell">
        <div className="admin-auth-card">
          <div className="admin-auth-head">
            <BrandMark style={{ width: 30, height: 30 }} />
            <span className="fs-logo-word">VEXERFX ADMIN</span>
          </div>
          <h1 className="small-subheadline">Sign in to Studio Console</h1>
          <p className="small-description">
            Manage videos, works, invoices, theme colors, and appointments.
          </p>
          <form onSubmit={handleUnlock} className="admin-auth-form">
            <label className="fs-field">
              <span className="tiny-description">Admin Passcode</span>
              <input
                type="password"
                className="fs-input"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter admin passcode"
              />
            </label>
            {authError && <p className="admin-error">{authError}</p>}
            <button type="submit" className="eb-primary-btn" style={{ width: '100%' }}>
              <Lock size={15} style={{ display: 'inline', marginRight: 8 }} />
              Unlock Dashboard
            </button>
          </form>
          <a href="/" className="tiny-description hover-line" style={{ marginTop: 8 }}>
            ← Back to Portfolio (Shortcut: Cmd/Ctrl + Shift + A)
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell admin-with-sidebar">
      {/* Left Sidebar Navigation */}
      <aside className="admin-sidebar no-print">
        <div className="admin-sidebar-brand">
          <BrandMark style={{ width: 24, height: 24 }} />
          <span className="fs-logo-word">VEXERFX</span>
        </div>

        <nav className="admin-tabs-vertical" aria-label="Admin sections">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'invoices') setEditingInvoice(false);
                }}
                className={`admin-tab-btn is-vertical ${active ? 'is-active' : ''}`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab-pill"
                    className="admin-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="admin-tab-inner" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'appointments' && appointmentMetrics.newCount > 0 && (
                    <span className="admin-notif-badge" title={`${appointmentMetrics.newCount} new`}>
                      {appointmentMetrics.newCount}
                    </span>
                  )}
                  {tab.id === 'invoices' && invoiceStats.pendingCount > 0 && (
                    <span className="admin-notif-badge is-amber" title={`${invoiceStats.pendingCount} pending`}>
                      {invoiceStats.pendingCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          {saveNotice && <span className="admin-saved-pill">{saveNotice}</span>}
          <a href="/" className="admin-back-link" style={{ justifyContent: 'center' }}>
            <ArrowLeft size={14} />
            <span>Back to Site</span>
          </a>
          <button
            type="button"
            className="admin-lock-btn"
            style={{ justifyContent: 'center' }}
            onClick={() => {
              window.sessionStorage.removeItem('vexerfx_admin_pass');
              setUnlocked(false);
            }}
          >
            <Lock size={13} /> Lock Console
          </button>
        </div>
      </aside>

      <div className="admin-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12, scale: 0.985, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, scale: 0.985, filter: 'blur(4px)' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', flexDirection: 'column', gap: 24 }}
          >
        {activeTab === 'overview' && (
          <>
            <div className="admin-metrics-grid">
              <SparklineMetricCard
                title="Appointment Inquiries"
                statusLabel="Live database count"
                accent="blue"
                datasets={{
                  Weekly: {
                    headline: `${appointmentMetrics.weeklyTotal}`,
                    caption: 'Briefs in the last 7 days',
                    points: appointmentMetrics.weeklyPoints,
                  },
                  Monthly: {
                    headline: `${appointmentMetrics.monthlyTotal}`,
                    caption: 'Briefs in the last 28 days',
                    points: appointmentMetrics.monthlyPoints,
                  },
                  Yearly: {
                    headline: `${appointmentMetrics.yearlyTotal}`,
                    caption: `Total briefs in ${new Date().getFullYear()}`,
                    points: appointmentMetrics.yearlyPoints,
                  },
                }}
              />

              <SparklineMetricCard
                title="Booking Conversion"
                statusLabel="Live"
                live={true}
                accent="teal"
                datasets={{
                  Weekly: {
                    headline: `${appointmentMetrics.rate}%`,
                    caption: `${appointmentMetrics.booked} booked of ${appointmentMetrics.total} total`,
                    points: [
                      { label: 'New', value: appointmentMetrics.newCount, displayValue: `${appointmentMetrics.newCount}` },
                      { label: 'Reviewed', value: appointmentMetrics.reviewed, displayValue: `${appointmentMetrics.reviewed}` },
                      { label: 'Booked', value: appointmentMetrics.booked, displayValue: `${appointmentMetrics.booked}` },
                    ],
                  },
                  Monthly: {
                    headline: `$${invoiceStats.paid.toFixed(0)}`,
                    caption: `Collected · $${invoiceStats.pending.toFixed(0)} pending`,
                    points: [
                      { label: 'Invoices', value: invoiceStats.totalCount, displayValue: `${invoiceStats.totalCount}` },
                      { label: 'Collected', value: Math.round(invoiceStats.paid), displayValue: `$${invoiceStats.paid.toFixed(0)}` },
                      { label: 'Pending', value: Math.round(invoiceStats.pending), displayValue: `$${invoiceStats.pending.toFixed(0)}` },
                    ],
                  },
                  Yearly: {
                    headline: `${appointmentMetrics.rate}%`,
                    caption: `${appointmentMetrics.booked} booked projects`,
                    points: appointmentMetrics.yearlyPoints,
                  },
                }}
              />
            </div>

            <div className="admin-two-col">
              <section className="admin-panel">
                <div className="admin-panel-head">
                  <ShieldCheck size={18} />
                  <h2>Quick Status</h2>
                </div>
                <p className="small-description">
                  {availableForWork ? 'Currently Available for Work' : 'Currently Booked'} ·{' '}
                  {settings.extraWorks.length} extra Works items · {settings.invoices.length}{' '}
                  saved invoices.
                </p>
              </section>
              <section className="admin-panel">
                <div className="admin-panel-head">
                  <Sparkles size={18} />
                  <h2>Keyboard Shortcut</h2>
                </div>
                <p className="small-description">
                  Press <strong>Cmd + Shift + A</strong> (or <strong>Ctrl + Shift + A</strong>)
                  anywhere on your portfolio to open or exit the Admin Console.
                </p>
              </section>
            </div>
          </>
        )}

        {activeTab === 'media' && (
          <>
            {/* Upload Extra Video or Image -> Works Only */}
            <section className="admin-panel">
              <div className="admin-panel-head">
                <ImagePlus size={18} />
                <h2>Add Extra Video or Image (Works Area Only)</h2>
              </div>
              <p className="small-description">
                Uploads appear exclusively in <strong>Selected Projects (#work)</strong> using the
                exact uploaded aspect ratio — never on the homepage hero.
              </p>

              <form onSubmit={handleAddExtraWork} className="admin-upload-form">
                <div className="admin-two-col">
                  <label className="fs-field">
                    <span className="tiny-description">Project Title</span>
                    <input
                      type="text"
                      required
                      className="fs-input"
                      value={extraTitle}
                      onChange={(e) => setExtraTitle(e.target.value)}
                      placeholder="e.g. Nike Concept Reel"
                    />
                  </label>

                  <label className="fs-field">
                    <span className="tiny-description">Category / Service Tag</span>
                    <select
                      className="fs-input"
                      value={extraService}
                      onChange={(e) => setExtraService(e.target.value)}
                    >
                      <option value="Video Editing">Video Editing</option>
                      <option value="Motion & AE">Motion &amp; AE</option>
                      <option value="Web Dev">Web Dev</option>
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Lab Dev">Lab Dev</option>
                    </select>
                  </label>
                </div>

                <div className="admin-two-col">
                  <div className="fs-field">
                    <span className="tiny-description">Upload Video or Image File</span>
                    <label className="admin-file-drop">
                      <Upload size={16} />
                      <span>
                        {extraFile
                          ? `${extraFile.name} (${extraRatio})`
                          : 'Choose .mp4 / .mov / .png / .jpg'}
                      </span>
                      <input
                        type="file"
                        accept="video/*,image/*"
                        style={{ display: 'none' }}
                        onChange={handlePickExtraFile}
                      />
                    </label>
                  </div>

                  <label className="fs-field">
                    <span className="tiny-description">Or Paste Media URL</span>
                    <input
                      type="text"
                      className="fs-input"
                      value={extraUrl}
                      onChange={(e) => setExtraUrl(e.target.value)}
                      placeholder="https://... (.mp4, .png, .jpg)"
                    />
                  </label>
                </div>

                <div className="admin-two-col">
                  <label className="fs-field">
                    <span className="tiny-description">Media Type</span>
                    <select
                      className="fs-input"
                      value={extraType}
                      onChange={(e) => setExtraType(e.target.value as 'video' | 'image')}
                    >
                      <option value="video">Video</option>
                      <option value="image">Image</option>
                    </select>
                  </label>

                  <label className="fs-field">
                    <span className="tiny-description">Detected Aspect Ratio</span>
                    <input
                      type="text"
                      className="fs-input"
                      value={extraRatio}
                      onChange={(e) => setExtraRatio(e.target.value)}
                      placeholder="e.g. 9 / 16 or 16 / 9"
                    />
                  </label>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="submit"
                    className="eb-primary-btn"
                    disabled={!extraTitle.trim() || (!extraFile && !extraUrl.trim())}
                    style={{
                      width: 'fit-content',
                      opacity: !extraTitle.trim() || (!extraFile && !extraUrl.trim()) ? 0.55 : 1,
                    }}
                  >
                    <Plus size={15} style={{ display: 'inline', marginRight: 6 }} />
                    Save &amp; Add to Works
                  </button>
                  {saveNotice && <span className="admin-saved-pill">{saveNotice}</span>}
                </div>
              </form>

              {settings.extraWorks.length > 0 && (
                <div className="admin-video-list" style={{ marginTop: 14 }}>
                  {settings.extraWorks.map((item) => (
                    <div key={item.id} className="admin-video-row">
                      <div className="admin-video-meta">
                        <strong style={{ color: 'var(--fs-ink)' }}>{item.title}</strong>
                        <span className="tiny-description">
                          {item.mediaType.toUpperCase()} · {item.service} · Ratio {item.aspectRatio}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-lock-btn"
                          onClick={() => void handleDeleteExtraWork(item)}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Existing Video Slot Replacer */}
            <section className="admin-panel">
              <div className="admin-panel-head">
                <Film size={18} />
                <h2>Replace Existing Video Slots</h2>
              </div>
              <div className="admin-video-list">
                {EDITABLE_VIDEO_SLOTS.map((slot) => {
                  const currentSrc = draftVideos[slot.key] ?? VIDEO_SOURCES[slot.key];
                  return (
                    <div key={slot.key} className="admin-video-row">
                      <div className="admin-video-meta">
                        <span className="small-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
                          {slot.title}
                        </span>
                        <span className="tiny-description">Slot: {slot.key} · Ratio {slot.ratio}</span>
                      </div>
                      <div className="admin-video-controls">
                        <select
                          className="fs-input"
                          value={BUNDLED_CLIPS.some((c) => c.src === currentSrc) ? currentSrc : ''}
                          onChange={(e) => {
                            if (!e.target.value) return;
                            setDraftVideos((prev) => ({ ...prev, [slot.key]: e.target.value }));
                          }}
                        >
                          <option value="">Custom URL / Default</option>
                          {BUNDLED_CLIPS.map((clip) => (
                            <option key={clip.label} value={clip.src}>
                              {clip.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          className="fs-input"
                          value={currentSrc}
                          onChange={(e) =>
                            setDraftVideos((prev) => ({ ...prev, [slot.key]: e.target.value }))
                          }
                          placeholder="Paste .mp4 URL"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                className="eb-primary-btn"
                style={{ marginTop: 14, width: 'fit-content' }}
                onClick={() => void handleSaveSettings({ videos: draftVideos }, 'Slot videos saved')}
              >
                <Check size={14} style={{ display: 'inline', marginRight: 6 }} />
                Save Slot Changes
              </button>
            </section>
          </>
        )}

        {activeTab === 'appointments' && (
          <section className="admin-panel admin-centered-panel">
            <div className="admin-panel-head" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CalendarClock size={18} />
                <h2>Appointments &amp; Email Briefs</h2>
                {appointmentMetrics.newCount > 0 && (
                  <span className="admin-notif-badge">{appointmentMetrics.newCount} New</span>
                )}
              </div>
              <button
                type="button"
                className="admin-lock-btn"
                onClick={() => void loadAppointments(passcode)}
              >
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            <div className="admin-summary-strip">
              <div className="admin-summary-box">
                <span className="tiny-description">New Inquiries</span>
                <strong>{appointmentMetrics.newCount}</strong>
              </div>
              <div className="admin-summary-box">
                <span className="tiny-description">Reviewed</span>
                <strong>{appointmentMetrics.reviewed}</strong>
              </div>
              <div className="admin-summary-box">
                <span className="tiny-description">Booked</span>
                <strong>{appointmentMetrics.booked}</strong>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="admin-empty">
                <Mail size={20} />
                <span>No appointments yet. Submissions from “Start a Project” / “Hire Me” appear here.</span>
              </div>
            ) : (
              <div className="admin-appt-list">
                {appointments.map((appt) => (
                  <div key={appt.id} className="admin-appt-card">
                    <div className="admin-appt-top">
                      <div>
                        <strong style={{ color: 'var(--fs-ink)' }}>{appt.name}</strong>
                        {appt.company && (
                          <span className="tiny-description" style={{ marginLeft: 8 }}>
                            · {appt.company}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <GlideSelect
                          value={appt.status}
                          ariaLabel={`Status for ${appt.name}`}
                          size="sm"
                          radius={12}
                          menuWidth={150}
                          align="right"
                          surfaceColor="#ffffff"
                          highlightColor="rgba(54, 100, 174, 0.14)"
                          textColor="var(--fs-ink)"
                          accentColor="var(--fs-ink)"
                          options={[
                            { value: 'new', label: 'New', tag: 'Inbox' },
                            { value: 'reviewed', label: 'Reviewed', tag: 'Seen' },
                            { value: 'booked', label: 'Booked', tag: 'Active' },
                          ]}
                          onChange={async (val) => {
                            const next = val as AppointmentItem['status'];
                            setAppointments((prev) =>
                              prev.map((a) => (a.id === appt.id ? { ...a, status: next } : a))
                            );
                            await updateAppointmentStatus(appt.id, next, passcode);
                            showSaved('Status updated');
                          }}
                        />
                        <button
                          type="button"
                          className="admin-lock-btn"
                          title="Delete appointment"
                          aria-label={`Delete appointment from ${appt.name}`}
                          onClick={async () => {
                            setAppointments((prev) => prev.filter((a) => a.id !== appt.id));
                            await deleteAppointment(appt.id, passcode);
                            showSaved('Appointment deleted');
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    {(appt.services.length > 0 || appt.preferredDate) && (
                      <div className="admin-appt-chips">
                        {appt.preferredDate && (
                          <span
                            className="gh-stack-chip"
                            style={{
                              background: 'rgba(54, 100, 174, 0.12)',
                              color: '#1e40af',
                              borderColor: 'rgba(54, 100, 174, 0.28)',
                              fontWeight: 600,
                            }}
                          >
                            📅 {appt.preferredDate}
                          </span>
                        )}
                        {appt.services.map((s) => (
                          <span key={s} className="gh-stack-chip">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                    {appt.about && <p className="small-description">{appt.about}</p>}
                    <span className="tiny-description">
                      {new Date(appt.created_at).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'invoices' && (
          <>
            <section className="admin-panel admin-centered-panel no-print">
              <div className="admin-panel-head" style={{ justifyContent: 'space-between', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {editingInvoice && (
                    <button
                      type="button"
                      className="admin-lock-btn"
                      onClick={() => setEditingInvoice(false)}
                    >
                      <ArrowLeft size={14} /> All Invoices
                    </button>
                  )}
                  <FileText size={18} />
                  <h2>{editingInvoice ? `Invoice #${draftInvoice.number}` : 'VEXERFX Invoices'}</h2>
                </div>
                <button
                  type="button"
                  className="eb-primary-btn"
                  style={{ marginTop: 0 }}
                  onClick={() => {
                    const fresh = createBlankInvoice(settings.invoices.length);
                    setDraftInvoice(fresh);
                    setSelectedInvId(fresh.id);
                    setEditingInvoice(true);
                  }}
                >
                  <Plus size={14} style={{ display: 'inline', marginRight: 6 }} />
                  New Invoice
                </button>
              </div>

              {!editingInvoice ? (
                <>
                  <div className="admin-summary-strip">
                    <div className="admin-summary-box">
                      <span className="tiny-description">Total Invoices</span>
                      <strong>{invoiceStats.totalCount}</strong>
                    </div>
                    <div className="admin-summary-box">
                      <span className="tiny-description">Collected (Paid + Adv.)</span>
                      <strong style={{ color: '#15803d' }}>${invoiceStats.paid.toFixed(2)}</strong>
                    </div>
                    <div className="admin-summary-box">
                      <span className="tiny-description">Balance Pending</span>
                      <strong style={{ color: '#b45309' }}>${invoiceStats.pending.toFixed(2)}</strong>
                    </div>
                  </div>

                  {/* Filter Pills */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {(['all', 'draft', 'unpaid', 'paid'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setInvoiceFilter(f)}
                        className={`admin-preset-btn ${invoiceFilter === f ? 'is-selected' : ''}`}
                      >
                        {f === 'unpaid' ? 'PENDING' : f.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {/* Clean List-Only View */}
                  <div className="admin-invoice-list" style={{ marginTop: 6 }}>
                    {filteredInvoices.length === 0 ? (
                      <div className="admin-empty">
                        <FileText size={20} />
                        <span>No invoices here yet. Click &ldquo;New Invoice&rdquo; to create one.</span>
                      </div>
                    ) : (
                      filteredInvoices.map((inv) => {
                        const tot =
                          inv.items.reduce((s, i) => s + i.qty * i.rate, 0) *
                          (1 + inv.taxPercent / 100);
                        const statusLabel =
                          inv.status === 'paid'
                            ? 'PAID'
                            : inv.status === 'unpaid'
                              ? 'PENDING'
                              : 'DRAFT';
                        return (
                          <div
                            key={inv.id}
                            className={`admin-inv-row ${selectedInvId === inv.id ? 'is-active' : ''}`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedInvId(inv.id);
                                setDraftInvoice(inv);
                                setEditingInvoice(true);
                              }}
                              style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                background: 'transparent',
                                border: 'none',
                                textAlign: 'left',
                                color: 'inherit',
                                padding: 0,
                              }}
                            >
                              <div>
                                <strong>#{inv.number}</strong>
                                <div className="tiny-description">
                                  {inv.clientName || 'Unnamed Client'} · {inv.issueDate}
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span className={`inv-status-pill is-${inv.status}`}>
                                  {statusLabel}
                                </span>
                                <strong style={{ minWidth: 80, textAlign: 'right' }}>
                                  {inv.currency}
                                  {tot.toFixed(2)}
                                </strong>
                              </div>
                            </button>
                            <button
                              type="button"
                              className="admin-lock-btn"
                              style={{ marginLeft: 10 }}
                              title="Delete invoice"
                              aria-label={`Delete invoice #${inv.number}`}
                              onClick={() => void handleDeleteInvoice(inv.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              ) : (
                <div className="admin-invoice-sheet">
                  <div className="admin-inv-sheet-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <BrandMark style={{ width: 26, height: 26 }} />
                      <div>
                        <strong style={{ fontSize: 16, color: 'var(--fs-ink)' }}>VEXERFX</strong>
                        <div className="tiny-description">vexerfxwork@gmail.com</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className={`inv-status-pill is-${draftInvoice.status}`}>
                        {draftInvoice.status === 'paid'
                          ? 'PAID'
                          : draftInvoice.status === 'unpaid'
                            ? 'PENDING'
                            : 'DRAFT'}
                      </span>
                      <span className="tiny-description" style={{ whiteSpace: 'nowrap' }}>
                        INVOICE #
                      </span>
                      <input
                        type="text"
                        className="fs-input"
                        style={{ width: 110, textAlign: 'right', fontWeight: 700 }}
                        value={draftInvoice.number}
                        onChange={(e) =>
                          setDraftInvoice((p) => ({ ...p, number: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  {/* Top Customer & Date Details */}
                  <div className="admin-inv-details-block">
                    <div className="admin-two-col">
                      <label className="fs-field">
                        <span className="tiny-description">Client Name</span>
                        <input
                          type="text"
                          className="fs-input"
                          value={draftInvoice.clientName}
                          onChange={(e) =>
                            setDraftInvoice((p) => ({ ...p, clientName: e.target.value }))
                          }
                          placeholder="Client name"
                        />
                      </label>
                      <label className="fs-field">
                        <span className="tiny-description">Company / Brand</span>
                        <input
                          type="text"
                          className="fs-input"
                          value={draftInvoice.clientCompany}
                          onChange={(e) =>
                            setDraftInvoice((p) => ({ ...p, clientCompany: e.target.value }))
                          }
                          placeholder="Company"
                        />
                      </label>
                    </div>

                    <div className="admin-three-col">
                      <label className="fs-field">
                        <span className="tiny-description">Issue Date</span>
                        <input
                          type="date"
                          className="fs-input"
                          value={draftInvoice.issueDate}
                          onChange={(e) =>
                            setDraftInvoice((p) => ({ ...p, issueDate: e.target.value }))
                          }
                        />
                      </label>
                      <label className="fs-field">
                        <span className="tiny-description">Due Date</span>
                        <input
                          type="date"
                          className="fs-input"
                          value={draftInvoice.dueDate}
                          onChange={(e) =>
                            setDraftInvoice((p) => ({ ...p, dueDate: e.target.value }))
                          }
                        />
                      </label>
                      <label className="fs-field">
                        <span className="tiny-description">Currency &amp; Payment Status</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <select
                            className="fs-input"
                            value={draftInvoice.currency}
                            onChange={(e) =>
                              setDraftInvoice((p) => ({
                                ...p,
                                currency: e.target.value as '$' | '₹' | '€',
                              }))
                            }
                          >
                            <option value="$">USD ($)</option>
                            <option value="₹">INR (₹)</option>
                            <option value="€">EUR (€)</option>
                          </select>
                          <select
                            className="fs-input"
                            value={draftInvoice.status}
                            onChange={(e) =>
                              setDraftInvoice((p) => ({
                                ...p,
                                status: e.target.value as InvoiceRecord['status'],
                              }))
                            }
                          >
                            <option value="draft">Draft</option>
                            <option value="unpaid">Pending</option>
                            <option value="paid">Paid</option>
                          </select>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Separated Line Items Workspace */}
                  <div className="admin-inv-items-section">
                    <div className="admin-inv-items-head">
                      <span className="tiny-description" style={{ fontWeight: 700, letterSpacing: '0.06em' }}>
                        LINE ITEMS
                      </span>
                      <button
                        type="button"
                        className="admin-lock-btn no-print"
                        onClick={() =>
                          setDraftInvoice((p) => ({
                            ...p,
                            items: [
                              ...p.items,
                              { id: `item-${Date.now()}`, description: '', qty: 1, rate: 0 },
                            ],
                          }))
                        }
                      >
                        <Plus size={14} /> Add Line Item
                      </button>
                    </div>

                    <div className="admin-inv-items">
                      {draftInvoice.items.length === 0 ? (
                        <div className="admin-empty" style={{ padding: 20 }}>
                          <span>No line items yet — click &ldquo;Add Line Item&rdquo; above.</span>
                        </div>
                      ) : (
                        draftInvoice.items.map((row, idx) => (
                          <div key={row.id} className="admin-inv-item-row">
                            <input
                              type="text"
                              className="fs-input"
                              value={row.description}
                              placeholder="Deliverable description"
                              onChange={(e) => {
                                const items = [...draftInvoice.items];
                                items[idx] = { ...row, description: e.target.value };
                                setDraftInvoice((p) => ({ ...p, items }));
                              }}
                            />
                            <input
                              type="number"
                              min={1}
                              className="fs-input"
                              value={row.qty}
                              onChange={(e) => {
                                const items = [...draftInvoice.items];
                                items[idx] = { ...row, qty: Number(e.target.value) || 1 };
                                setDraftInvoice((p) => ({ ...p, items }));
                              }}
                            />
                            <input
                              type="number"
                              min={0}
                              className="fs-input"
                              value={row.rate}
                              onChange={(e) => {
                                const items = [...draftInvoice.items];
                                items[idx] = { ...row, rate: Number(e.target.value) || 0 };
                                setDraftInvoice((p) => ({ ...p, items }));
                              }}
                            />
                            <button
                              type="button"
                              className="admin-lock-btn no-print"
                              onClick={() =>
                                setDraftInvoice((p) => ({
                                  ...p,
                                  items: p.items.filter((i) => i.id !== row.id),
                                }))
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="admin-inv-totals">
                    <div>
                      <span className="tiny-description">Subtotal</span>
                      <strong>
                        {draftInvoice.currency}
                        {invoiceTotals.subtotal.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <span className="tiny-description">Tax (%)</span>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        className="fs-input"
                        style={{ width: 68 }}
                        value={draftInvoice.taxPercent}
                        onChange={(e) =>
                          setDraftInvoice((p) => ({
                            ...p,
                            taxPercent: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <span className="tiny-description">Advance Received</span>
                      <input
                        type="number"
                        min={0}
                        className="fs-input"
                        style={{ width: 96 }}
                        value={draftInvoice.advanceReceived || 0}
                        onChange={(e) =>
                          setDraftInvoice((p) => ({
                            ...p,
                            advanceReceived: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <span className="tiny-description">Payment Method</span>
                      <select
                        className="fs-input"
                        value={draftInvoice.paymentMethod || 'Bank Transfer'}
                        onChange={(e) =>
                          setDraftInvoice((p) => ({ ...p, paymentMethod: e.target.value }))
                        }
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="UPI">UPI</option>
                        <option value="Stripe">Stripe</option>
                        <option value="PayPal">PayPal</option>
                        <option value="Cash">Cash</option>
                      </select>
                    </div>
                    <div>
                      <span className="tiny-description">
                        {invoiceTotals.advance > 0 ? 'Balance Due' : 'Total Due'}
                      </span>
                      <strong style={{ fontSize: 22, color: 'var(--fs-ink)' }}>
                        {draftInvoice.currency}
                        {(invoiceTotals.advance > 0
                          ? invoiceTotals.balance
                          : invoiceTotals.total
                        ).toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-inv-actions no-print">
                    <button type="button" className="eb-primary-btn" style={{ marginTop: 0 }} onClick={handleSaveInvoice}>
                      <Check size={14} style={{ display: 'inline', marginRight: 6 }} />
                      Save Invoice
                    </button>

                    <GlideSelect
                      placeholder="Share Invoice"
                      ariaLabel="Share Invoice"
                      size="lg"
                      radius={14}
                      menuWidth={210}
                      placement="top"
                      align="right"
                      surfaceColor="#ffffff"
                      highlightColor="rgba(54, 100, 174, 0.14)"
                      textColor="var(--fs-ink)"
                      accentColor="var(--fs-ink)"
                      options={[
                        { value: 'pdf', label: 'Save as PDF', tag: 'A4' },
                        { value: 'png', label: 'Image (PNG)', tag: 'Hi-Res' },
                        { value: 'print', label: 'Print', tag: 'Direct' },
                      ]}
                      onChange={(val) => {
                        const mode = val as 'pdf' | 'png' | 'print';
                        setPrinterModal({ open: true, mode });
                      }}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Clean Printable PDF Invoice Document */}
            <article className="invoice-print-doc" aria-hidden="true">
              <div className="inv-doc-top">
                <div className="inv-doc-parties">
                  <div>
                    <div className="inv-doc-label">Invoice To</div>
                    <div className="inv-doc-client-name">
                      {draftInvoice.clientName || 'Client Name'}
                    </div>
                    {draftInvoice.clientCompany && (
                      <div className="inv-doc-muted">{draftInvoice.clientCompany}</div>
                    )}
                  </div>
                  <div className="inv-doc-dates">
                    <div>
                      <span className="inv-doc-label">No. Invoice:</span>
                      <strong>#{draftInvoice.number}</strong>
                    </div>
                    <div>
                      <span className="inv-doc-label">Date:</span>
                      <strong>{draftInvoice.issueDate}</strong>
                    </div>
                    <div>
                      <span className="inv-doc-label">Due:</span>
                      <strong>{draftInvoice.dueDate}</strong>
                    </div>
                  </div>
                </div>

                <div className="inv-doc-hero-row">
                  <div>
                    <div className="inv-doc-big-title">Invoice</div>
                    <div className="inv-doc-tagline">
                      Digital Ideas. Built to Succeed.
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <div className="inv-doc-brand-pill">
                      <span>VEXERFX</span>
                      <BrandMark style={{ width: 18, height: 18, color: '#ffffff' }} />
                    </div>
                    <span className={`inv-status-pill is-${draftInvoice.status}`}>
                      {draftInvoice.status === 'paid'
                        ? 'PAID'
                        : draftInvoice.status === 'unpaid'
                          ? 'PENDING'
                          : 'DRAFT'}
                    </span>
                  </div>
                </div>

                <div className="inv-doc-info-row">
                  <div className="inv-doc-terms">
                    <div className="inv-doc-label">TERMS &amp; CONDITIONS</div>
                    <p>{draftInvoice.notes}</p>
                  </div>
                  <div className="inv-doc-contact-box">
                    <div className="inv-doc-label">FIND US FOR MORE INFORMATION</div>
                    <div>vexerfxwork@gmail.com</div>
                    <div>github.com/vexer-exe</div>
                    <div>Available Worldwide · Remote</div>
                  </div>
                </div>
              </div>

              <div className="inv-doc-bottom">
                <table className="inv-doc-table">
                  <thead>
                    <tr>
                      <th>ITEM DESCRIPTION</th>
                      <th style={{ textAlign: 'right' }}>UNIT PRICE</th>
                      <th style={{ textAlign: 'right' }}>QUANTITY</th>
                      <th style={{ textAlign: 'right' }}>AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draftInvoice.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.description || 'Service Deliverable'}</td>
                        <td style={{ textAlign: 'right' }}>
                          {draftInvoice.currency}
                          {item.rate.toFixed(2)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {String(item.qty).padStart(2, '0')}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>
                          {draftInvoice.currency}
                          {(item.qty * item.rate).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="inv-doc-totals-bar">
                  <div className="inv-doc-pill-group">
                    <span className="inv-doc-pill-sub">
                      {invoiceTotals.advance > 0
                        ? `ADVANCE (${draftInvoice.paymentMethod || 'Paid'}): ${draftInvoice.currency}${invoiceTotals.advance.toFixed(2)}`
                        : `SUB TOTAL: ${draftInvoice.currency}${invoiceTotals.subtotal.toFixed(2)}`}
                    </span>
                    {draftInvoice.taxPercent > 0 && (
                      <span className="inv-doc-pill-sub">
                        TAX ({draftInvoice.taxPercent}%): {draftInvoice.currency}
                        {invoiceTotals.tax.toFixed(2)}
                      </span>
                    )}
                    <span className="inv-doc-pill-total">
                      {invoiceTotals.advance > 0
                        ? `BALANCE DUE: ${draftInvoice.currency}${invoiceTotals.balance.toFixed(2)}`
                        : `TOTAL: ${draftInvoice.currency}${invoiceTotals.total.toFixed(2)}`}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </>
        )}

        {activeTab === 'theme' && (
          <div className="admin-two-col">
            <section className="admin-panel">
              <div className="admin-panel-head">
                <ShieldCheck size={18} />
                <h2>Profile Availability</h2>
              </div>
              <div className="admin-toggle-row">
                <div>
                  <div className="small-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
                    Available for work
                  </div>
                  <div className="tiny-description">
                    {availableForWork ? 'Showing green Available badge' : 'Showing Booked badge'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={availableForWork}
                  className={`admin-switch ${availableForWork ? 'is-on' : ''}`}
                  onClick={() => {
                    const next = !availableForWork;
                    setAvailableForWork(next);
                    void handleSaveSettings({ availableForWork: next }, 'Availability updated');
                  }}
                >
                  <span className="admin-switch-thumb" />
                </button>
              </div>
              <label className="fs-field" style={{ marginTop: 12 }}>
                <span className="tiny-description">Banner Text</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="fs-input"
                    value={statusText}
                    onChange={(e) => setStatusText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="eb-primary-btn"
                    style={{ marginTop: 0, whiteSpace: 'nowrap' }}
                    onClick={() => void handleSaveSettings({ statusText }, 'Banner saved')}
                  >
                    Save
                  </button>
                </div>
              </label>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-head">
                <Palette size={18} />
                <h2>Site Theme (Admin Only)</h2>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    className="admin-preset-btn"
                    onClick={() => {
                      setDraftTheme(preset);
                      void handleSaveSettings({ theme: preset }, `${preset.name} applied`);
                    }}
                  >
                    <span
                      className="theme-swatch"
                      style={{
                        width: 18,
                        height: 18,
                        minWidth: 18,
                        minHeight: 18,
                        background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.light} 50%)`,
                      }}
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
              <div className="admin-color-grid">
                {(
                  [
                    ['ink', 'Ink & Buttons'],
                    ['primary', 'Primary Accent'],
                    ['light', 'Cloth Tint'],
                    ['background', 'Page Base'],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="admin-color-item">
                    <span
                      className="admin-color-swatch"
                      style={{ background: draftTheme[field] }}
                      aria-hidden="true"
                    >
                      <input
                        type="color"
                        className="admin-color-native"
                        value={draftTheme[field]}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({ ...prev, [field]: e.target.value }))
                        }
                      />
                    </span>
                    <span className="tiny-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
                      {label}
                    </span>
                    <span className="tiny-description" style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>
                      {draftTheme[field].toUpperCase()}
                    </span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                className="eb-primary-btn"
                style={{ marginTop: 12, width: 'fit-content' }}
                onClick={() => void handleSaveSettings({ theme: draftTheme }, 'Custom theme saved')}
              >
                <Sparkles size={14} style={{ display: 'inline', marginRight: 6 }} />
                Save Theme
              </button>
            </section>
          </div>
        )}

        {activeTab === 'deliveries' && (
          <div className="admin-two-col">
            <section className="admin-panel">
              <div className="admin-panel-head">
                <Send size={16} />
                <h3>Create Client Video Delivery</h3>
              </div>
              <p className="small-description" style={{ marginBottom: 14 }}>
                Share a temporary preview link. Clients can watch the full video for free, while downloading stays locked until you approve payment.
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  alignItems: 'flex-end',
                  marginBottom: 16,
                  padding: '12px',
                  borderRadius: 16,
                  background: 'rgba(var(--fs-blue-rgb), 0.06)',
                }}
              >
                <label className="fs-field" htmlFor="admin-upi-id" style={{ flex: 1, margin: 0 }}>
                  <span className="tiny-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
                    Payment UPI ID (for Client QR Code)
                  </span>
                  <input
                    id="admin-upi-id"
                    className="fs-input"
                    placeholder="e.g. yourname@okaxis"
                    value={upiDraft}
                    onChange={(e) => setUpiDraft(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="admin-lock-btn"
                  style={{ height: 42, whiteSpace: 'nowrap' }}
                  onClick={() =>
                    void handleSaveSettings(
                      { upiId: upiDraft.trim() || 'vexerfx@upi' },
                      'UPI ID saved'
                    )
                  }
                >
                  <Check size={14} /> Save UPI
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const clientName = delClientName.trim();
                  const title = delTitle.trim();
                  if (!clientName || !title) {
                    showSaved('Enter client name & video title');
                    return;
                  }
                  if (!delVideoFile && !delVideoUrl.trim()) {
                    showSaved('Upload a video or paste a video URL');
                    return;
                  }

                  let videoSrc = delVideoUrl.trim();
                  const id = `del-${Date.now()}`;
                  if (delVideoFile) {
                    const blobId = `delivery-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
                    await saveMediaBlob(blobId, delVideoFile);
                    videoSrc = `idb://${blobId}`;
                  }

                  const days = Math.max(1, Number(delExpiryDays) || 7);
                  const token =
                    Math.random().toString(36).slice(2, 8) +
                    Date.now().toString(36).slice(-4);
                  const newItem: ClientDeliveryItem = {
                    id,
                    token,
                    clientName,
                    title,
                    videoSrc,
                    price: String(Math.max(0, Number(delPrice) || 0)),
                    currency: delCurrency,
                    approvedToDownload: false,
                    expiresAt: new Date(Date.now() + days * 86400000).toISOString(),
                    createdAt: new Date().toISOString(),
                  };

                  await handleSaveSettings(
                    { deliveries: [newItem, ...settings.deliveries] },
                    'Temporary delivery link created'
                  );
                  setDelClientName('');
                  setDelTitle('');
                  setDelVideoUrl('');
                  setDelVideoFile(null);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className="fs-field" htmlFor="del-client">
                    <span className="tiny-description">Client Name</span>
                    <input
                      id="del-client"
                      className="fs-input"
                      placeholder="e.g. Alex Rivera"
                      value={delClientName}
                      onChange={(e) => setDelClientName(e.target.value)}
                      required
                    />
                  </label>
                  <label className="fs-field" htmlFor="del-title">
                    <span className="tiny-description">Video Title</span>
                    <input
                      id="del-title"
                      className="fs-input"
                      placeholder="e.g. Final Brand Reel"
                      value={delTitle}
                      onChange={(e) => setDelTitle(e.target.value)}
                      required
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, alignItems: 'end' }}>
                  <label className="fs-field" htmlFor="del-price">
                    <span
                      className="tiny-description"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#15803d', fontWeight: 600 }}
                    >
                      <Banknote size={15} color="#16a34a" /> Price
                    </span>
                    <input
                      id="del-price"
                      type="number"
                      min="0"
                      step="1"
                      className="fs-input"
                      value={delPrice}
                      onChange={(e) => setDelPrice(e.target.value)}
                    />
                  </label>
                  <div className="fs-field">
                    <span className="tiny-description">Currency</span>
                    <GlideSelect
                      value={delCurrency}
                      ariaLabel="Delivery currency"
                      size="sm"
                      radius={14}
                      menuWidth={150}
                      surfaceColor="#ffffff"
                      highlightColor="rgba(54, 100, 174, 0.14)"
                      textColor="var(--fs-ink)"
                      accentColor="var(--fs-ink)"
                      options={[
                        { value: 'USD', label: '$ USD', tag: 'Dollar' },
                        { value: 'INR', label: '₹ INR', tag: 'Rupee' },
                        { value: 'EUR', label: '€ EUR', tag: 'Euro' },
                      ]}
                      onChange={(val) => setDelCurrency(val as DeliveryCurrency)}
                    />
                  </div>
                  <label className="fs-field" htmlFor="del-expiry">
                    <span className="tiny-description">Expiry (Days)</span>
                    <input
                      id="del-expiry"
                      type="number"
                      min="1"
                      max="90"
                      className="fs-input"
                      value={delExpiryDays}
                      onChange={(e) => setDelExpiryDays(e.target.value)}
                    />
                  </label>
                </div>

                <div className="fs-field">
                  <span className="tiny-description">Upload Edited Video (or paste URL below)</span>
                  <label className="admin-upload-btn" style={{ width: 'fit-content', marginTop: 4 }}>
                    <Upload size={14} />
                    <span>{delVideoFile ? delVideoFile.name : 'Choose Video File'}</span>
                    <input
                      type="file"
                      accept="video/*"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setDelVideoFile(file);
                      }}
                    />
                  </label>
                </div>

                <label className="fs-field" htmlFor="del-url">
                  <span className="tiny-description">Video URL (optional if file uploaded)</span>
                  <input
                    id="del-url"
                    className="fs-input"
                    placeholder="https://...mp4"
                    value={delVideoUrl}
                    onChange={(e) => setDelVideoUrl(e.target.value)}
                  />
                </label>

                <button type="submit" className="eb-primary-btn" style={{ width: 'fit-content' }}>
                  <Plus size={14} style={{ display: 'inline', marginRight: 6 }} />
                  Generate Temporary Link
                </button>
              </form>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-head">
                <Film size={16} />
                <h3>Active Client Links ({settings.deliveries.length})</h3>
              </div>

              {settings.deliveries.length === 0 ? (
                <div className="admin-empty">
                  <Send size={20} />
                  <span>No client deliveries yet. Generate a temporary link on the left.</span>
                </div>
              ) : (
                <div className="admin-appt-list">
                  {settings.deliveries.map((del) => {
                    const expired = new Date(del.expiresAt).getTime() < Date.now();
                    const shareUrl = `${window.location.origin}/#delivery=${del.token}`;
                    return (
                      <div key={del.id} className="admin-appt-card">
                        <div className="admin-appt-top">
                          <div>
                            <strong style={{ color: 'var(--fs-ink)' }}>{del.title}</strong>
                            <span className="tiny-description" style={{ marginLeft: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              · {del.clientName} ·{' '}
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#15803d', fontWeight: 600 }}>
                                <Banknote size={14} color="#16a34a" />
                                {formatDeliveryPrice(del.price, del.currency)}
                              </span>
                            </span>
                          </div>
                          <span
                            className="gh-stack-chip"
                            style={{
                              background: expired
                                ? 'rgba(220, 38, 38, 0.1)'
                                : del.approvedToDownload
                                ? 'rgba(22, 163, 74, 0.12)'
                                : 'rgba(217, 119, 6, 0.12)',
                              color: expired
                                ? '#b91c1c'
                                : del.approvedToDownload
                                ? '#15803d'
                                : '#b45309',
                              borderColor: 'transparent',
                              fontWeight: 600,
                            }}
                          >
                            {expired
                              ? 'Expired'
                              : del.approvedToDownload
                              ? 'Approved'
                              : 'Locked'}
                          </span>
                        </div>

                        <span className="tiny-description">
                          Expires: {new Date(del.expiresAt).toLocaleDateString()}
                        </span>

                        {editingDelId === del.id && (
                          <div
                            style={{
                              display: 'flex',
                              gap: 8,
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              marginTop: 6,
                              padding: '8px 10px',
                              borderRadius: 12,
                              background: 'rgba(var(--fs-blue-rgb), 0.06)',
                            }}
                          >
                            <Banknote size={15} color="#16a34a" />
                            <input
                              type="number"
                              min="0"
                              step="1"
                              className="fs-input"
                              style={{ width: 96, padding: '7px 12px' }}
                              value={editDelPrice}
                              onChange={(e) => setEditDelPrice(e.target.value)}
                              aria-label="Edit price"
                            />
                            <GlideSelect
                              value={editDelCurrency}
                              ariaLabel="Edit currency"
                              size="sm"
                              radius={12}
                              menuWidth={140}
                              surfaceColor="#ffffff"
                              highlightColor="rgba(54, 100, 174, 0.14)"
                              textColor="var(--fs-ink)"
                              accentColor="var(--fs-ink)"
                              options={[
                                { value: 'USD', label: '$ USD' },
                                { value: 'INR', label: '₹ INR' },
                                { value: 'EUR', label: '€ EUR' },
                              ]}
                              onChange={(val) => setEditDelCurrency(val as DeliveryCurrency)}
                            />
                            <button
                              type="button"
                              className="admin-lock-btn"
                              onClick={() => {
                                const next = settings.deliveries.map((item) =>
                                  item.id === del.id
                                    ? {
                                        ...item,
                                        price: String(Math.max(0, Number(editDelPrice) || 0)),
                                        currency: editDelCurrency,
                                      }
                                    : item
                                );
                                void handleSaveSettings({ deliveries: next }, 'Price updated');
                                setEditingDelId('');
                              }}
                            >
                              <Check size={13} /> Save
                            </button>
                            <button
                              type="button"
                              className="admin-lock-btn"
                              onClick={() => setEditingDelId('')}
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                          <button
                            type="button"
                            className="admin-lock-btn"
                            onClick={() => {
                              setEditingDelId(del.id);
                              setEditDelPrice(del.price);
                              setEditDelCurrency(del.currency ?? 'USD');
                            }}
                          >
                            <Pencil size={13} />
                            <span>Edit Price</span>
                          </button>

                          <button
                            type="button"
                            className="admin-lock-btn"
                            onClick={() => {
                              const next = settings.deliveries.map((item) =>
                                item.id === del.id
                                  ? { ...item, approvedToDownload: !item.approvedToDownload }
                                  : item
                              );
                              void handleSaveSettings(
                                { deliveries: next },
                                del.approvedToDownload ? 'Download locked' : 'Download approved'
                              );
                            }}
                          >
                            {del.approvedToDownload ? <Lock size={13} /> : <Unlock size={13} />}
                            <span>{del.approvedToDownload ? 'Lock' : 'Approve Download'}</span>
                          </button>

                          <button
                            type="button"
                            className="admin-lock-btn"
                            onClick={() => {
                              void navigator.clipboard.writeText(shareUrl);
                              setDelCopiedId(del.id);
                              setTimeout(() => setDelCopiedId(''), 1800);
                            }}
                          >
                            {delCopiedId === del.id ? <Check size={13} /> : <Copy size={13} />}
                            <span>{delCopiedId === del.id ? 'Copied!' : 'Copy Link'}</span>
                          </button>

                          <a
                            href={`/#delivery=${del.token}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-lock-btn"
                            style={{ textDecoration: 'none' }}
                          >
                            <ExternalLink size={13} />
                            <span>Preview</span>
                          </a>

                          <button
                            type="button"
                            className="admin-lock-btn"
                            title="Delete delivery"
                            onClick={async () => {
                              if (del.videoSrc.startsWith('idb://')) {
                                await deleteMediaBlob(del.videoSrc.slice(6));
                              }
                              const next = settings.deliveries.filter((item) => item.id !== del.id);
                              await handleSaveSettings({ deliveries: next }, 'Delivery deleted');
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      <ReceiptPrinter
        open={printerModal.open}
        mode={printerModal.mode}
        invoice={draftInvoice}
        totals={invoiceTotals}
        onComplete={() => {
          if (printerModal.mode === 'png') {
            downloadInvoiceImage(draftInvoice, invoiceTotals, settings.theme);
            showSaved('Invoice PNG downloaded');
          } else {
            window.print();
          }
        }}
        onClose={() => setPrinterModal((p) => ({ ...p, open: false }))}
      />
    </div>
  );
}
