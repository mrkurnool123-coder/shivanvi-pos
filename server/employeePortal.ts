import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';

type VerificationStatus = 'incomplete' | 'pending' | 'verified' | 'rejected';
type DocType = 'photo' | 'idProof';

interface StoredFile {
  id: string;
  mimeType: string;
  buffer: Buffer;
  originalSize: number;
  uploadedAt: string;
}

interface EmployeeRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  phone: string;
  department: string;
  designation: string;
  branchLocation: string;
  bloodGroup: string;
  emergencyContact: string;
  idProofType: string;
  idLastFour: string;
  photoFile?: StoredFile;
  idProofFile?: StoredFile;
  verificationStatus: VerificationStatus;
  reviewNote: string;
  submittedForVerificationAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  cardIssuedAt?: string;
  cardValidThru?: string;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  role: 'employee' | 'hr_admin';
  employeeId?: string;
  expiresAt: number;
}

const employeesById = new Map<string, EmployeeRecord>();
const employeesByEmail = new Map<string, string>();
const sessions = new Map<string, SessionRecord>();

let claimedHrSalt: string | null = null;
let claimedHrHash: string | null = null;
let employeeCounter = 41;

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_EMPLOYEES = 250;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MAX_PROOF_BYTES = 4 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s\-()]{6,20}$/;

const CARD_SIGNING_SECRET = process.env.PORTAL_CARD_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_DEPARTMENTS = new Set([
  'Engineering',
  'Product & Design',
  'Hospitality Success',
  'Marketing & Growth',
  'Operations & Support',
  'Finance & HR',
]);

const VALID_PROOF_TYPES = new Set([
  'Aadhaar Card',
  'PAN Card',
  'Passport',
  'Driving License',
  'Voter ID',
]);

const VALID_BLOOD_GROUPS = new Set([
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-',
]);

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifySecretHash(plain: string, salt: string, expectedHex: string): boolean {
  const candidate = crypto.scryptSync(plain, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function verifyPlainSecret(plain: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(plain).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function detectMimeByMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  return null;
}

function createSession(role: 'employee' | 'hr_admin', employeeId?: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  // Prune expired sessions opportunistically
  for (const [key, sess] of sessions.entries()) {
    if (sess.expiresAt <= now) {
      sessions.delete(key);
    }
  }
  sessions.set(token, {
    token,
    role,
    employeeId,
    expiresAt: now + SESSION_TTL_MS,
  });
  return token;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function getValidSession(req: Request): SessionRecord | null {
  const token = extractBearer(req);
  if (!token) return null;
  const sess = sessions.get(token);
  if (!sess) return null;
  if (sess.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return sess;
}

function computeCardSignature(emp: EmployeeRecord): string | null {
  if (emp.verificationStatus !== 'verified' || !emp.cardIssuedAt) return null;
  const payload = `${emp.employeeCode}|${emp.email}|${emp.cardIssuedAt}|${emp.cardValidThru || ''}`;
  return crypto.createHmac('sha256', CARD_SIGNING_SECRET).update(payload).digest('hex').slice(0, 16).toUpperCase();
}

function serializeEmployee(emp: EmployeeRecord) {
  return {
    id: emp.id,
    employeeCode: emp.employeeCode,
    fullName: emp.fullName,
    email: emp.email,
    phone: emp.phone,
    department: emp.department,
    designation: emp.designation,
    branchLocation: emp.branchLocation,
    bloodGroup: emp.bloodGroup,
    emergencyContact: emp.emergencyContact,
    idProofType: emp.idProofType,
    idLastFour: emp.idLastFour,
    hasPhoto: Boolean(emp.photoFile),
    photoMimeType: emp.photoFile?.mimeType || null,
    photoUploadedAt: emp.photoFile?.uploadedAt || null,
    hasIdProof: Boolean(emp.idProofFile),
    idProofMimeType: emp.idProofFile?.mimeType || null,
    idProofUploadedAt: emp.idProofFile?.uploadedAt || null,
    verificationStatus: emp.verificationStatus,
    reviewNote: emp.reviewNote,
    submittedForVerificationAt: emp.submittedForVerificationAt || null,
    verifiedAt: emp.verifiedAt || null,
    verifiedBy: emp.verifiedBy || null,
    cardIssuedAt: emp.cardIssuedAt || null,
    cardValidThru: emp.cardValidThru || null,
    cardSignature: computeCardSignature(emp),
    createdAt: emp.createdAt,
  };
}

function isHrEnvConfigured(): boolean {
  return typeof process.env.HR_ADMIN_PASSCODE === 'string' && process.env.HR_ADMIN_PASSCODE.trim().length > 0;
}

function isHrConfigured(): boolean {
  return isHrEnvConfigured() || (claimedHrSalt !== null && claimedHrHash !== null);
}

export function createEmployeePortalRouter(): express.Router {
  const router = express.Router();

  const requireEmployee = (req: Request, res: Response, next: NextFunction) => {
    const sess = getValidSession(req);
    if (!sess || sess.role !== 'employee' || !sess.employeeId) {
      res.status(401).json({ error: 'Please sign in to access your employee profile.' });
      return;
    }
    const emp = employeesById.get(sess.employeeId);
    if (!emp) {
      sessions.delete(sess.token);
      res.status(401).json({ error: 'Session no longer valid. Please sign in again.' });
      return;
    }
    (req as Request & { portalEmployee?: EmployeeRecord; portalSession?: SessionRecord }).portalEmployee = emp;
    (req as Request & { portalEmployee?: EmployeeRecord; portalSession?: SessionRecord }).portalSession = sess;
    next();
  };

  const requireHrAdmin = (req: Request, res: Response, next: NextFunction) => {
    const sess = getValidSession(req);
    if (!sess || sess.role !== 'hr_admin') {
      res.status(401).json({ error: 'HR reviewer authentication required.' });
      return;
    }
    next();
  };

  router.get('/hr-status', (_req, res) => {
    res.json({
      configured: isHrConfigured(),
      envManaged: isHrEnvConfigured(),
      pendingCount: Array.from(employeesById.values()).filter((e) => e.verificationStatus === 'pending').length,
      totalEmployees: employeesById.size,
    });
  });

  router.post('/register', (req, res) => {
    if (employeesById.size >= MAX_EMPLOYEES) {
      res.status(429).json({ error: 'Portal registration capacity reached for this preview session.' });
      return;
    }

    const fullName = cleanText(req.body?.fullName, 100);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const phone = cleanText(req.body?.phone, 24);
    const department = cleanText(req.body?.department, 60);
    const designation = cleanText(req.body?.designation, 80);
    const branchLocation = cleanText(req.body?.branchLocation, 80) || 'Kurnool HQ, AP';
    const bloodGroup = cleanText(req.body?.bloodGroup, 6) || 'O+';
    const emergencyContact = cleanText(req.body?.emergencyContact, 24);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please provide a valid work or personal email.' });
      return;
    }
    if (employeesByEmail.has(email)) {
      res.status(409).json({ error: 'An employee account with this email already exists. Please sign in.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!PHONE_RE.test(phone)) {
      res.status(400).json({ error: 'Please provide a valid mobile number.' });
      return;
    }
    if (!VALID_DEPARTMENTS.has(department)) {
      res.status(400).json({ error: 'Please select a valid department.' });
      return;
    }
    if (designation.length < 2) {
      res.status(400).json({ error: 'Please enter your job title or designation.' });
      return;
    }
    if (!VALID_BLOOD_GROUPS.has(bloodGroup)) {
      res.status(400).json({ error: 'Please select a valid blood group.' });
      return;
    }
    if (emergencyContact && !PHONE_RE.test(emergencyContact)) {
      res.status(400).json({ error: 'Please enter a valid emergency contact number.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const id = crypto.randomUUID();
    const year = new Date().getFullYear();
    const employeeCode = `SHV-${year}-${String(employeeCounter++).padStart(3, '0')}`;

    const record: EmployeeRecord = {
      id,
      employeeCode,
      fullName,
      email,
      passwordSalt: salt,
      passwordHash: hash,
      phone,
      department,
      designation,
      branchLocation,
      bloodGroup,
      emergencyContact: emergencyContact || phone,
      idProofType: '',
      idLastFour: '',
      verificationStatus: 'incomplete',
      reviewNote: '',
      createdAt: new Date().toISOString(),
    };

    employeesById.set(id, record);
    employeesByEmail.set(email, id);

    const token = createSession('employee', id);
    res.status(201).json({
      token,
      employee: serializeEmployee(record),
    });
  });

  router.post('/login', (req, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const empId = employeesByEmail.get(email);
    const emp = empId ? employeesById.get(empId) : undefined;
    if (!emp || !verifySecretHash(password, emp.passwordSalt, emp.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSession('employee', emp.id);
    res.json({
      token,
      employee: serializeEmployee(emp),
    });
  });

  router.post('/logout', (req, res) => {
    const token = extractBearer(req);
    if (token) sessions.delete(token);
    res.json({ success: true });
  });

  router.get('/me', requireEmployee, (req, res) => {
    const emp = (req as Request & { portalEmployee: EmployeeRecord }).portalEmployee;
    res.json({ employee: serializeEmployee(emp) });
  });

  router.put('/profile', requireEmployee, (req, res) => {
    const emp = (req as Request & { portalEmployee: EmployeeRecord }).portalEmployee;
    const phone = cleanText(req.body?.phone, 24);
    const branchLocation = cleanText(req.body?.branchLocation, 80);
    const bloodGroup = cleanText(req.body?.bloodGroup, 6);
    const emergencyContact = cleanText(req.body?.emergencyContact, 24);

    if (phone && PHONE_RE.test(phone)) emp.phone = phone;
    if (branchLocation.length >= 2) emp.branchLocation = branchLocation;
    if (VALID_BLOOD_GROUPS.has(bloodGroup)) emp.bloodGroup = bloodGroup;
    if (emergencyContact && PHONE_RE.test(emergencyContact)) emp.emergencyContact = emergencyContact;

    res.json({ employee: serializeEmployee(emp) });
  });

  router.post(
    '/upload',
    requireEmployee,
    (req, res) => {
      const emp = (req as Request & { portalEmployee: EmployeeRecord }).portalEmployee;
      const docTypeRaw = cleanText(req.body?.docType, 20);
      if (docTypeRaw !== 'photo' && docTypeRaw !== 'idProof') {
        res.status(400).json({ error: 'Invalid document type.' });
        return;
      }
      const docType: DocType = docTypeRaw;
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const commaIdx = dataUrl.indexOf(',');
      if (!dataUrl.startsWith('data:') || commaIdx === -1) {
        res.status(400).json({ error: 'Malformed file upload payload.' });
        return;
      }

      const base64Body = dataUrl.slice(commaIdx + 1);
      let buffer: Buffer;
      try {
        buffer = Buffer.from(base64Body, 'base64');
      } catch {
        res.status(400).json({ error: 'Could not decode uploaded file.' });
        return;
      }

      if (buffer.length === 0) {
        res.status(400).json({ error: 'Uploaded file is empty.' });
        return;
      }

      const maxBytes = docType === 'photo' ? MAX_PHOTO_BYTES : MAX_PROOF_BYTES;
      if (buffer.length > maxBytes) {
        const maxMb = Math.round(maxBytes / (1024 * 1024));
        res.status(413).json({ error: `File exceeds the ${maxMb} MB limit.` });
        return;
      }

      const detectedMime = detectMimeByMagicBytes(buffer);
      if (!detectedMime) {
        res.status(400).json({ error: 'Unsupported or invalid file format. Upload JPG, PNG, WebP, or PDF.' });
        return;
      }

      if (docType === 'photo' && !detectedMime.startsWith('image/')) {
        res.status(400).json({ error: 'Official photo must be a JPG, PNG, or WebP image.' });
        return;
      }

      const stored: StoredFile = {
        id: crypto.randomUUID(),
        mimeType: detectedMime,
        buffer,
        originalSize: buffer.length,
        uploadedAt: new Date().toISOString(),
      };

      if (docType === 'photo') {
        emp.photoFile = stored;
      } else {
        const idProofType = cleanText(req.body?.idProofType, 40);
        const idNumberRaw = cleanText(req.body?.idNumber, 40).replace(/\s+/g, '');
        if (!VALID_PROOF_TYPES.has(idProofType)) {
          res.status(400).json({ error: 'Please select a valid identity proof type.' });
          return;
        }
        if (idNumberRaw.length < 4) {
          res.status(400).json({ error: 'Please provide at least the last 4 characters of your ID number.' });
          return;
        }
        emp.idProofFile = stored;
        emp.idProofType = idProofType;
        emp.idLastFour = idNumberRaw.slice(-4).toUpperCase();
      }

      // Reset verification status when documents are replaced
      if (emp.verificationStatus === 'rejected' || emp.verificationStatus === 'verified') {
        emp.verificationStatus = 'incomplete';
        emp.reviewNote = 'Documents updated. Please submit again for verification.';
        emp.cardIssuedAt = undefined;
        emp.cardValidThru = undefined;
        emp.verifiedAt = undefined;
      }

      res.status(201).json({
        success: true,
        employee: serializeEmployee(emp),
      });
    },
  );

  router.post('/submit-verification', requireEmployee, (req, res) => {
    const emp = (req as Request & { portalEmployee: EmployeeRecord }).portalEmployee;
    if (!emp.photoFile || !emp.idProofFile) {
      res.status(400).json({
        error: 'Upload both your official photo and an identity proof before submitting for verification.',
      });
      return;
    }
    emp.verificationStatus = 'pending';
    emp.reviewNote = '';
    emp.submittedForVerificationAt = new Date().toISOString();

    res.json({
      success: true,
      employee: serializeEmployee(emp),
    });
  });

  router.get('/files/:docType', requireEmployee, (req, res) => {
    const emp = (req as Request & { portalEmployee: EmployeeRecord }).portalEmployee;
    const docType = req.params.docType;
    const file = docType === 'photo' ? emp.photoFile : docType === 'idProof' ? emp.idProofFile : undefined;
    if (!file) {
      res.status(404).json({ error: 'Requested file not found.' });
      return;
    }
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(file.buffer);
  });

  // One-time first-run HR passcode setup (locks immediately once claimed or overridden by env)
  router.post('/admin/claim', (req, res) => {
    if (isHrEnvConfigured()) {
      res.status(403).json({ error: 'HR reviewer passcode is managed via server environment configuration.' });
      return;
    }
    if (claimedHrSalt && claimedHrHash) {
      res.status(409).json({ error: 'HR reviewer passcode has already been set. Please sign in.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Choose an HR passcode with at least 8 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(passcode);
    claimedHrSalt = salt;
    claimedHrHash = hash;

    const token = createSession('hr_admin');
    res.status(201).json({
      token,
      message: 'HR reviewer passcode configured for this server session.',
    });
  });

  router.post('/admin/login', (req, res) => {
    if (!isHrConfigured()) {
      res.status(400).json({ error: 'Please complete first-run HR passcode setup first.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const envPasscode = process.env.HR_ADMIN_PASSCODE?.trim();

    let valid = false;
    if (envPasscode) {
      valid = verifyPlainSecret(passcode, envPasscode);
    } else if (claimedHrSalt && claimedHrHash) {
      valid = verifySecretHash(passcode, claimedHrSalt, claimedHrHash);
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect HR reviewer passcode.' });
      return;
    }

    const token = createSession('hr_admin');
    res.json({ token });
  });

  router.get('/admin/employees', requireHrAdmin, (_req, res) => {
    const list = Array.from(employeesById.values())
      .sort((a, b) => (b.submittedForVerificationAt || b.createdAt).localeCompare(a.submittedForVerificationAt || a.createdAt))
      .map(serializeEmployee);
    res.json({ employees: list });
  });

  router.get('/admin/files/:employeeId/:docType', requireHrAdmin, (req, res) => {
    const emp = employeesById.get(req.params.employeeId);
    if (!emp) {
      res.status(404).json({ error: 'Employee not found.' });
      return;
    }
    const docType = req.params.docType;
    const file = docType === 'photo' ? emp.photoFile : docType === 'idProof' ? emp.idProofFile : undefined;
    if (!file) {
      res.status(404).json({ error: 'Document not uploaded.' });
      return;
    }
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(file.buffer);
  });

  router.post('/admin/review/:employeeId', requireHrAdmin, (req, res) => {
    const emp = employeesById.get(req.params.employeeId);
    if (!emp) {
      res.status(404).json({ error: 'Employee record not found.' });
      return;
    }
    const decision = cleanText(req.body?.decision, 20);
    const note = cleanText(req.body?.note, 400);

    if (decision === 'verify') {
      if (!emp.photoFile || !emp.idProofFile) {
        res.status(400).json({ error: 'Employee must upload both photo and ID proof before approval.' });
        return;
      }
      const now = new Date();
      const validThru = new Date(now.getFullYear() + 2, now.getMonth(), now.getDate());
      emp.verificationStatus = 'verified';
      emp.verifiedAt = now.toISOString();
      emp.verifiedBy = 'HR Verification Desk · Kurnool HQ';
      emp.cardIssuedAt = now.toISOString().slice(0, 10);
      emp.cardValidThru = validThru.toISOString().slice(0, 10);
      emp.reviewNote = note || 'Identity and official photo verified. Digital ID card issued.';
    } else if (decision === 'reject') {
      emp.verificationStatus = 'rejected';
      emp.reviewNote = note || 'Please re-upload a clearer official photo or identity proof.';
      emp.cardIssuedAt = undefined;
      emp.cardValidThru = undefined;
      emp.verifiedAt = undefined;
    } else {
      res.status(400).json({ error: 'Decision must be verify or reject.' });
      return;
    }

    res.json({
      success: true,
      employee: serializeEmployee(emp),
    });
  });

  return router;
}
