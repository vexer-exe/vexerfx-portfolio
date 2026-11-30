import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Briefcase, Code2, Home, Layers, Mail, Palette, X } from 'lucide-react';
import { BrandMark } from './Icons';
import { PillButton } from './Buttons';
import { DateRangeCalendar } from './DateRangeCalendar';
import { NotchNav, type NotchItemData } from '@/components/ui/adaptive-notch-navigation-bar';
import { useSiteSettings } from '../lib/siteStore';
import { DEFAULT_THEME, THEME_PRESETS, applyThemeState, type ThemeState } from '../config/theme';

export function GradualScrollBlur() {
  return (
    <div className="scroll-gradual-blur" aria-hidden="true">
      <div className="scroll-blur-layer layer-1" />
      <div className="scroll-blur-layer layer-2" />
      <div className="scroll-blur-layer layer-3" />
      <div className="scroll-blur-layer layer-4" />
    </div>
  );
}

export function Loader({ done }: { done: boolean }) {
  return (
    <div className={`fs-loader ${done ? 'is-done' : ''}`} aria-hidden={done}>
      <div className="fs-loader-card">
        <div className="fs-loader-glow" aria-hidden="true" />
        <div className="fs-loader-ring" aria-hidden="true" />
        <div className="fs-loader-core">
          <div className="fs-loader-mark">
            <BrandMark style={{ width: 46, height: 46 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

interface NavbarProps {
  ready: boolean;
  onOpenModal: () => void;
}

const NAV_ITEMS: NotchItemData[] = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'work', label: 'Work', icon: Briefcase },
  { id: 'developer', label: 'GitHub', icon: Code2 },
  { id: 'contact', label: 'Contact', icon: Mail },
];

export function Navbar({ ready, onOpenModal }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('top');
  const scrollLockRef = useRef<{ targetId: string | null; until: number }>({
    targetId: null,
    until: 0,
  });

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);

    const clearLock = () => {
      scrollLockRef.current = { targetId: null, until: 0 };
    };

    const updateActiveFromScroll = () => {
      const lock = scrollLockRef.current;
      if (lock.targetId && Date.now() < lock.until) {
        const targetEl = document.getElementById(lock.targetId);
        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
        const arrived =
          lock.targetId === 'top'
            ? window.scrollY < 40
            : lock.targetId === 'contact' && atBottom
              ? true
              : targetEl
                ? Math.abs(targetEl.getBoundingClientRect().top) < 120
                : false;

        if (!arrived) return;
        clearLock();
      }

      const anchor = window.innerHeight * 0.35;
      let currentId = sectionIds[0];

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= anchor) {
          currentId = id;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        currentId = sectionIds[sectionIds.length - 1];
      }

      setActiveId((prev) => (prev === currentId ? prev : currentId));
    };

    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    window.addEventListener('scrollend', clearLock, { passive: true });
    window.addEventListener('wheel', clearLock, { passive: true });
    window.addEventListener('touchstart', clearLock, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateActiveFromScroll);
      window.removeEventListener('scrollend', clearLock);
      window.removeEventListener('wheel', clearLock);
      window.removeEventListener('touchstart', clearLock);
    };
  }, []);

  const handleNavSelect = (id: string) => {
    scrollLockRef.current = { targetId: id, until: Date.now() + 2500 };
    setActiveId(id);
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const logoSlot = (
    <a
      href="#top"
      onClick={(e) => {
        e.preventDefault();
        handleNavSelect('top');
      }}
      className="flex items-center gap-2 text-white"
      aria-label="VEXERFX Home"
    >
      <BrandMark style={{ color: '#ffffff', width: 20, height: 20 }} />
      <span className="hidden sm:inline text-xs font-bold tracking-[0.2em] uppercase">
        VEXERFX
      </span>
    </a>
  );

  const rightSlot = (
    <button
      type="button"
      onClick={onOpenModal}
      className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
    >
      <span>Get In Touch</span>
      <ArrowUpRight className="size-3.5" />
    </button>
  );

  return (
    <NotchNav
      items={NAV_ITEMS}
      activeId={activeId}
      ready={ready}
      logo={logoSlot}
      rightContent={rightSlot}
      onActiveChange={handleNavSelect}
    />
  );
}

export function Sidetab({ onOpenModal }: { onOpenModal: () => void }) {
  return (
    <button
      type="button"
      className="fs-sidetab"
      onClick={onOpenModal}
      aria-label="Start a Project"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        className="fs-sidetab-wing is-top"
      >
        <path d="M 20 0 C 20 11.046 11.046 20 0 20 H 20 V 0 Z" fill="currentColor" />
      </svg>
      <span className="fs-sidetab-pill">
        <ArrowUpRight size={14} />
        <span className="fs-sidetab-text">Start a Project</span>
      </span>
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        className="fs-sidetab-wing is-bottom"
      >
        <path d="M 20 20 C 20 8.954 11.046 0 0 0 H 20 V 20 Z" fill="currentColor" />
      </svg>
    </button>
  );
}

export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeState>(DEFAULT_THEME);

  useEffect(() => {
    const saved = window.localStorage.getItem('vexerfx-theme-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as ThemeState;
        setTheme(parsed);
        applyThemeState(parsed);
      } catch {
        // ignore invalid storage
      }
    }
  }, []);

  const updateTheme = (next: ThemeState) => {
    setTheme(next);
    applyThemeState(next);
    window.localStorage.setItem('vexerfx-theme-state', JSON.stringify(next));
  };

  return (
    <div className="theme-picker-wrap">
      <button
        type="button"
        className="theme-picker-btn"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Customize theme colors"
      >
        <span className="theme-picker-dot" />
        <Palette size={13} />
        <span>Theme</span>
      </button>

      {open && (
        <div
          className="theme-picker-panel"
          style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.65vw', minWidth: 220 }}
          role="region"
          aria-label="Color controls"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45vw' }}>
            {THEME_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className="theme-swatch"
                style={{
                  background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.light} 50%)`,
                }}
                title={preset.name}
                aria-label={`Select ${preset.name} theme`}
                onClick={() => updateTheme(preset)}
              />
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4vw' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--fs-ink)' }}>
              <span>Buttons &amp; Text</span>
              <input
                type="color"
                className="theme-color-input"
                value={theme.ink}
                aria-label="Buttons and text color"
                onChange={(e) => updateTheme({ ...theme, ink: e.target.value })}
              />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--fs-ink)' }}>
              <span>Accent</span>
              <input
                type="color"
                className="theme-color-input"
                value={theme.primary}
                aria-label="Accent color"
                onChange={(e) => updateTheme({ ...theme, primary: e.target.value })}
              />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--fs-ink)' }}>
              <span>Light Tint</span>
              <input
                type="color"
                className="theme-color-input"
                value={theme.light}
                aria-label="Light tint color"
                onChange={(e) => updateTheme({ ...theme, light: e.target.value })}
              />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--fs-ink)' }}>
              <span>Background</span>
              <input
                type="color"
                className="theme-color-input"
                value={theme.background}
                aria-label="Background color"
                onChange={(e) => updateTheme({ ...theme, background: e.target.value })}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

export function CookiePopup() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside className="cookies-popup" aria-label="Cookie Preferences">
      <div className="small-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
        We Value Your Privacy
      </div>
      <p className="tiny-description">
        We use essential cookies to run this site and, with your permission, analytics to improve it.
      </p>
      <div className="cookies-popup-actions">
        <button
          type="button"
          className="button is-outline tiny-description"
          onClick={() => setDismissed(true)}
        >
          Decline
        </button>
        <button
          type="button"
          className="button is-primary tiny-description"
          onClick={() => setDismissed(true)}
        >
          Accept
        </button>
      </div>
    </aside>
  );
}

const NEED_OPTIONS = [
  'Web Development',
  'Video Editing',
  'App & Lab Dev',
  'Graphic Design',
  'Motion & VFX',
  'Branding',
];

interface ProjectBriefModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProjectBriefModal({ open, onClose }: ProjectBriefModalProps) {
  const { submitAppointment } = useSiteSettings();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [preferredDate, setPreferredDate] = useState('');
  const [about, setAbout] = useState('');

  useEffect(() => {
    if (!open) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const toggleNeed = (need: string) => {
    setSelectedNeeds((prev) =>
      prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitAppointment({
      name: name || 'New Client',
      company,
      services: selectedNeeds,
      preferredDate,
      about,
    });
    const subject = encodeURIComponent(
      `Project Brief from ${name || 'New Client'}${company ? ` (${company})` : ''}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nCompany / Channel: ${company}\nServices: ${selectedNeeds.join(', ') || 'General'}\nPreferred Date: ${preferredDate || 'Flexible'}\n\nAbout the project:\n${about}`
    );
    window.location.href = `mailto:vexerfxwork@gmail.com?subject=${subject}&body=${body}`;
    onClose();
  };

  return (
    <div
      className={`fs-overlay ${open ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      aria-hidden={!open}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="fs-overlay-card" data-lenis-prevent onSubmit={handleSubmit}>
        <div>
          <h2 id="brief-modal-title" className="small-subheadline">
            Let&apos;s build your next big thing.
          </h2>
          <p className="small-description" style={{ marginTop: '0.45vw' }}>
            Tell me what you&apos;re building, editing, or launching.
          </p>
        </div>

        <label className="fs-field">
          <span className="tiny-description">Name</span>
          <input
            type="text"
            required
            className="fs-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
        </label>

        <label className="fs-field">
          <span className="tiny-description">Brand / Channel</span>
          <input
            type="text"
            className="fs-input"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Brand, studio, or channel"
          />
        </label>

        <div className="fs-field">
          <span className="tiny-description">What do you need?</span>
          <div className="fs-chips">
            {NEED_OPTIONS.map((opt) => {
              const pressed = selectedNeeds.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className="fs-chip"
                  aria-pressed={pressed}
                  onClick={() => toggleNeed(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="fs-field">
          <span className="tiny-description">Preferred Date / Timeline (Click start &amp; end date)</span>
          <DateRangeCalendar value={preferredDate} onChange={setPreferredDate} />
        </div>

        <label className="fs-field">
          <span className="tiny-description">About the project</span>
          <textarea
            className="fs-textarea"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Goals, timeline, or anything helpful..."
          />
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5vw' }}>
          <PillButton
            label="Send Brief"
            onClick={() => {
              const form = document.querySelector('.fs-overlay-card') as HTMLFormElement | null;
              form?.requestSubmit();
            }}
          />
          <span className="tiny-description">
            Opens your email app addressed to vexerfxwork@gmail.com.
          </span>
        </div>
      </form>

      <button
        type="button"
        className="fs-overlay-close"
        aria-label="Close modal"
        onClick={onClose}
      >
        <X size={18} />
      </button>
    </div>
  );
}
