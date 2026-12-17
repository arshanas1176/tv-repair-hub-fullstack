import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import {
  ComplaintStatus,
  UPLOAD_DIR,
  createBooking,
  createGalleryItem,
  createReview,
  deleteGalleryItem,
  deleteReview,
  findBookingById,
  getAdminAuth,
  getSettings,
  initDatabase,
  listBookings,
  listGallery,
  listReviews,
  saveAdminAuth,
  updateBookingStatus,
  updateSettings,
} from './server/db.ts';
import { buildProjectZipBuffer } from './server/zipExport.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const VALID_STATUSES: ComplaintStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
  'Cancelled',
];

const VALID_CATEGORIES = ['Panel', 'Backlight', 'Motherboard', 'Wall Mount'] as const;

const IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const GALLERY_MIME_TO_EXT: Record<string, string> = {
  ...IMAGE_MIME_TO_EXT,
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_MIME_TO_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images up to 3 MB are allowed.'));
    }
  },
});

const galleryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (GALLERY_MIME_TO_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP images or MP4, WebM, MOV videos up to 25 MB are allowed.'));
    }
  },
});

function sanitizeText(val: unknown, maxLen = 300): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, maxLen);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) return null;
    return decoded.sub;
  } catch {
    return null;
  }
}

async function saveUploadedMedia(
  file: Express.Multer.File
): Promise<{ url: string; mediaType: 'image' | 'video' }> {
  const ext = GALLERY_MIME_TO_EXT[file.mimetype];
  if (!ext) throw new Error('Unsupported media format');
  const mediaType: 'image' | 'video' = file.mimetype.startsWith('video/') ? 'video' : 'image';

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const { v2: cloudinary } = await import('cloudinary');
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    const uploaded = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'tvrepairhub', resource_type: mediaType },
        (err, result) => {
          if (err || !result) reject(err || new Error('Upload failed'));
          else resolve({ secure_url: result.secure_url });
        }
      );
      stream.end(file.buffer);
    });
    return { url: uploaded.secure_url, mediaType };
  }

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  const safeName = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, safeName);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    throw new Error('Invalid upload destination');
  }
  fs.writeFileSync(targetPath, file.buffer);
  return { url: `/uploads/${safeName}`, mediaType };
}

async function sendOptionalBookingEmail(booking: {
  id: string;
  customerName: string;
  phone: string;
  area: string;
  brand: string;
  serviceTitle: string;
  faultNote: string;
}): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return;

  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.default.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || user,
      to: process.env.NOTIFY_EMAIL || 'tvrepairhub7@gmail.com',
      subject: `New TV Repair Booking: ${booking.id} (${booking.brand} · ${booking.area})`,
      text: `Ticket: ${booking.id}\nCustomer: ${booking.customerName}\nPhone: ${booking.phone}\nArea: ${booking.area}\nBrand: ${booking.brand}\nService: ${booking.serviceTitle}\nIssue: ${booking.faultNote}`,
    });
  } catch {
    // Email alert failure never blocks customer booking
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = user;
  next();
}

async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  const publicWriteLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Safe local upload serving with path confinement
  app.get('/uploads/:filename', (req, res) => {
    const cleanName = path.basename(req.params.filename || '');
    if (!cleanName) {
      res.status(400).end();
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, cleanName);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'tv-repair-hub' });
  });

  app.get('/api/bootstrap', async (_req, res) => {
    const [settings, reviews, gallery] = await Promise.all([
      getSettings(),
      listReviews(),
      listGallery(),
    ]);
    res.json({ settings, reviews, gallery });
  });

  app.get('/api/bookings/:id', async (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const found = await findBookingById(id);
    if (!found) {
      res.status(404).json({ error: 'Complaint ticket not found.' });
      return;
    }
    res.json({
      id: found.id,
      customerName: found.customerName,
      area: found.area,
      brand: found.brand,
      serviceTitle: found.serviceTitle,
      faultNote: found.faultNote,
      status: found.status,
      technician: found.technician,
      createdAt: found.createdAt,
    });
  });

  app.post('/api/bookings', publicWriteLimiter, async (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 80);
    const phone = sanitizeText(req.body?.phone, 24);
    const area = sanitizeText(req.body?.area, 80);
    const brand = sanitizeText(req.body?.brand, 60);
    const serviceTitle = sanitizeText(req.body?.serviceTitle, 100);
    const faultNote = sanitizeText(req.body?.faultNote, 400);

    if (!customerName || !/^[0-9+\-\s]{10,18}$/.test(phone) || !area || !brand || !serviceTitle || !faultNote) {
      res.status(400).json({ error: 'Please complete all required booking fields.' });
      return;
    }

    const record = await createBooking({
      customerName,
      phone,
      area,
      brand,
      serviceTitle,
      faultNote,
    });

    sendOptionalBookingEmail(record);

    res.status(201).json({
      id: record.id,
      customerName: record.customerName,
      area: record.area,
      brand: record.brand,
      serviceTitle: record.serviceTitle,
      faultNote: record.faultNote,
      status: record.status,
      technician: record.technician,
      createdAt: record.createdAt,
    });
  });

  app.post('/api/reviews', publicWriteLimiter, upload.single('photo'), async (req, res) => {
    try {
      const customerName = sanitizeText(req.body?.customerName, 80);
      const locality = sanitizeText(req.body?.locality, 80);
      const brand = sanitizeText(req.body?.brand, 60);
      const title = sanitizeText(req.body?.title, 120);
      const comment = sanitizeText(req.body?.comment, 500);
      const ratingRaw = Number(req.body?.rating || 5);
      const rating = Math.min(5, Math.max(1, Math.round(ratingRaw)));

      if (!customerName || !locality || !brand || !title || !comment) {
        res.status(400).json({ error: 'Please fill in your name, locality, TV brand, headline, and review.' });
        return;
      }

      let photoUrl = '';
      if (req.file) {
        const saved = await saveUploadedMedia(req.file);
        photoUrl = saved.url;
      }

      const review = await createReview({
        customerName,
        locality,
        brand,
        rating,
        title,
        comment,
        photoUrl,
      });

      res.status(201).json(review);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to save review.' });
    }
  });

  app.get('/api/admin/auth-status', async (_req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const stored = await getAdminAuth();
    const requiresSetup = !envPass && !stored?.passwordHash;
    res.json({ requiresSetup, envConfigured: Boolean(envPass) });
  });

  app.post('/api/admin/setup', authLimiter, async (req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const stored = await getAdminAuth();
    if (envPass || stored?.passwordHash) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }

    const username = sanitizeText(req.body?.username || 'admin', 50) || 'admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Choose an admin password with at least 8 characters.' });
      return;
    }

    await saveAdminAuth(username, hashPassword(password));
    res.status(201).json({ token: signToken(username), username });
  });

  app.post('/api/admin/login', authLimiter, async (req, res) => {
    const username = sanitizeText(req.body?.username || 'admin', 50) || 'admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const envUser = process.env.ADMIN_USER?.trim() || 'admin';
    const envPass = process.env.ADMIN_PASSWORD?.trim();

    if (envPass) {
      const userMatches = username.toLowerCase() === envUser.toLowerCase();
      const passBuf = Buffer.from(password);
      const envBuf = Buffer.from(envPass);
      const passMatches = passBuf.length === envBuf.length && crypto.timingSafeEqual(passBuf, envBuf);
      if (!userMatches || !passMatches) {
        res.status(401).json({ error: 'Invalid admin credentials.' });
        return;
      }
      res.json({ token: signToken(envUser), username: envUser });
      return;
    }

    const stored = await getAdminAuth();
    if (!stored?.passwordHash) {
      res.status(400).json({ error: 'Admin account not set up yet.' });
      return;
    }

    const userMatches = username.toLowerCase() === (stored.username || 'admin').toLowerCase();
    const passMatches = verifyScryptHash(password, stored.passwordHash);
    if (!userMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    res.json({ token: signToken(stored.username), username: stored.username });
  });

  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    const [settings, bookings, reviews, gallery] = await Promise.all([
      getSettings(),
      listBookings(),
      listReviews(),
      listGallery(),
    ]);
    res.json({ settings, bookings, reviews, gallery });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const status = req.body?.status as ComplaintStatus | undefined;
    const technician = sanitizeText(req.body?.technician, 100);

    if (status && !VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }

    const updated = await updateBookingStatus(id, status, technician || undefined);
    if (!updated) {
      res.status(404).json({ error: 'Complaint not found.' });
      return;
    }
    res.json(updated);
  });

  app.post(
    '/api/admin/gallery',
    requireAdmin,
    galleryUpload.single('media'),
    async (req, res) => {
      try {
        const title = sanitizeText(req.body?.title, 120);
        const locality = sanitizeText(req.body?.locality, 80);
        const brand = sanitizeText(req.body?.brand, 60);
        const category = req.body?.category as (typeof VALID_CATEGORIES)[number];
        const caption = sanitizeText(req.body?.caption, 300);

        if (!req.file) {
          res.status(400).json({ error: 'Please select a photo or video file to upload.' });
          return;
        }
        if (!title || !locality || !brand || !VALID_CATEGORIES.includes(category)) {
          res.status(400).json({ error: 'Please complete title, locality, brand, and category.' });
          return;
        }

        const saved = await saveUploadedMedia(req.file);
        const item = await createGalleryItem({
          title,
          locality,
          brand,
          category,
          caption: caption || `${brand} repair completed in ${locality}, Lucknow.`,
          imageUrl: saved.url,
          mediaType: saved.mediaType,
        });
        res.status(201).json(item);
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to upload media.' });
      }
    }
  );

  app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
    await deleteGalleryItem(sanitizeText(req.params.id, 40));
    res.json({ ok: true });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, async (req, res) => {
    await deleteReview(sanitizeText(req.params.id, 40));
    res.json({ ok: true });
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const current = await getSettings();
    const visitCharge = Number(req.body?.visitCharge);
    const partServiceCharge = Number(req.body?.partServiceCharge);

    const updated = await updateSettings({
      yearsInLucknow: sanitizeText(req.body?.yearsInLucknow, 20) || current.yearsInLucknow,
      tvsRepaired: sanitizeText(req.body?.tvsRepaired, 20) || current.tvsRepaired,
      warrantyDays: sanitizeText(req.body?.warrantyDays, 20) || current.warrantyDays,
      responseTime: sanitizeText(req.body?.responseTime, 30) || current.responseTime,
      visitCharge: Number.isFinite(visitCharge) && visitCharge > 0 ? Math.round(visitCharge) : current.visitCharge,
      partServiceCharge:
        Number.isFinite(partServiceCharge) && partServiceCharge > 0
          ? Math.round(partServiceCharge)
          : current.partServiceCharge,
      timings: sanitizeText(req.body?.timings, 80) || current.timings,
    });

    res.json(updated);
  });

  app.get('/api/admin/export-zip', requireAdmin, (_req, res) => {
    try {
      const { buffer } = buildProjectZipBuffer(process.cwd());
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="tv-repair-hub-fullstack.zip"');
      res.setHeader('Cache-Control', 'no-store');
      res.send(buffer);
    } catch {
      res.status(500).json({ error: 'Unable to package project archive.' });
    }
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: err.message || 'Bad request' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TV Repair Hub full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
