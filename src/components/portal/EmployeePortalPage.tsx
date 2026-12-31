import { useState, useEffect, useCallback, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  LogOut,
  FileText,
  UserCheck,
  BadgeCheck,
} from 'lucide-react';
import {
  PORTAL_BLOOD_GROUPS,
  PORTAL_DEPARTMENTS,
  PORTAL_PROOF_TYPES,
  type EmployeeProfile,
} from './portalTypes';
import { DigitalIdCard } from './DigitalIdCard';
import { HrVerificationDesk } from './HrVerificationDesk';

interface EmployeePortalPageProps {
  onBackToSite: () => void;
}

type AuthTab = 'login' | 'register' | 'hr';

export function EmployeePortalPage({ onBackToSite }: EmployeePortalPageProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('login');

  // Session tokens live strictly in React memory (never localStorage/sessionStorage)
  const [employeeToken, setEmployeeToken] = useState<string | null>(null);
  const [hrToken, setHrToken] = useState<string | null>(null);
  const [employee, setEmployee] = useState<EmployeeProfile | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registration form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDepartment, setRegDepartment] = useState(PORTAL_DEPARTMENTS[0]);
  const [regDesignation, setRegDesignation] = useState('');
  const [regBranch, setRegBranch] = useState('Kurnool HQ, AP');
  const [regBloodGroup, setRegBloodGroup] = useState('O+');
  const [regEmergency, setRegEmergency] = useState('');

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Upload state
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [proofType, setProofType] = useState(PORTAL_PROOF_TYPES[0]);
  const [proofLastFour, setProofLastFour] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [portalMessage, setPortalMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const refreshEmployee = useCallback(async () => {
    if (!employeeToken) return;
    const res = await fetch('/api/portal/me', {
      headers: { Authorization: `Bearer ${employeeToken}` },
    });
    if (res.status === 401) {
      setEmployeeToken(null);
      setEmployee(null);
      return;
    }
    const data = await res.json();
    if (data.employee) {
      setEmployee(data.employee);
    }
  }, [employeeToken]);

  // Fetch authenticated preview blobs for photo & ID proof
  useEffect(() => {
    let active = true;
    const created: string[] = [];

    const loadPreviews = async () => {
      if (!employeeToken || !employee) {
        setPhotoPreviewUrl(null);
        setProofPreviewUrl(null);
        return;
      }

      const fetchBlob = async (docType: 'photo' | 'idProof') => {
        const res = await fetch(`/api/portal/files/${docType}`, {
          headers: { Authorization: `Bearer ${employeeToken}` },
        });
        if (!res.ok) return null;
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        created.push(url);
        return url;
      };

      const [pUrl, idUrl] = await Promise.all([
        employee.hasPhoto ? fetchBlob('photo') : Promise.resolve(null),
        employee.hasIdProof ? fetchBlob('idProof') : Promise.resolve(null),
      ]);

      if (active) {
        setPhotoPreviewUrl(pUrl);
        setProofPreviewUrl(idUrl);
      }
    };

    loadPreviews();

    return () => {
      active = false;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [employeeToken, employee?.hasPhoto, employee?.hasIdProof, employee?.photoUploadedAt, employee?.idProofUploadedAt]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not sign in.');
        return;
      }
      setEmployeeToken(data.token);
      setEmployee(data.employee);
      setLoginPassword('');
      setPortalMessage(null);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/portal/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: regName,
          email: regEmail,
          password: regPassword,
          phone: regPhone,
          department: regDepartment,
          designation: regDesignation,
          branchLocation: regBranch,
          bloodGroup: regBloodGroup,
          emergencyContact: regEmergency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not register staff account.');
        return;
      }
      setEmployeeToken(data.token);
      setEmployee(data.employee);
      setRegPassword('');
      setPortalMessage({
        type: 'success',
        text: `Welcome to Shivanvi! Your Employee ID ${data.employee.employeeCode} has been generated. Upload your photo and ID proof below.`,
      });
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (employeeToken) {
      await fetch('/api/portal/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${employeeToken}` },
      }).catch(() => {});
    }
    setEmployeeToken(null);
    setEmployee(null);
    setPortalMessage(null);
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !employeeToken) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPortalMessage({ type: 'error', text: 'Official photo must be a JPG, PNG, or WebP image.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPortalMessage({ type: 'error', text: 'Official photo must be 2 MB or smaller.' });
      return;
    }

    setUploadingPhoto(true);
    setPortalMessage(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/portal/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${employeeToken}`,
        },
        body: JSON.stringify({ docType: 'photo', dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPortalMessage({ type: 'error', text: data.error || 'Photo upload failed.' });
        return;
      }
      setEmployee(data.employee);
      setPortalMessage({ type: 'success', text: 'Official photo uploaded securely.' });
    } catch {
      setPortalMessage({ type: 'error', text: 'Network error while uploading photo.' });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleProofUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !employeeToken) return;

    if (proofLastFour.trim().length < 4) {
      setPortalMessage({
        type: 'error',
        text: 'Please enter the last 4 digits/characters of your ID proof before choosing the file.',
      });
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
      setPortalMessage({ type: 'error', text: 'Identity proof must be JPG, PNG, WebP, or PDF.' });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setPortalMessage({ type: 'error', text: 'Identity proof must be 4 MB or smaller.' });
      return;
    }

    setUploadingProof(true);
    setPortalMessage(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/portal/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${employeeToken}`,
        },
        body: JSON.stringify({
          docType: 'idProof',
          idProofType: proofType,
          idNumber: proofLastFour.trim(),
          dataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPortalMessage({ type: 'error', text: data.error || 'Identity proof upload failed.' });
        return;
      }
      setEmployee(data.employee);
      setPortalMessage({ type: 'success', text: 'Identity proof uploaded securely (only last 4 digits retained).' });
    } catch {
      setPortalMessage({ type: 'error', text: 'Network error while uploading identity proof.' });
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSubmitVerification = async () => {
    if (!employeeToken) return;
    setSubmittingReview(true);
    setPortalMessage(null);
    try {
      const res = await fetch('/api/portal/submit-verification', {
        method: 'POST',
        headers: { Authorization: `Bearer ${employeeToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setPortalMessage({ type: 'error', text: data.error || 'Could not submit for verification.' });
        return;
      }
      setEmployee(data.employee);
      setPortalMessage({
        type: 'success',
        text: 'Submitted to HR Verification Desk. Once approved, your digital ID card unlocks automatically.',
      });
    } catch {
      setPortalMessage({ type: 'error', text: 'Network error while submitting request.' });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Clean Portal Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-blue-100">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-cobalt-700 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website
            </button>
            <span className="h-5 w-px bg-slate-200 hidden sm:inline-block" aria-hidden="true" />
            <span className="font-display text-base font-extrabold text-navy-900 hidden sm:inline-block whitespace-nowrap">
              Shivanvi Employee Portal
            </span>
          </div>

          <div className="flex items-center gap-2">
            {employee && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-14">
        {/* Top Portal Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-sm font-semibold text-teal-700 mb-1.5">
              Shivanvi POS &amp; Hospitality Tech · Kurnool HQ
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-navy-900">
              {employee && authTab !== 'hr'
                ? `Welcome, ${employee.fullName}`
                : authTab === 'hr'
                  ? 'HR Identity Verification Desk'
                  : 'Employee Portal & Digital ID Center'}
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Employee portal views"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start sm:self-auto"
          >
            {!employee ? (
              <>
                <button
                  role="tab"
                  type="button"
                  aria-selected={authTab === 'login'}
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError('');
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    authTab === 'login' ? 'bg-cobalt-700 text-white' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Staff Sign In
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={authTab === 'register'}
                  onClick={() => {
                    setAuthTab('register');
                    setAuthError('');
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    authTab === 'register' ? 'bg-cobalt-700 text-white' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Register Staff
                </button>
              </>
            ) : (
              <button
                role="tab"
                type="button"
                aria-selected={authTab !== 'hr'}
                onClick={() => {
                  setAuthTab('login');
                  refreshEmployee();
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  authTab !== 'hr' ? 'bg-cobalt-700 text-white' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                My Profile &amp; ID Card
              </button>
            )}
            <button
              role="tab"
              type="button"
              aria-selected={authTab === 'hr'}
              onClick={() => {
                setAuthTab('hr');
                setAuthError('');
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                authTab === 'hr' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              HR Verification Desk
            </button>
          </div>
        </div>

        {authTab === 'hr' ? (
          <HrVerificationDesk
            hrToken={hrToken}
            onSetHrToken={setHrToken}
            onDataUpdated={refreshEmployee}
          />
        ) : !employee ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Vibrant Security Context Card */}
            <div className="lg:col-span-5 sapphire-surface text-white rounded-2xl p-7 sm:p-8 border border-navy-800 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold leading-tight">
                  Verified digital identity for every Shivanvi team member.
                </h2>
                <p className="mt-3 text-sm text-blue-100 leading-relaxed">
                  Register or sign in to submit your official portrait photo and government identity proof. Once verified by our Kurnool HR desk, download your signed high-resolution digital ID card directly.
                </p>
              </div>

              <ol className="space-y-4 text-sm border-t border-white/15 pt-6">
                <li className="flex items-start gap-3">
                  <span className="font-mono-nums text-xs font-bold text-navy-950 bg-amber-400 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <p className="font-semibold text-white">Create or access your profile</p>
                    <p className="text-xs text-blue-100 mt-0.5">Passwords are protected with salted scrypt hashing on our server.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono-nums text-xs font-bold text-white bg-teal-600 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <p className="font-semibold text-white">Upload official photo &amp; ID proof</p>
                    <p className="text-xs text-blue-100 mt-0.5">Strict format verification; only the last 4 digits of ID numbers are retained.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono-nums text-xs font-bold text-white bg-cobalt-600 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <p className="font-semibold text-white">HR review &amp; instant ID download</p>
                    <p className="text-xs text-blue-100 mt-0.5">Download a crisp CR80 PNG digital ID card signed with a verification code.</p>
                  </div>
                </li>
              </ol>

              <p className="text-xs text-sky-200 border-t border-white/15 pt-4 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                HR Desk &amp; Onboarding Helpline: +91 8518 292 400
              </p>
            </div>

            {/* Auth Form Panel */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              {authTab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-navy-900">Staff Sign In</h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Enter your registered email and password to view your verification status and ID card.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="emp-login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Employee Email *
                    </label>
                    <input
                      id="emp-login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@shivanviglobal.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="emp-login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Password *
                    </label>
                    <input
                      id="emp-login-password"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                    />
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-md">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 px-5 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 to-cobalt-600 hover:from-cobalt-800 hover:to-cobalt-700 disabled:opacity-60 rounded-md transition-colors"
                  >
                    {authLoading ? 'Signing In...' : 'Sign In to Employee Portal'}
                  </button>

                  <p className="text-xs text-slate-500 text-center">
                    New staff member?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('register');
                        setAuthError('');
                      }}
                      className="font-semibold text-cobalt-700 hover:underline"
                    >
                      Register your employee profile
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-navy-900">Register Staff Profile</h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Receive an official Employee ID code immediately and upload documents for verification.
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        id="reg-name"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Karthik Reddy"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                        Work / Personal Email *
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="karthik@shivanviglobal.com"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                        Create Password (min. 8 chars) *
                      </label>
                      <input
                        id="reg-password"
                        type="password"
                        minLength={8}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile Number *
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+91 98480 12345"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                        Department *
                      </label>
                      <select
                        id="reg-dept"
                        value={regDepartment}
                        onChange={(e) => setRegDepartment(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      >
                        {PORTAL_DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="reg-desig" className="block text-xs font-semibold text-slate-700 mb-1">
                        Designation *
                      </label>
                      <input
                        id="reg-desig"
                        required
                        value={regDesignation}
                        onChange={(e) => setRegDesignation(e.target.value)}
                        placeholder="Senior Software Engineer"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="reg-branch" className="block text-xs font-semibold text-slate-700 mb-1">
                        Branch Location
                      </label>
                      <input
                        id="reg-branch"
                        value={regBranch}
                        onChange={(e) => setRegBranch(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-blood" className="block text-xs font-semibold text-slate-700 mb-1">
                        Blood Group
                      </label>
                      <select
                        id="reg-blood"
                        value={regBloodGroup}
                        onChange={(e) => setRegBloodGroup(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      >
                        {PORTAL_BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="reg-emerg" className="block text-xs font-semibold text-slate-700 mb-1">
                        Emergency Contact
                      </label>
                      <input
                        id="reg-emerg"
                        type="tel"
                        value={regEmergency}
                        onChange={(e) => setRegEmergency(e.target.value)}
                        placeholder="+91 98480 67890"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                      />
                    </div>
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-md">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 px-5 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 to-teal-600 hover:from-cobalt-800 hover:to-teal-700 disabled:opacity-60 rounded-md transition-colors"
                  >
                    {authLoading ? 'Creating Profile...' : 'Register & Access Dashboard'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Authenticated Employee Dashboard */
          <div className="space-y-8">
            {portalMessage && (
              <div
                role="status"
                className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center gap-2.5 ${
                  portalMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {portalMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{portalMessage.text}</span>
              </div>
            )}

            {/* Status & Profile Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-6">
                <div className="w-20 h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                  {photoPreviewUrl ? (
                    <img
                      src={photoPreviewUrl}
                      alt={employee.fullName}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full bg-navy-900 text-white font-display text-2xl font-bold flex items-center justify-center">
                      {employee.fullName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-nums font-bold text-cobalt-700">{employee.employeeCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{employee.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>{employee.branchLocation}</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-navy-900">{employee.fullName}</h2>
                  <p className="text-sm font-medium text-teal-700">{employee.designation}</p>
                  <p className="text-xs text-slate-500">
                    {employee.email} · {employee.phone} · Blood Group {employee.bloodGroup}
                  </p>
                </div>
              </div>

              <div
                className={`lg:col-span-4 rounded-2xl p-6 border flex flex-col justify-between ${
                  employee.verificationStatus === 'verified'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : employee.verificationStatus === 'pending'
                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                      : employee.verificationStatus === 'rejected'
                        ? 'bg-red-50 border-red-200 text-red-950'
                        : 'bg-blue-50 border-blue-200 text-navy-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold opacity-80">
                    Verification Status
                  </p>
                  {employee.verificationStatus === 'verified' ? (
                    <BadgeCheck className="w-5 h-5 text-emerald-700" />
                  ) : employee.verificationStatus === 'pending' ? (
                    <Clock className="w-5 h-5 text-amber-700" />
                  ) : (
                    <UserCheck className="w-5 h-5 text-cobalt-700" />
                  )}
                </div>
                <p className="font-display text-xl font-extrabold mt-2 capitalize">
                  {employee.verificationStatus === 'verified'
                    ? 'Verified & Active'
                    : employee.verificationStatus === 'pending'
                      ? 'Pending HR Review'
                      : employee.verificationStatus === 'rejected'
                        ? 'Resubmission Requested'
                        : 'Documents Required'}
                </p>
                <p className="text-xs mt-1.5 leading-relaxed opacity-90">
                  {employee.reviewNote ||
                    (employee.verificationStatus === 'pending'
                      ? 'Open the HR Verification Desk tab to review and approve this profile.'
                      : 'Upload your official photo and an identity proof, then submit for verification.')}
                </p>
              </div>
            </div>

            {/* Document Upload Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Official Photo */}
              <div className="bg-white border border-slate-200 border-t-4 border-t-cobalt-600 rounded-2xl p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      1. Official Portrait Photo
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Front-facing passport-style photo (JPG, PNG, or WebP · max 2 MB).
                    </p>
                  </div>
                  {employee.hasPhoto && (
                    <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Uploaded
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-5">
                  <div className="w-24 h-28 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                    {photoPreviewUrl ? (
                      <img
                        src={photoPreviewUrl}
                        alt="Uploaded official portrait"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="text-xs text-slate-400 text-center px-2">No photo</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-cobalt-700 hover:bg-cobalt-800 rounded-md cursor-pointer transition-colors">
                      <Upload className="w-4 h-4" />
                      {uploadingPhoto ? 'Uploading...' : employee.hasPhoto ? 'Replace Photo' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploadingPhoto}
                        onChange={handlePhotoUpload}
                      />
                    </label>
                    <p className="text-xs text-slate-500">
                      Plain background recommended. Shown directly on your digital ID card.
                    </p>
                  </div>
                </div>
              </div>

              {/* Identity Proof */}
              <div className="bg-white border border-slate-200 border-t-4 border-t-teal-600 rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      2. Government Identity Proof
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      JPG, PNG, WebP, or PDF (max 4 MB). Only the last 4 digits are retained.
                    </p>
                  </div>
                  {employee.hasIdProof && (
                    <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Uploaded
                    </span>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="proof-type" className="block text-xs font-semibold text-slate-700 mb-1">
                      Document Type
                    </label>
                    <select
                      id="proof-type"
                      value={proofType}
                      onChange={(e) => setProofType(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                    >
                      {PORTAL_PROOF_TYPES.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="proof-digits" className="block text-xs font-semibold text-slate-700 mb-1">
                      Last 4 Digits / Characters *
                    </label>
                    <input
                      id="proof-digits"
                      type="text"
                      maxLength={8}
                      value={proofLastFour}
                      onChange={(e) => setProofLastFour(e.target.value)}
                      placeholder={employee.idLastFour || 'e.g. 4829'}
                      className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-600 rounded-md cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    {uploadingProof ? 'Uploading...' : employee.hasIdProof ? 'Replace ID Proof' : 'Upload ID Proof'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="sr-only"
                      disabled={uploadingProof}
                      onChange={handleProofUpload}
                    />
                  </label>

                  {employee.hasIdProof && proofPreviewUrl && (
                    <a
                      href={proofPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt-700 hover:underline"
                    >
                      <FileText className="w-4 h-4" />
                      Preview {employee.idProofType} (•••• {employee.idLastFour})
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* Submit for Verification CTA */}
            {employee.verificationStatus !== 'verified' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-navy-900">
                    Submit Profile for HR Verification
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Once both your official photo and ID proof are uploaded, submit to unlock your downloadable digital ID card.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!employee.hasPhoto || !employee.hasIdProof || submittingReview}
                  onClick={handleSubmitVerification}
                  className="px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-navy-900 to-cobalt-700 hover:from-cobalt-700 hover:to-cobalt-600 disabled:bg-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {submittingReview
                    ? 'Submitting...'
                    : employee.verificationStatus === 'pending'
                      ? 'Resubmit for Verification'
                      : 'Submit for Verification'}
                </button>
              </div>
            )}

            {/* Dynamic Digital ID Card Section */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              <div className="mb-6">
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Digital Employee ID Card
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {employee.verificationStatus === 'verified'
                    ? 'Your identity is verified. Flip to view security details or download your high-resolution CR80 PNG card.'
                    : 'Your digital ID card automatically unlocks here as soon as HR approves your photo and identity proof.'}
                </p>
              </div>

              {employee.verificationStatus === 'verified' ? (
                <DigitalIdCard employee={employee} photoUrl={photoPreviewUrl} />
              ) : (
                <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-10 text-center">
                  <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <p className="font-display text-base font-bold text-navy-900">
                    Digital ID Card Locked Until Verification
                  </p>
                  <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                    {employee.hasPhoto && employee.hasIdProof
                      ? employee.verificationStatus === 'pending'
                        ? 'Your documents are in the HR review queue. Use the HR Verification Desk tab to approve and issue this card.'
                        : 'Click "Submit for Verification" above to send your uploaded documents to HR.'
                      : 'Complete both uploads (official portrait photo and government identity proof) to submit for verification.'}
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
