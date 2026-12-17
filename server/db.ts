import { DatabaseSync } from 'node:sqlite';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

export type ComplaintStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed' | 'Cancelled';

export interface BookingRecord {
  id: string;
  customerName: string;
  phone: string;
  area: string;
  brand: string;
  serviceTitle: string;
  faultNote: string;
  status: ComplaintStatus;
  technician: string;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  customerName: string;
  locality: string;
  brand: string;
  rating: number;
  title: string;
  comment: string;
  photoUrl: string;
  createdAt: string;
}

export interface GalleryItemRecord {
  id: string;
  title: string;
  locality: string;
  brand: string;
  category: 'Panel' | 'Backlight' | 'Motherboard' | 'Wall Mount';
  caption: string;
  imageUrl: string;
  mediaType?: 'image' | 'video';
  createdAt: string;
}

export interface BusinessSettings {
  yearsInLucknow: string;
  tvsRepaired: string;
  warrantyDays: string;
  responseTime: string;
  visitCharge: number;
  partServiceCharge: number;
  timings: string;
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const SQLITE_PATH = path.resolve(DATA_DIR, 'tvrepairhub.db');

const DEFAULT_SETTINGS: BusinessSettings = {
  yearsInLucknow: '8+',
  tvsRepaired: '7,500+',
  warrantyDays: '90-Day',
  responseTime: '30–50 min',
  visitCharge: 249,
  partServiceCharge: 649,
  timings: 'Mon–Sun · 9:00 AM – 8:30 PM',
};

const SEED_BOOKINGS: BookingRecord[] = [
  {
    id: 'TVR-7821',
    customerName: 'Anurag Verma',
    phone: '+91 98390 11223',
    area: 'Gomti Nagar',
    brand: 'LG',
    serviceTitle: 'OLED & Plasma TV Repair',
    faultNote: 'Clicking standby relay, display does not power on.',
    status: 'Completed',
    technician: 'Imran Khan (Senior Display Specialist)',
    createdAt: '2026-12-15T04:45:00.000Z',
  },
  {
    id: 'TVR-7814',
    customerName: 'Neha Shukla',
    phone: '+91 94150 44556',
    area: 'Aliganj',
    brand: 'Samsung',
    serviceTitle: 'Backlight Repair',
    faultNote: 'Sound plays clearly but screen remains dark.',
    status: 'In Progress',
    technician: 'Sandeep Maurya (Field Engineer)',
    createdAt: '2026-12-15T06:10:00.000Z',
  },
  {
    id: 'TVR-7809',
    customerName: 'Rohit Saxena',
    phone: '+91 80041 77889',
    area: 'Balaganj',
    brand: 'Sony',
    serviceTitle: 'Power & Dead TV Repair',
    faultNote: 'Red standby indicator blinks 6 times after voltage surge.',
    status: 'Contacted',
    technician: 'Dispatch Confirmed · Balaganj Hub',
    createdAt: '2026-12-15T06:35:00.000Z',
  },
];

const SEED_REVIEWS: ReviewRecord[] = [
  {
    id: 'rev-1',
    customerName: 'Anurag Verma',
    locality: 'Gomti Nagar',
    brand: 'LG 55" OLED',
    rating: 5,
    title: 'Fast OLED power rail recovery right at home',
    comment:
      'Technician arrived in 35 minutes, diagnosed the power board on site, and shared exact pricing before touching a screw. Saved us from hauling a 55-inch panel.',
    photoUrl: '/images/technician-home.jpg',
    createdAt: '2026-12-10T11:30:00.000Z',
  },
  {
    id: 'rev-2',
    customerName: 'Priya Srivastava',
    locality: 'Aliganj',
    brand: 'Samsung 43" 4K UHD',
    rating: 5,
    title: 'Uniform backlight replacement with clear Rs 249 + Rs 649 billing',
    comment:
      'Our Samsung LED had sound with a black screen. They replaced the complete LED strip kit in one visit with a written 90-day warranty.',
    photoUrl: '/images/workshop-hero.jpg',
    createdAt: '2026-12-08T15:15:00.000Z',
  },
  {
    id: 'rev-3',
    customerName: 'Rakesh Tiwari',
    locality: 'Balaganj',
    brand: 'Sony Bravia 50"',
    rating: 5,
    title: 'Chip-level motherboard repair saved half the replacement cost',
    comment:
      'Another shop told us to discard the TV. TV Repair Hub isolated the shorted regulator IC cleanly and restored full HDMI and Wi-Fi stability.',
    photoUrl: '/images/board-precision.jpg',
    createdAt: '2026-12-03T09:20:00.000Z',
  },
];

const SEED_GALLERY: GalleryItemRecord[] = [
  {
    id: 'gal-1',
    title: 'LG 55" OLED Calibration & Power Stage Restore',
    locality: 'Gomti Nagar',
    brand: 'LG',
    category: 'Panel',
    caption: 'On-site voltage stabilization and color uniformity test after component-level repair.',
    imageUrl: '/images/technician-home.jpg',
    createdAt: '2026-12-12T10:00:00.000Z',
  },
  {
    id: 'gal-2',
    title: 'Samsung 43" 4K Optical Test Bench Diagnostics',
    locality: 'Aliganj',
    brand: 'Samsung',
    category: 'Backlight',
    caption: 'Full matched LED backlight array swap verified against grid linearity test patterns.',
    imageUrl: '/images/workshop-hero.jpg',
    createdAt: '2026-12-09T14:20:00.000Z',
  },
  {
    id: 'gal-3',
    title: 'Sony Bravia Mainboard & HDMI Micro-Soldering',
    locality: 'Balaganj',
    brand: 'Sony',
    category: 'Motherboard',
    caption: 'Precision regulator probe testing and reinforced HDMI port soldering in Balaganj lab.',
    imageUrl: '/images/board-precision.jpg',
    createdAt: '2026-12-06T16:40:00.000Z',
  },
  {
    id: 'gal-4',
    title: 'Mi QLED 55" Smart TV Boot-Loop eMMC Recovery',
    locality: 'Indira Nagar',
    brand: 'Mi',
    category: 'Motherboard',
    caption: 'Restored official Android TV firmware and verified dual-band Wi-Fi throughput.',
    imageUrl: '/images/board-precision.jpg',
    createdAt: '2026-12-04T12:10:00.000Z',
  },
  {
    id: 'gal-5',
    title: 'TCL 65" 4K Laser-Leveled Wall Mount Installation',
    locality: 'Mahanagar',
    brand: 'TCL',
    category: 'Wall Mount',
    caption: 'Heavy-duty concrete anchor swivel installation with neat cable routing.',
    imageUrl: '/images/technician-home.jpg',
    createdAt: '2026-12-01T17:00:00.000Z',
  },
  {
    id: 'gal-6',
    title: 'OnePlus 43" Panel T-Con Timing Calibration',
    locality: 'Hazratganj',
    brand: 'OnePlus',
    category: 'Panel',
    caption: 'Eliminated vertical flicker bars via precision LVDS and T-Con rail repair.',
    imageUrl: '/images/workshop-hero.jpg',
    createdAt: '2026-11-28T13:30:00.000Z',
  },
];

let pgPool: Pool | null = null;
let sqliteDb: DatabaseSync | null = null;

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export async function initDatabase(): Promise<void> {
  ensureDirs();
  const dbUrl = process.env.DATABASE_URL?.trim();

  if (dbUrl) {
    pgPool = new Pool({
      connectionString: dbUrl,
      ssl: dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
    });

    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY,
        years_in_lucknow TEXT NOT NULL,
        tvs_repaired TEXT NOT NULL,
        warranty_days TEXT NOT NULL,
        response_time TEXT NOT NULL,
        visit_charge INTEGER NOT NULL,
        part_service_charge INTEGER NOT NULL,
        timings TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_auth (
        id INTEGER PRIMARY KEY,
        username TEXT NOT NULL,
        password_hash TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        area TEXT NOT NULL,
        brand TEXT NOT NULL,
        service_title TEXT NOT NULL,
        fault_note TEXT NOT NULL,
        status TEXT NOT NULL,
        technician TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        locality TEXT NOT NULL,
        brand TEXT NOT NULL,
        rating INTEGER NOT NULL,
        title TEXT NOT NULL,
        comment TEXT NOT NULL,
        photo_url TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS gallery (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        locality TEXT NOT NULL,
        brand TEXT NOT NULL,
        category TEXT NOT NULL,
        caption TEXT NOT NULL,
        image_url TEXT NOT NULL,
        media_type TEXT NOT NULL DEFAULT 'image',
        created_at TEXT NOT NULL
      );
      ALTER TABLE gallery ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image';
    `);

    const sCount = await pgPool.query('SELECT COUNT(*)::int AS cnt FROM settings');
    if (sCount.rows[0].cnt === 0) {
      await pgPool.query(
        `INSERT INTO settings (id, years_in_lucknow, tvs_repaired, warranty_days, response_time, visit_charge, part_service_charge, timings)
         VALUES (1, $1, $2, $3, $4, $5, $6, $7)`,
        [
          DEFAULT_SETTINGS.yearsInLucknow,
          DEFAULT_SETTINGS.tvsRepaired,
          DEFAULT_SETTINGS.warrantyDays,
          DEFAULT_SETTINGS.responseTime,
          DEFAULT_SETTINGS.visitCharge,
          DEFAULT_SETTINGS.partServiceCharge,
          DEFAULT_SETTINGS.timings,
        ]
      );
    }

    const bCount = await pgPool.query('SELECT COUNT(*)::int AS cnt FROM bookings');
    if (bCount.rows[0].cnt === 0) {
      for (const b of SEED_BOOKINGS) {
        await pgPool.query(
          `INSERT INTO bookings (id, customer_name, phone, area, brand, service_title, fault_note, status, technician, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [b.id, b.customerName, b.phone, b.area, b.brand, b.serviceTitle, b.faultNote, b.status, b.technician, b.createdAt]
        );
      }
    }

    const rCount = await pgPool.query('SELECT COUNT(*)::int AS cnt FROM reviews');
    if (rCount.rows[0].cnt === 0) {
      for (const r of SEED_REVIEWS) {
        await pgPool.query(
          `INSERT INTO reviews (id, customer_name, locality, brand, rating, title, comment, photo_url, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [r.id, r.customerName, r.locality, r.brand, r.rating, r.title, r.comment, r.photoUrl, r.createdAt]
        );
      }
    }

    const gCount = await pgPool.query('SELECT COUNT(*)::int AS cnt FROM gallery');
    if (gCount.rows[0].cnt === 0) {
      for (const g of SEED_GALLERY) {
        await pgPool.query(
          `INSERT INTO gallery (id, title, locality, brand, category, caption, image_url, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [g.id, g.title, g.locality, g.brand, g.category, g.caption, g.imageUrl, g.createdAt]
        );
      }
    }
    return;
  }

  // Built-in relational SQLite database (zero external setup required)
  sqliteDb = new DatabaseSync(SQLITE_PATH);
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY,
      years_in_lucknow TEXT NOT NULL,
      tvs_repaired TEXT NOT NULL,
      warranty_days TEXT NOT NULL,
      response_time TEXT NOT NULL,
      visit_charge INTEGER NOT NULL,
      part_service_charge INTEGER NOT NULL,
      timings TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      area TEXT NOT NULL,
      brand TEXT NOT NULL,
      service_title TEXT NOT NULL,
      fault_note TEXT NOT NULL,
      status TEXT NOT NULL,
      technician TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      locality TEXT NOT NULL,
      brand TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      locality TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      caption TEXT NOT NULL,
      image_url TEXT NOT NULL,
      media_type TEXT NOT NULL DEFAULT 'image',
      created_at TEXT NOT NULL
    );
  `);

  const galCols = sqliteDb.prepare('PRAGMA table_info(gallery)').all() as { name: string }[];
  if (!galCols.some((c) => c.name === 'media_type')) {
    sqliteDb.exec(`ALTER TABLE gallery ADD COLUMN media_type TEXT NOT NULL DEFAULT 'image'`);
  }

  const sRow = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM settings').get() as { cnt: number };
  if (sRow.cnt === 0) {
    sqliteDb
      .prepare(
        `INSERT INTO settings (id, years_in_lucknow, tvs_repaired, warranty_days, response_time, visit_charge, part_service_charge, timings)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        DEFAULT_SETTINGS.yearsInLucknow,
        DEFAULT_SETTINGS.tvsRepaired,
        DEFAULT_SETTINGS.warrantyDays,
        DEFAULT_SETTINGS.responseTime,
        DEFAULT_SETTINGS.visitCharge,
        DEFAULT_SETTINGS.partServiceCharge,
        DEFAULT_SETTINGS.timings
      );
  }

  const bRow = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM bookings').get() as { cnt: number };
  if (bRow.cnt === 0) {
    const stmt = sqliteDb.prepare(
      `INSERT INTO bookings (id, customer_name, phone, area, brand, service_title, fault_note, status, technician, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const b of SEED_BOOKINGS) {
      stmt.run(b.id, b.customerName, b.phone, b.area, b.brand, b.serviceTitle, b.faultNote, b.status, b.technician, b.createdAt);
    }
  }

  const rRow = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM reviews').get() as { cnt: number };
  if (rRow.cnt === 0) {
    const stmt = sqliteDb.prepare(
      `INSERT INTO reviews (id, customer_name, locality, brand, rating, title, comment, photo_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const r of SEED_REVIEWS) {
      stmt.run(r.id, r.customerName, r.locality, r.brand, r.rating, r.title, r.comment, r.photoUrl, r.createdAt);
    }
  }

  const gRow = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM gallery').get() as { cnt: number };
  if (gRow.cnt === 0) {
    const stmt = sqliteDb.prepare(
      `INSERT INTO gallery (id, title, locality, brand, category, caption, image_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const g of SEED_GALLERY) {
      stmt.run(g.id, g.title, g.locality, g.brand, g.category, g.caption, g.imageUrl, g.createdAt);
    }
  }

  sqliteDb.exec(`
    UPDATE reviews SET photo_url = '/images/technician-home.jpg' WHERE photo_url LIKE '%tv_repair_technician_home%';
    UPDATE reviews SET photo_url = '/images/workshop-hero.jpg' WHERE photo_url LIKE '%tv_repair_workshop_hero%';
    UPDATE reviews SET photo_url = '/images/board-precision.jpg' WHERE photo_url LIKE '%tv_repair_board_precision%';
    UPDATE gallery SET image_url = '/images/technician-home.jpg' WHERE image_url LIKE '%tv_repair_technician_home%';
    UPDATE gallery SET image_url = '/images/workshop-hero.jpg' WHERE image_url LIKE '%tv_repair_workshop_hero%';
    UPDATE gallery SET image_url = '/images/board-precision.jpg' WHERE image_url LIKE '%tv_repair_board_precision%';
  `);
}

export async function getSettings(): Promise<BusinessSettings> {
  if (pgPool) {
    const { rows } = await pgPool.query('SELECT * FROM settings WHERE id = 1');
    const row = rows[0];
    if (!row) return DEFAULT_SETTINGS;
    return {
      yearsInLucknow: row.years_in_lucknow,
      tvsRepaired: row.tvs_repaired,
      warrantyDays: row.warranty_days,
      responseTime: row.response_time,
      visitCharge: Number(row.visit_charge),
      partServiceCharge: Number(row.part_service_charge),
      timings: row.timings,
    };
  }
  const row = sqliteDb!.prepare('SELECT * FROM settings WHERE id = 1').get() as Record<string, any> | undefined;
  if (!row) return DEFAULT_SETTINGS;
  return {
    yearsInLucknow: row.years_in_lucknow,
    tvsRepaired: row.tvs_repaired,
    warrantyDays: row.warranty_days,
    responseTime: row.response_time,
    visitCharge: Number(row.visit_charge),
    partServiceCharge: Number(row.part_service_charge),
    timings: row.timings,
  };
}

export async function updateSettings(next: BusinessSettings): Promise<BusinessSettings> {
  if (pgPool) {
    await pgPool.query(
      `UPDATE settings SET years_in_lucknow=$1, tvs_repaired=$2, warranty_days=$3, response_time=$4, visit_charge=$5, part_service_charge=$6, timings=$7 WHERE id=1`,
      [
        next.yearsInLucknow,
        next.tvsRepaired,
        next.warrantyDays,
        next.responseTime,
        next.visitCharge,
        next.partServiceCharge,
        next.timings,
      ]
    );
    return next;
  }
  sqliteDb!
    .prepare(
      `UPDATE settings SET years_in_lucknow=?, tvs_repaired=?, warranty_days=?, response_time=?, visit_charge=?, part_service_charge=?, timings=? WHERE id=1`
    )
    .run(
      next.yearsInLucknow,
      next.tvsRepaired,
      next.warrantyDays,
      next.responseTime,
      next.visitCharge,
      next.partServiceCharge,
      next.timings
    );
  return next;
}

export async function getAdminAuth(): Promise<{ username: string; passwordHash: string } | null> {
  if (pgPool) {
    const { rows } = await pgPool.query('SELECT username, password_hash FROM admin_auth WHERE id = 1');
    return rows[0] ? { username: rows[0].username, passwordHash: rows[0].password_hash } : null;
  }
  const row = sqliteDb!.prepare('SELECT username, password_hash FROM admin_auth WHERE id = 1').get() as
    | { username: string; password_hash: string }
    | undefined;
  return row ? { username: row.username, passwordHash: row.password_hash } : null;
}

export async function saveAdminAuth(username: string, passwordHash: string): Promise<void> {
  if (pgPool) {
    await pgPool.query(
      `INSERT INTO admin_auth (id, username, password_hash) VALUES (1, $1, $2)
       ON CONFLICT (id) DO UPDATE SET username = EXCLUDED.username, password_hash = EXCLUDED.password_hash`,
      [username, passwordHash]
    );
    return;
  }
  sqliteDb!
    .prepare(
      `INSERT INTO admin_auth (id, username, password_hash) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET username = excluded.username, password_hash = excluded.password_hash`
    )
    .run(username, passwordHash);
}

function mapBooking(row: Record<string, any>): BookingRecord {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    area: row.area,
    brand: row.brand,
    serviceTitle: row.service_title,
    faultNote: row.fault_note,
    status: row.status as ComplaintStatus,
    technician: row.technician,
    createdAt: row.created_at,
  };
}

export async function listBookings(): Promise<BookingRecord[]> {
  if (pgPool) {
    const { rows } = await pgPool.query('SELECT * FROM bookings ORDER BY created_at DESC');
    return rows.map(mapBooking);
  }
  const rows = sqliteDb!.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all() as Record<string, any>[];
  return rows.map(mapBooking);
}

export async function findBookingById(id: string): Promise<BookingRecord | null> {
  if (pgPool) {
    const { rows } = await pgPool.query('SELECT * FROM bookings WHERE UPPER(id) = UPPER($1) LIMIT 1', [id]);
    return rows[0] ? mapBooking(rows[0]) : null;
  }
  const row = sqliteDb!.prepare('SELECT * FROM bookings WHERE UPPER(id) = UPPER(?) LIMIT 1').get(id) as
    | Record<string, any>
    | undefined;
  return row ? mapBooking(row) : null;
}

export async function createBooking(input: Omit<BookingRecord, 'id' | 'status' | 'technician' | 'createdAt'>): Promise<BookingRecord> {
  let newId = `TVR-${Math.floor(1000 + Math.random() * 8999)}`;
  while (await findBookingById(newId)) {
    newId = `TVR-${Math.floor(1000 + Math.random() * 8999)}`;
  }

  const record: BookingRecord = {
    id: newId,
    customerName: input.customerName,
    phone: input.phone,
    area: input.area,
    brand: input.brand,
    serviceTitle: input.serviceTitle,
    faultNote: input.faultNote,
    status: 'New',
    technician: 'Balaganj Dispatch Desk (Assigning Tech)',
    createdAt: new Date().toISOString(),
  };

  if (pgPool) {
    await pgPool.query(
      `INSERT INTO bookings (id, customer_name, phone, area, brand, service_title, fault_note, status, technician, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        record.id,
        record.customerName,
        record.phone,
        record.area,
        record.brand,
        record.serviceTitle,
        record.faultNote,
        record.status,
        record.technician,
        record.createdAt,
      ]
    );
    return record;
  }

  sqliteDb!
    .prepare(
      `INSERT INTO bookings (id, customer_name, phone, area, brand, service_title, fault_note, status, technician, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      record.id,
      record.customerName,
      record.phone,
      record.area,
      record.brand,
      record.serviceTitle,
      record.faultNote,
      record.status,
      record.technician,
      record.createdAt
    );
  return record;
}

export async function updateBookingStatus(
  id: string,
  status?: ComplaintStatus,
  technician?: string
): Promise<BookingRecord | null> {
  const existing = await findBookingById(id);
  if (!existing) return null;

  const nextStatus = status || existing.status;
  const nextTech = technician || existing.technician;

  if (pgPool) {
    await pgPool.query('UPDATE bookings SET status = $1, technician = $2 WHERE id = $3', [
      nextStatus,
      nextTech,
      existing.id,
    ]);
  } else {
    sqliteDb!
      .prepare('UPDATE bookings SET status = ?, technician = ? WHERE id = ?')
      .run(nextStatus, nextTech, existing.id);
  }

  return { ...existing, status: nextStatus, technician: nextTech };
}

function mapReview(row: Record<string, any>): ReviewRecord {
  return {
    id: row.id,
    customerName: row.customer_name,
    locality: row.locality,
    brand: row.brand,
    rating: Number(row.rating),
    title: row.title,
    comment: row.comment,
    photoUrl: row.photo_url,
    createdAt: row.created_at,
  };
}

export async function listReviews(): Promise<ReviewRecord[]> {
  if (pgPool) {
    const { rows } = await pgPool.query('SELECT * FROM reviews ORDER BY created_at DESC');
    return rows.map(mapReview);
  }
  const rows = sqliteDb!.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all() as Record<string, any>[];
  return rows.map(mapReview);
}

export async function createReview(input: Omit<ReviewRecord, 'id' | 'createdAt'>): Promise<ReviewRecord> {
  const rec: ReviewRecord = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    ...input,
    createdAt: new Date().toISOString(),
  };

  if (pgPool) {
    await pgPool.query(
      `INSERT INTO reviews (id, customer_name, locality, brand, rating, title, comment, photo_url, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [rec.id, rec.customerName, rec.locality, rec.brand, rec.rating, rec.title, rec.comment, rec.photoUrl, rec.createdAt]
    );
    return rec;
  }

  sqliteDb!
    .prepare(
      `INSERT INTO reviews (id, customer_name, locality, brand, rating, title, comment, photo_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(rec.id, rec.customerName, rec.locality, rec.brand, rec.rating, rec.title, rec.comment, rec.photoUrl, rec.createdAt);
  return rec;
}

export async function deleteReview(id: string): Promise<void> {
  if (pgPool) {
    await pgPool.query('DELETE FROM reviews WHERE id = $1', [id]);
    return;
  }
  sqliteDb!.prepare('DELETE FROM reviews WHERE id = ?').run(id);
}

function mapGallery(row: Record<string, any>): GalleryItemRecord {
  const inferredVideo =
    row.media_type === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(String(row.image_url || ''));
  return {
    id: row.id,
    title: row.title,
    locality: row.locality,
    brand: row.brand,
    category: row.category as GalleryItemRecord['category'],
    caption: row.caption,
    imageUrl: row.image_url,
    mediaType: inferredVideo ? 'video' : 'image',
    createdAt: row.created_at,
  };
}

export async function listGallery(): Promise<GalleryItemRecord[]> {
  if (pgPool) {
    const { rows } = await pgPool.query('SELECT * FROM gallery ORDER BY created_at DESC');
    return rows.map(mapGallery);
  }
  const rows = sqliteDb!.prepare('SELECT * FROM gallery ORDER BY created_at DESC').all() as Record<string, any>[];
  return rows.map(mapGallery);
}

export async function createGalleryItem(input: Omit<GalleryItemRecord, 'id' | 'createdAt'>): Promise<GalleryItemRecord> {
  const mediaType: 'image' | 'video' = input.mediaType === 'video' ? 'video' : 'image';
  const rec: GalleryItemRecord = {
    id: `gal-${crypto.randomUUID().slice(0, 8)}`,
    ...input,
    mediaType,
    createdAt: new Date().toISOString(),
  };

  if (pgPool) {
    await pgPool.query(
      `INSERT INTO gallery (id, title, locality, brand, category, caption, image_url, media_type, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [rec.id, rec.title, rec.locality, rec.brand, rec.category, rec.caption, rec.imageUrl, mediaType, rec.createdAt]
    );
    return rec;
  }

  sqliteDb!
    .prepare(
      `INSERT INTO gallery (id, title, locality, brand, category, caption, image_url, media_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(rec.id, rec.title, rec.locality, rec.brand, rec.category, rec.caption, rec.imageUrl, mediaType, rec.createdAt);
  return rec;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  if (pgPool) {
    await pgPool.query('DELETE FROM gallery WHERE id = $1', [id]);
    return;
  }
  sqliteDb!.prepare('DELETE FROM gallery WHERE id = ?').run(id);
}
