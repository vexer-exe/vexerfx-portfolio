import { neon } from '@neondatabase/serverless';

interface ApiReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
}

const DEFAULT_SETTINGS = {
  theme: {
    ink: '#0a1a3d',
    primary: '#3664ae',
    light: '#9bc1ff',
    background: '#ffffff',
  },
  videos: {},
  extraWorks: [],
  invoices: [],
  deliveries: [],
  upiId: 'vexerfx@upi',
  availableForWork: true,
  statusText: 'Currently High on Creativity',
};

export default async function handler(req: ApiReq, res: ApiRes) {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    if (req.method === 'GET') {
      return res.status(200).json(DEFAULT_SETTINGS);
    }
    return res.status(503).json({ error: 'DATABASE_URL not configured' });
  }

  const sql = neon(dbUrl);

  if (req.method === 'GET') {
    try {
      const rows = await sql`
        SELECT theme, videos, extra_works, invoices, deliveries, upi_id, available_for_work, status_text
        FROM site_settings
        WHERE id = 'default'
        LIMIT 1
      `;
      if (rows.length === 0) {
        return res.status(200).json(DEFAULT_SETTINGS);
      }
      const row = rows[0] as {
        theme: Record<string, string>;
        videos: Record<string, string>;
        extra_works: unknown[];
        invoices: unknown[];
        deliveries: unknown[];
        upi_id?: string;
        available_for_work: boolean;
        status_text: string;
      };
      return res.status(200).json({
        theme: row.theme,
        videos: row.videos,
        extraWorks: row.extra_works || [],
        invoices: row.invoices || [],
        deliveries: row.deliveries || [],
        upiId: row.upi_id || DEFAULT_SETTINGS.upiId,
        availableForWork: row.available_for_work,
        statusText: row.status_text,
      });
    } catch {
      return res.status(200).json(DEFAULT_SETTINGS);
    }
  }

  if (req.method === 'PUT') {
    const expected = process.env.ADMIN_PASSCODE || 'vexerfx@545482';
    const provided = req.headers['x-admin-passcode'];
    if (provided !== expected) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
      theme?: Record<string, string>;
      videos?: Record<string, string>;
      extraWorks?: unknown[];
      invoices?: unknown[];
      deliveries?: unknown[];
      upiId?: string;
      availableForWork?: boolean;
      statusText?: string;
    };

    await sql`
      INSERT INTO site_settings (id, theme, videos, extra_works, invoices, deliveries, upi_id, available_for_work, status_text, updated_at)
      VALUES (
        'default',
        ${JSON.stringify(body.theme || DEFAULT_SETTINGS.theme)}::jsonb,
        ${JSON.stringify(body.videos || {})}::jsonb,
        ${JSON.stringify(body.extraWorks || [])}::jsonb,
        ${JSON.stringify(body.invoices || [])}::jsonb,
        ${JSON.stringify(body.deliveries || [])}::jsonb,
        ${body.upiId ?? DEFAULT_SETTINGS.upiId},
        ${body.availableForWork ?? true},
        ${body.statusText || DEFAULT_SETTINGS.statusText},
        now()
      )
      ON CONFLICT (id) DO UPDATE SET
        theme = EXCLUDED.theme,
        videos = EXCLUDED.videos,
        extra_works = EXCLUDED.extra_works,
        invoices = EXCLUDED.invoices,
        deliveries = EXCLUDED.deliveries,
        upi_id = EXCLUDED.upi_id,
        available_for_work = EXCLUDED.available_for_work,
        status_text = EXCLUDED.status_text,
        updated_at = now()
    `;

    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
