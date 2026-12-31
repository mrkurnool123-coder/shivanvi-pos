export type VerificationStatus = 'incomplete' | 'pending' | 'verified' | 'rejected';

export interface EmployeeProfile {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  branchLocation: string;
  bloodGroup: string;
  emergencyContact: string;
  idProofType: string;
  idLastFour: string;
  hasPhoto: boolean;
  photoMimeType: string | null;
  photoUploadedAt: string | null;
  hasIdProof: boolean;
  idProofMimeType: string | null;
  idProofUploadedAt: string | null;
  verificationStatus: VerificationStatus;
  reviewNote: string;
  submittedForVerificationAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  cardIssuedAt: string | null;
  cardValidThru: string | null;
  cardSignature: string | null;
  createdAt: string;
}

export const PORTAL_DEPARTMENTS = [
  'Engineering',
  'Product & Design',
  'Hospitality Success',
  'Marketing & Growth',
  'Operations & Support',
  'Finance & HR',
];

export const PORTAL_PROOF_TYPES = [
  'Aadhaar Card',
  'PAN Card',
  'Passport',
  'Driving License',
  'Voter ID',
];

export const PORTAL_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
