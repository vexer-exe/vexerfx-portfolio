import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_THEME, applyThemeState, type ThemeState } from '../config/theme';
import { VIDEO_SOURCES } from '../config/videos';

export type VideoSlotKey = keyof typeof VIDEO_SOURCES;

export interface AppointmentItem {
  id: number;
  name: string;
  company: string;
  services: string[];
  preferredDate?: string;
  about: string;
  status: 'new' | 'reviewed' | 'booked';
  created_at: string;
}

export type DeliveryCurrency = 'USD' | 'INR' | 'EUR';

export function formatDeliveryPrice(price: string, currency: DeliveryCurrency = 'USD'): string {
  const clean = (price || '0').replace(/^[$₹€]\s*/, '').trim() || '0';
  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';
  return `${symbol}${clean}`;
}

export interface ClientDeliveryItem {
  id: string;
  token: string;
  clientName: string;
  title: string;
  videoSrc: string;
  price: string;
  currency?: DeliveryCurrency;
  approvedToDownload: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface ExtraWorkItem {
  id: string;
  title: string;
  service: string;
  mediaType: 'video' | 'image';
  /** Direct URL or `idb://<id>` for locally uploaded files */
  src: string;
  /** Exact uploaded ratio e.g. "1080 / 1920" or "16 / 9" */
  aspectRatio: string;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export interface InvoiceRecord {
  id: string;
  number: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  issueDate: string;
  dueDate: string;
  currency: '$' | '₹' | '€';
  taxPercent: number;
  advanceReceived: number;
  paymentMethod?: string;
  status: 'draft' | 'unpaid' | 'paid';
  notes: string;
  items: InvoiceLineItem[];
}

export interface SiteSettingsState {
  theme: ThemeState;
  videos: Partial<Record<VideoSlotKey, string>>;
  extraWorks: ExtraWorkItem[];
  invoices: InvoiceRecord[];
  deliveries: ClientDeliveryItem[];
  upiId: string;
  availableForWork: boolean;
  statusText: string;
}

const STORAGE_SETTINGS_KEY = 'vexerfx_site_settings_v1';
const STORAGE_APPOINTMENTS_KEY = 'vexerfx_appointments_v1';

const DEFAULT_SETTINGS: SiteSettingsState = {
  theme: DEFAULT_THEME,
  videos: {},
  extraWorks: [],
  invoices: [],
  deliveries: [],
  upiId: 'vexerfx@upi',
  availableForWork: true,
  statusText: 'Currently High on Creativity',
};

interface SiteSettingsContextValue {
  settings: SiteSettingsState;
  loading: boolean;
  updateSettings: (next: Partial<SiteSettingsState>, passcode?: string) => Promise<boolean>;
  submitAppointment: (payload: {
    name: string;
    company: string;
    services: string[];
    preferredDate?: string;
    about: string;
  }) => Promise<void>;
  fetchAppointments: (passcode: string) => Promise<AppointmentItem[]>;
  updateAppointmentStatus: (
    id: number,
    status: AppointmentItem['status'],
    passcode: string
  ) => Promise<void>;
  deleteAppointment: (id: number, passcode: string) => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

function readLocalSettings(): SiteSettingsState {
  try {
    const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SiteSettingsState>;
    return {
      theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) },
      videos: parsed.videos || {},
      extraWorks: Array.isArray(parsed.extraWorks) ? parsed.extraWorks : [],
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
      deliveries: Array.isArray(parsed.deliveries) ? parsed.deliveries : [],
      upiId: parsed.upiId || DEFAULT_SETTINGS.upiId,
      availableForWork:
        typeof parsed.availableForWork === 'boolean' ? parsed.availableForWork : true,
      statusText: parsed.statusText || DEFAULT_SETTINGS.statusText,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function readLocalAppointments(): AppointmentItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_APPOINTMENTS_KEY);
    return raw ? (JSON.parse(raw) as AppointmentItem[]) : [];
  } catch {
    return [];
  }
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettingsState>(() => readLocalSettings());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applyThemeState(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    let active = true;
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<SiteSettingsState> | null) => {
        if (!active || !data) return;
        const merged: SiteSettingsState = {
          theme: { ...DEFAULT_THEME, ...(data.theme || {}) },
          videos: data.videos || {},
          extraWorks: Array.isArray(data.extraWorks) ? data.extraWorks : [],
          invoices: Array.isArray(data.invoices) ? data.invoices : [],
          deliveries: Array.isArray(data.deliveries) ? data.deliveries : [],
          upiId: data.upiId || DEFAULT_SETTINGS.upiId,
          availableForWork:
            typeof data.availableForWork === 'boolean' ? data.availableForWork : true,
          statusText: data.statusText || DEFAULT_SETTINGS.statusText,
        };
        setSettings(merged);
        window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(merged));
      })
      .catch(() => {
        // Local fallback when running without serverless API
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateSettings = useCallback(
    async (next: Partial<SiteSettingsState>, passcode?: string) => {
      const merged: SiteSettingsState = {
        ...settings,
        ...next,
        theme: next.theme ? { ...settings.theme, ...next.theme } : settings.theme,
        videos: next.videos ? { ...settings.videos, ...next.videos } : settings.videos,
        extraWorks: next.extraWorks ?? settings.extraWorks,
        invoices: next.invoices ?? settings.invoices,
        deliveries: next.deliveries ?? settings.deliveries,
      };
      setSettings(merged);
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(merged));

      try {
        const res = await fetch('/api/settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(passcode ? { 'x-admin-passcode': passcode } : {}),
          },
          body: JSON.stringify(merged),
        });
        if (res.status === 401) return false;
        return true;
      } catch {
        return true;
      }
    },
    [settings]
  );

  const submitAppointment = useCallback(
    async (payload: {
      name: string;
      company: string;
      services: string[];
      preferredDate?: string;
      about: string;
    }) => {
      const localItem: AppointmentItem = {
        id: Date.now(),
        ...payload,
        status: 'new',
        created_at: new Date().toISOString(),
      };
      const existing = readLocalAppointments();
      window.localStorage.setItem(
        STORAGE_APPOINTMENTS_KEY,
        JSON.stringify([localItem, ...existing])
      );

      try {
        await fetch('/api/appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // Fallback already saved in localStorage
      }
    },
    []
  );

  const fetchAppointments = useCallback(async (passcode: string) => {
    try {
      const res = await fetch('/api/appointments', {
        headers: { 'x-admin-passcode': passcode },
      });
      if (res.ok) {
        const data = (await res.json()) as { items?: AppointmentItem[] };
        if (Array.isArray(data.items)) {
          window.localStorage.setItem(STORAGE_APPOINTMENTS_KEY, JSON.stringify(data.items));
          return data.items;
        }
      }
    } catch {
      // fallback to localStorage
    }
    return readLocalAppointments();
  }, []);

  const updateAppointmentStatus = useCallback(
    async (id: number, status: AppointmentItem['status'], passcode: string) => {
      const existing = readLocalAppointments().map((item) =>
        item.id === id ? { ...item, status } : item
      );
      window.localStorage.setItem(STORAGE_APPOINTMENTS_KEY, JSON.stringify(existing));

      try {
        await fetch('/api/appointments', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-passcode': passcode,
          },
          body: JSON.stringify({ id, status }),
        });
      } catch {
        // local state already updated
      }
    },
    []
  );

  const deleteAppointment = useCallback(async (id: number, passcode: string) => {
    const existing = readLocalAppointments().filter((item) => item.id !== id);
    window.localStorage.setItem(STORAGE_APPOINTMENTS_KEY, JSON.stringify(existing));

    try {
      await fetch('/api/appointments', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode,
        },
        body: JSON.stringify({ id }),
      });
    } catch {
      // local state already updated
    }
  }, []);

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        submitAppointment,
        fetchAppointments,
        updateAppointmentStatus,
        deleteAppointment,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  }
  return ctx;
}
