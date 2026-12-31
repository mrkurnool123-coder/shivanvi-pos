import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Eye, Lock, LogOut, FileText, RefreshCw } from 'lucide-react';
import type { EmployeeProfile } from './portalTypes';

interface HrVerificationDeskProps {
  hrToken: string | null;
  onSetHrToken: (token: string | null) => void;
  onDataUpdated: () => void;
}

export function HrVerificationDesk({ hrToken, onSetHrToken, onDataUpdated }: HrVerificationDeskProps) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [envManaged, setEnvManaged] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [loadingList, setLoadingList] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<EmployeeProfile | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<{ photo: string | null; idProof: string | null; idProofMime: string | null }>({
    photo: null,
    idProof: null,
    idProofMime: null,
  });

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/hr-status');
      const data = await res.json();
      setConfigured(Boolean(data.configured));
      setEnvManaged(Boolean(data.envManaged));
    } catch {
      setConfigured(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const fetchEmployees = useCallback(async () => {
    if (!hrToken) return;
    setLoadingList(true);
    try {
      const res = await fetch('/api/portal/admin/employees', {
        headers: { Authorization: `Bearer ${hrToken}` },
      });
      if (res.status === 401) {
        onSetHrToken(null);
        return;
      }
      const data = await res.json();
      setEmployees(data.employees || []);
    } finally {
      setLoadingList(false);
    }
  }, [hrToken, onSetHrToken]);

  useEffect(() => {
    if (hrToken) {
      fetchEmployees();
    }
  }, [hrToken, fetchEmployees]);

  // Load authenticated blob previews when HR inspects an employee
  useEffect(() => {
    let active = true;
    const createdUrls: string[] = [];

    const loadFiles = async () => {
      if (!hrToken || !selectedEmp) {
        setPreviewUrls({ photo: null, idProof: null, idProofMime: null });
        return;
      }

      const fetchBlobUrl = async (docType: 'photo' | 'idProof') => {
        const res = await fetch(`/api/portal/admin/files/${selectedEmp.id}/${docType}`, {
          headers: { Authorization: `Bearer ${hrToken}` },
        });
        if (!res.ok) return null;
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        createdUrls.push(url);
        return url;
      };

      const [photoUrl, proofUrl] = await Promise.all([
        selectedEmp.hasPhoto ? fetchBlobUrl('photo') : Promise.resolve(null),
        selectedEmp.hasIdProof ? fetchBlobUrl('idProof') : Promise.resolve(null),
      ]);

      if (active) {
        setPreviewUrls({
          photo: photoUrl,
          idProof: proofUrl,
          idProofMime: selectedEmp.idProofMimeType,
        });
      }
    };

    loadFiles();

    return () => {
      active = false;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [hrToken, selectedEmp]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = configured ? '/api/portal/admin/login' : '/api/portal/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscode('');
      setConfigured(true);
      onSetHrToken(data.token);
    } catch {
      setAuthError('Unable to reach verification server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDecision = async (decision: 'verify' | 'reject') => {
    if (!hrToken || !selectedEmp) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/portal/admin/review/${selectedEmp.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${hrToken}`,
        },
        body: JSON.stringify({ decision, note: reviewNote }),
      });
      const data = await res.json();
      if (res.ok && data.employee) {
        setSelectedEmp(data.employee);
        setReviewNote('');
        await fetchEmployees();
        onDataUpdated();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleHrLogout = async () => {
    if (hrToken) {
      await fetch('/api/portal/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${hrToken}` },
      }).catch(() => {});
    }
    onSetHrToken(null);
    setSelectedEmp(null);
  };

  if (!hrToken) {
    return (
      <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="w-11 h-11 rounded-xl bg-blue-50 text-cobalt-700 border border-blue-100 flex items-center justify-center mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="font-display text-xl font-bold text-navy-900">
          {configured === false ? 'Set Up HR Verification Passcode' : 'HR Verification Desk Sign In'}
        </h2>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          {configured === false
            ? 'First-run setup: create an HR reviewer passcode (8+ characters) to approve staff photos and identity proofs. This locks immediately once set.'
            : envManaged
              ? 'Enter the HR reviewer passcode configured in your server environment to review staff documents.'
              : 'Enter the HR reviewer passcode to inspect uploaded documents and issue verified digital ID cards.'}
        </p>

        <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="hr-passcode" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {configured === false ? 'Create HR Passcode (min. 8 characters)' : 'HR Reviewer Passcode'}
            </label>
            <input
              id="hr-passcode"
              type="password"
              required
              minLength={8}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
            />
          </div>

          {authError && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading || configured === null}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-gradient-to-r from-navy-900 to-cobalt-700 hover:from-cobalt-700 hover:to-cobalt-600 disabled:opacity-60 rounded-md transition-colors"
          >
            {authLoading
              ? 'Processing...'
              : configured === false
                ? 'Save Passcode & Open HR Desk'
                : 'Sign In to HR Desk'}
          </button>
        </form>
      </div>
    );
  }

  const filtered = employees.filter((e) =>
    statusFilter === 'all' ? true : e.verificationStatus === statusFilter,
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-700">HR Verification Desk · Active Reviewer Session</p>
          <h2 className="font-display text-xl font-bold text-navy-900 mt-0.5">
            Review Staff Photos &amp; Identity Proofs
          </h2>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchEmployees}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-md hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleHrLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 border border-red-200 bg-red-50 rounded-md hover:bg-red-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out HR
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Queue List */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg mb-4">
            {(['all', 'pending', 'verified', 'rejected'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors ${
                  statusFilter === status ? 'bg-cobalt-700 text-white' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {loadingList ? (
            <p className="text-sm text-slate-500 py-8 text-center">Loading employee profiles...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No employee profiles match this filter yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((emp) => {
                const isSelected = selectedEmp?.id === emp.id;
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => setSelectedEmp(emp)}
                    className={`w-full text-left py-3.5 px-3 rounded-lg transition-colors flex items-center justify-between gap-3 ${
                      isSelected ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-900 truncate">{emp.fullName}</p>
                      <p className="text-xs text-slate-500 font-mono-nums truncate">
                        {emp.employeeCode} · {emp.department}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold capitalize shrink-0 ${
                        emp.verificationStatus === 'verified'
                          ? 'text-emerald-700'
                          : emp.verificationStatus === 'pending'
                            ? 'text-amber-700'
                            : emp.verificationStatus === 'rejected'
                              ? 'text-red-700'
                              : 'text-slate-500'
                      }`}
                    >
                      {emp.verificationStatus}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Inspector */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          {!selectedEmp ? (
            <div className="py-12 text-center text-slate-500">
              <Eye className="w-8 h-8 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium">Select an employee from the queue to inspect documents.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <p className="font-mono-nums text-xs font-semibold text-cobalt-700">
                    {selectedEmp.employeeCode} · {selectedEmp.branchLocation}
                  </p>
                  <h3 className="font-display text-xl font-bold text-navy-900">{selectedEmp.fullName}</h3>
                  <p className="text-sm text-slate-600">
                    {selectedEmp.designation} · {selectedEmp.department}
                  </p>
                </div>
                <span className="text-xs font-bold capitalize px-3 py-1.5 rounded-md bg-slate-100 text-navy-900">
                  Status: {selectedEmp.verificationStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <p className="text-xs font-semibold text-slate-700 mb-2">Official Portrait Photo</p>
                  {previewUrls.photo ? (
                    <img
                      src={previewUrls.photo}
                      alt={`${selectedEmp.fullName} uploaded portrait`}
                      className="w-full h-48 object-cover object-top rounded-lg border border-slate-200 bg-white"
                    />
                  ) : (
                    <div className="h-48 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
                      Not uploaded yet
                    </div>
                  )}
                </div>

                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Identity Proof {selectedEmp.idProofType ? `(${selectedEmp.idProofType} · •••• ${selectedEmp.idLastFour})` : ''}
                  </p>
                  {previewUrls.idProof ? (
                    previewUrls.idProofMime === 'application/pdf' ? (
                      <div className="h-48 rounded-lg border border-slate-200 bg-white flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <FileText className="w-8 h-8 text-cobalt-700" />
                        <p className="text-xs font-semibold text-navy-900">PDF Identity Proof Uploaded</p>
                        <a
                          href={previewUrls.idProof}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-cobalt-700 underline"
                        >
                          Open Document Preview
                        </a>
                      </div>
                    ) : (
                      <img
                        src={previewUrls.idProof}
                        alt={`${selectedEmp.fullName} identity proof`}
                        className="w-full h-48 object-contain rounded-lg border border-slate-200 bg-white"
                      />
                    )
                  ) : (
                    <div className="h-48 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
                      Not uploaded yet
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="hr-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Verification Note (shown to employee)
                </label>
                <input
                  id="hr-note"
                  type="text"
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Optional remark, e.g., Photo verified against ID proof."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={actionLoading || !selectedEmp.hasPhoto || !selectedEmp.hasIdProof}
                  onClick={() => handleDecision('verify')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 rounded-md transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Verify &amp; Issue Digital ID Card
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleDecision('reject')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-700 border border-red-200 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Request Resubmission
                </button>
              </div>
              {selectedEmp.verificationStatus === 'verified' && (
                <p className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  Verified on {selectedEmp.cardIssuedAt} · Digital ID Card unlocked in employee dashboard.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
