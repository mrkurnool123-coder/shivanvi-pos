import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createEmployeePortalRouter } from './server/employeePortal.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type BillingCycle = 'monthly' | 'annual';
type CurrencyCode = 'INR' | 'USD';

interface PlanCatalogItem {
  id: string;
  name: string;
  inrMonthly: number;
  usdMonthly: number;
  annualDiscountRate: number;
  gstRate: number;
}

const PLAN_CATALOG: Record<string, PlanCatalogItem> = {
  core: {
    id: 'core',
    name: 'Core Outlet',
    inrMonthly: 1499,
    usdMonthly: 29,
    annualDiscountRate: 0.2,
    gstRate: 0.18,
  },
  growth: {
    id: 'growth',
    name: 'Growth Chain',
    inrMonthly: 3999,
    usdMonthly: 69,
    annualDiscountRate: 0.2,
    gstRate: 0.18,
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise Global',
    inrMonthly: 9499,
    usdMonthly: 149,
    annualDiscountRate: 0.2,
    gstRate: 0.18,
  },
};

const VALID_OUTLET_TYPES = new Set([
  'Fine Dining',
  'Cafe & Bakery',
  'QSR & Fast Casual',
  'Bar & Lounge',
  'Cloud Kitchen',
  'Hotel & Multi-Outlet',
]);

const VALID_PAYMENT_METHODS = new Set([
  'UPI / QR Pay',
  'Credit / Debit Card',
  'Net Banking',
  'Corporate NEFT',
]);

interface DemoLeadRecord {
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  outletType: string;
  outletCount: string;
  preferredLanguage: string;
  moduleInterest: string;
  notes: string;
  submittedAt: string;
}

interface CareerApplicationRecord {
  referenceId: string;
  roleId: string;
  roleTitle: string;
  department: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  experienceYears: string;
  portfolioUrl: string;
  coverNote: string;
  submittedAt: string;
}

interface PaymentIntentRecord {
  intentId: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  currency: CurrencyCode;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  outletSeats: number;
  customerEmail: string;
  businessName: string;
  status: 'pending' | 'verified';
  paymentMethod?: string;
  receiptId?: string;
  createdAt: string;
  verifiedAt?: string;
}

const demoLeads: DemoLeadRecord[] = [];
const careerApplications: CareerApplicationRecord[] = [];
const paymentIntents = new Map<string, PaymentIntentRecord>();

const MAX_RECORDS = 500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s\-()]{6,20}$/;

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeHttpUrl(raw: string): boolean {
  if (!raw) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function generateRef(prefix: string): string {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${random}`;
}

function pushBounded<T>(list: T[], record: T): void {
  list.unshift(record);
  if (list.length > MAX_RECORDS) {
    list.length = MAX_RECORDS;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use('/api/portal', express.json({ limit: '7mb' }), createEmployeePortalRouter());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'shivanvi-global-solutions' });
  });

  app.post('/api/leads/demo', (req, res) => {
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const phone = cleanText(req.body?.phone, 24);
    const city = cleanText(req.body?.city, 80);
    const outletType = cleanText(req.body?.outletType, 60);
    const outletCount = cleanText(req.body?.outletCount, 40) || '1 Outlet';
    const preferredLanguage = cleanText(req.body?.preferredLanguage, 60) || 'English + Telugu';
    const moduleInterest = cleanText(req.body?.moduleInterest, 120) || 'Full Hospitality Suite';
    const notes = cleanText(req.body?.notes, 1000);

    const errors: Record<string, string> = {};
    if (fullName.length < 2) errors.fullName = 'Please enter your full name.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please provide a valid work email address.';
    if (!PHONE_RE.test(phone)) errors.phone = 'Please provide a valid phone number.';
    if (city.length < 2) errors.city = 'Please enter your city or region.';
    if (!VALID_OUTLET_TYPES.has(outletType)) {
      errors.outletType = 'Please select a valid outlet format.';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Please correct the highlighted fields.', fieldErrors: errors });
      return;
    }

    const record: DemoLeadRecord = {
      referenceId: generateRef('SGS-DEMO'),
      fullName,
      email,
      phone,
      city,
      outletType,
      outletCount,
      preferredLanguage,
      moduleInterest,
      notes,
      submittedAt: new Date().toISOString(),
    };

    pushBounded(demoLeads, record);

    res.status(201).json({
      success: true,
      referenceId: record.referenceId,
      fullName: record.fullName,
      city: record.city,
      outletType: record.outletType,
      submittedAt: record.submittedAt,
      message: 'Your demo request has been scheduled with our hospitality solutions team.',
    });
  });

  app.post('/api/careers/apply', (req, res) => {
    const roleId = cleanText(req.body?.roleId, 60);
    const roleTitle = cleanText(req.body?.roleTitle, 120);
    const department = cleanText(req.body?.department, 80);
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const phone = cleanText(req.body?.phone, 24);
    const city = cleanText(req.body?.city, 80);
    const experienceYears = cleanText(req.body?.experienceYears, 30);
    const portfolioUrl = cleanText(req.body?.portfolioUrl, 300);
    const coverNote = cleanText(req.body?.coverNote, 1500);

    const errors: Record<string, string> = {};
    if (!roleId || !roleTitle) errors.roleTitle = 'Please select a role.';
    if (fullName.length < 2) errors.fullName = 'Please enter your full name.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please provide a valid email address.';
    if (!PHONE_RE.test(phone)) errors.phone = 'Please provide a valid contact number.';
    if (city.length < 2) errors.city = 'Please enter your current city.';
    if (portfolioUrl && !isSafeHttpUrl(portfolioUrl)) {
      errors.portfolioUrl = 'Link must start with https:// or http://.';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Please review the application fields.', fieldErrors: errors });
      return;
    }

    const record: CareerApplicationRecord = {
      referenceId: generateRef('SGS-CAREER'),
      roleId,
      roleTitle,
      department,
      fullName,
      email,
      phone,
      city,
      experienceYears: experienceYears || '1–3 years',
      portfolioUrl,
      coverNote,
      submittedAt: new Date().toISOString(),
    };

    pushBounded(careerApplications, record);

    res.status(201).json({
      success: true,
      referenceId: record.referenceId,
      roleTitle: record.roleTitle,
      submittedAt: record.submittedAt,
      message: 'Application received. Our talent partners respond within 3 business days.',
    });
  });

  app.post('/api/payments/create-intent', (req, res) => {
    const planId = cleanText(req.body?.planId, 32);
    const billingCycle: BillingCycle = req.body?.billingCycle === 'monthly' ? 'monthly' : 'annual';
    const currency: CurrencyCode = req.body?.currency === 'USD' ? 'USD' : 'INR';
    const rawSeats = Number(req.body?.outletSeats);
    const outletSeats = Number.isFinite(rawSeats) ? Math.min(50, Math.max(1, Math.round(rawSeats))) : 1;
    const customerEmail = cleanText(req.body?.customerEmail, 160).toLowerCase();
    const businessName = cleanText(req.body?.businessName, 140);

    const plan = PLAN_CATALOG[planId];
    if (!plan) {
      res.status(400).json({ error: 'Selected plan does not exist.' });
      return;
    }
    if (!EMAIL_RE.test(customerEmail)) {
      res.status(400).json({ error: 'Please enter a valid billing email address.' });
      return;
    }
    if (businessName.length < 2) {
      res.status(400).json({ error: 'Please enter your business or brand name.' });
      return;
    }

    const baseMonthly = currency === 'INR' ? plan.inrMonthly : plan.usdMonthly;
    const months = billingCycle === 'annual' ? 12 : 1;
    const discountedMonthly = billingCycle === 'annual'
      ? Math.round(baseMonthly * (1 - plan.annualDiscountRate))
      : baseMonthly;

    const subtotal = discountedMonthly * months * outletSeats;
    const taxAmount = currency === 'INR' ? Math.round(subtotal * plan.gstRate) : 0;
    const totalAmount = subtotal + taxAmount;

    const intentId = `pi_${crypto.randomBytes(8).toString('hex')}`;
    const record: PaymentIntentRecord = {
      intentId,
      planId: plan.id,
      planName: plan.name,
      billingCycle,
      currency,
      subtotal,
      taxAmount,
      totalAmount,
      outletSeats,
      customerEmail,
      businessName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    if (paymentIntents.size >= MAX_RECORDS) {
      const oldestKey = paymentIntents.keys().next().value;
      if (oldestKey) paymentIntents.delete(oldestKey);
    }
    paymentIntents.set(intentId, record);

    res.status(201).json({
      intentId: record.intentId,
      planName: record.planName,
      billingCycle: record.billingCycle,
      currency: record.currency,
      outletSeats: record.outletSeats,
      subtotal: record.subtotal,
      taxAmount: record.taxAmount,
      totalAmount: record.totalAmount,
      taxLabel: currency === 'INR' ? 'GST (18%)' : 'Tax Exempt (Export)',
    });
  });

  app.post('/api/payments/verify', (req, res) => {
    const intentId = cleanText(req.body?.intentId, 64);
    const paymentMethod = cleanText(req.body?.paymentMethod, 48);

    const record = paymentIntents.get(intentId);
    if (!record) {
      res.status(404).json({ error: 'Payment session expired or not found.' });
      return;
    }
    if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
      res.status(400).json({ error: 'Unsupported payment method selected.' });
      return;
    }

    if (record.status === 'verified') {
      res.json({
        success: true,
        receiptId: record.receiptId,
        planName: record.planName,
        totalAmount: record.totalAmount,
        currency: record.currency,
        paymentMethod: record.paymentMethod,
        verifiedAt: record.verifiedAt,
        mode: 'preview',
      });
      return;
    }

    record.status = 'verified';
    record.paymentMethod = paymentMethod;
    record.receiptId = generateRef('SGS-INV');
    record.verifiedAt = new Date().toISOString();

    res.json({
      success: true,
      receiptId: record.receiptId,
      planName: record.planName,
      businessName: record.businessName,
      billingCycle: record.billingCycle,
      outletSeats: record.outletSeats,
      subtotal: record.subtotal,
      taxAmount: record.taxAmount,
      totalAmount: record.totalAmount,
      currency: record.currency,
      paymentMethod: record.paymentMethod,
      verifiedAt: record.verifiedAt,
      mode: 'preview',
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Shivanvi POS & Hospitality Tech server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
