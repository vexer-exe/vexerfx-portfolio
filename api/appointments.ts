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

export default async function handler(req: ApiReq, res: ApiRes) {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return res.status(200).json({ items: [] });
  }

  const sql = neon(dbUrl);
  const expected = process.env.ADMIN_PASSCODE || 'vexerfx@545482';

  if (req.method === 'POST') {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
      name?: string;
      company?: string;
      services?: string[];
      preferredDate?: string;
      about?: string;
    };
    const rows = await sql`
      INSERT INTO appointments (name, company, services, preferred_date, about)
      VALUES (
        ${body.name || 'New Client'},
        ${body.company || ''},
        ${body.services || []},
        ${body.preferredDate || ''},
        ${body.about || ''}
      )
      RETURNING id, name, company, services, preferred_date AS "preferredDate", about, status, created_at
    `;
    return res.status(201).json({ item: rows[0] });
  }

  if (req.headers['x-admin-passcode'] !== expected) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    const items = await sql`
      SELECT id, name, company, services, preferred_date AS "preferredDate", about, status, created_at
      FROM appointments
      ORDER BY created_at DESC
      LIMIT 100
    `;
    return res.status(200).json({ items });
  }

  if (req.method === 'PATCH') {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
      id: number;
      status: string;
    };
    await sql`
      UPDATE appointments
      SET status = ${body.status}
      WHERE id = ${body.id}
    `;
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
      id: number;
    };
    await sql`
      DELETE FROM appointments
      WHERE id = ${body.id}
    `;
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
