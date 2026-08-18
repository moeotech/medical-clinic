export type Language = 'ar' | 'en';

export type UserRole = 
  | 'super_admin'
  | 'clinic_owner'
  | 'branch_manager'
  | 'doctor'
  | 'nurse'
  | 'receptionist'
  | 'accountant'
  | 'lab_staff'
  | 'radiology_staff';

export interface User {
  id: string;
  clinicId: string;
  branchIds: string[];
  nameAr: string;
  nameEn: string;
  email: string;
  role: UserRole;
  phone: string;
  specialty?: string;
  subspecialty?: string;
  licenseNumber?: string;
  avatarUrl?: string;
  consultationFee?: number;
  signatureUrl?: string;
  active: boolean;
}

export interface Branch {
  id: string;
  clinicId: string;
  nameAr: string;
  nameEn: string;
  code: string;
  city: string;
  governorate: string; // Amman, Irbid, Zarqa, etc.
  address: string;
  phone: string;
  email: string;
  workingHours: string;
  active: boolean;
}

export interface Clinic {
  id: string;
  nameAr: string;
  nameEn: string;
  logoUrl?: string;
  taxNumber?: string;
  primaryPhone: string;
  email: string;
  subscriptionPlan: 'starter' | 'professional' | 'enterprise';
  subscriptionStatus: 'active' | 'trial' | 'expired';
  currency: 'JOD' | 'USD' | 'SAR';
  active: boolean;
}

export type IdentificationType = 'national_id' | 'passport' | 'foreign_id' | 'child_no_id' | 'other';

export interface Patient {
  id: string;
  clinicId: string;
  branchId: string;
  fileNumber: string; // e.g. JCL-2026-0012
  nameAr: string;
  nameEn: string;
  identificationType: IdentificationType;
  identificationNumber: string; // National ID (+962 10 digits) or Passport #
  dateOfBirth: string; // YYYY-MM-DD
  gender: 'male' | 'female';
  mobileNumber: string; // e.g. +962 7 9123 4567
  altPhone?: string;
  email?: string;
  governorate: string;
  city: string;
  address: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  occupation?: string;
  maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed';
  bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  allergies: AllergyItem[];
  chronicDiseases: string[];
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceMemberNumber?: string;
  insuranceCoveragePercent?: number;
  registrationDate: string;
  notes?: string;
  hasAllergyAlert?: boolean;
}

export interface AllergyItem {
  id: string;
  allergen: string;
  type: 'drug' | 'food' | 'environmental' | 'other';
  severity: 'mild' | 'moderate' | 'severe' | 'life_threatening';
  reaction: string;
  dateRecorded: string;
}

export type AppointmentStatus = 
  | 'scheduled'
  | 'confirmed'
  | 'checked_in'
  | 'waiting'
  | 'with_doctor'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type AppointmentType = 'new_patient' | 'follow_up' | 'consultation' | 'procedure' | 'check_up' | 'emergency';

export interface Appointment {
  id: string;
  clinicId: string;
  branchId: string;
  patientId: string;
  patientNameAr: string;
  patientNameEn: string;
  patientPhone: string;
  doctorId: string;
  doctorNameAr: string;
  doctorNameEn: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  type: AppointmentType;
  reason: string;
  status: AppointmentStatus;
  checkInTime?: string;
  notes?: string;
  fee?: number;
}

export interface QueueItem {
  id: string;
  clinicId: string;
  branchId: string;
  appointmentId: string;
  patientId: string;
  patientNameAr: string;
  patientNameEn: string;
  patientFileNumber: string;
  doctorId: string;
  doctorNameAr: string;
  queueNumber: number;
  checkInTime: string;
  status: 'waiting' | 'preparing' | 'with_doctor' | 'completed';
  vitalSignsRecorded: boolean;
}

export interface VitalSigns {
  bloodPressureSystolic?: number; // mmHg
  bloodPressureDiastolic?: number; // mmHg
  heartRate?: number; // bpm
  temperature?: number; // °C
  respiratoryRate?: number; // breaths/min
  oxygenSaturation?: number; // %
  weight?: number; // kg
  height?: number; // cm
  bmi?: number; // kg/m^2 auto calculated
  recordedAt: string;
  recordedBy: string;
}

export interface Diagnosis {
  id: string;
  code?: string; // ICD-10 e.g. I10, E11.9, J06.9
  titleAr: string;
  titleEn: string;
  type: 'primary' | 'secondary';
  status: 'active' | 'resolved' | 'chronic';
  notes?: string;
}

export interface PrescriptionItem {
  id: string;
  medicationName: string;
  activeIngredient?: string;
  strength: string; // e.g. 500mg
  dosage: string; // e.g. 1 tablet
  frequency: string; // e.g. Twice daily (كل 12 ساعة)
  duration: string; // e.g. 7 days
  route: string; // Oral, IV, Topical, Drops
  quantity: number;
  instructions: string; // Take after meals
}

export interface Prescription {
  id: string;
  clinicId: string;
  visitId: string;
  patientId: string;
  patientNameAr: string;
  doctorId: string;
  doctorNameAr: string;
  date: string;
  items: PrescriptionItem[];
  status: 'draft' | 'issued' | 'cancelled';
  notes?: string;
  version: number;
}

export interface Consultation {
  id: string;
  clinicId: string;
  branchId: string;
  patientId: string;
  doctorId: string;
  doctorNameAr: string;
  doctorNameEn: string;
  visitDate: string;
  chiefComplaint: string;
  symptoms: string[];
  vitalSigns?: VitalSigns;
  subjectiveNote?: string;
  objectiveNote?: string;
  assessmentNote?: string;
  planNote?: string;
  freeTextNote?: string;
  specialty: string;
  diagnoses: Diagnosis[];
  prescriptionId?: string;
  labOrderIds?: string[];
  radiologyOrderIds?: string[];
  followUpDate?: string;
  followUpReason?: string;
  status: 'in_progress' | 'completed';
}

export interface LabTest {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  category: string;
  referenceRange: string;
  unit: string;
  price: number;
}

export interface LabOrderItem {
  testId: string;
  testNameAr: string;
  testNameEn: string;
  resultValue?: string;
  unit?: string;
  referenceRange?: string;
  isAbnormal?: boolean;
  notes?: string;
}

export interface LabOrder {
  id: string;
  clinicId: string;
  branchId: string;
  patientId: string;
  patientNameAr: string;
  patientFileNumber: string;
  doctorId: string;
  doctorNameAr: string;
  visitId?: string;
  orderDate: string;
  tests: LabOrderItem[];
  status: 'requested' | 'sample_collected' | 'processing' | 'completed' | 'cancelled';
  technicianNotes?: string;
  completedAt?: string;
  reportAttachmentUrl?: string;
}

export interface RadiologyOrder {
  id: string;
  clinicId: string;
  branchId: string;
  patientId: string;
  patientNameAr: string;
  patientFileNumber: string;
  doctorId: string;
  doctorNameAr: string;
  visitId?: string;
  procedureType: 'X-Ray' | 'Ultrasound' | 'CT' | 'MRI' | 'Mammography' | 'Other';
  bodyPart: string;
  clinicalIndication: string;
  orderDate: string;
  status: 'requested' | 'scheduled' | 'completed' | 'cancelled';
  reportFindings?: string;
  reportImpression?: string;
  radiologistName?: string;
  completedAt?: string;
  attachmentUrls?: string[];
}

export interface ServiceItem {
  id: string;
  clinicId: string;
  code: string;
  nameAr: string;
  nameEn: string;
  category: string;
  price: number;
  durationMinutes: number;
  active: boolean;
}

export interface InvoiceItem {
  id: string;
  serviceId?: string;
  descriptionAr: string;
  descriptionEn: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  total: number;
}

export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'e_wallet';

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  date: string;
  referenceNumber?: string;
  receivedBy: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  clinicId: string;
  branchId: string;
  invoiceNumber: string; // e.g. INV-2026-0817
  patientId: string;
  patientNameAr: string;
  patientNameEn: string;
  patientFileNumber: string;
  doctorId?: string;
  doctorNameAr?: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  patientShare: number;
  insuranceShare: number;
  paidAmount: number;
  remainingAmount: number;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'cancelled' | 'insurance_pending';
  payments: Payment[];
  insuranceClaimId?: string;
  notes?: string;
}

export interface InsuranceCompany {
  id: string;
  clinicId: string;
  nameAr: string;
  nameEn: string;
  code: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  active: boolean;
}

export interface InsuranceClaim {
  id: string;
  clinicId: string;
  invoiceId: string;
  patientId: string;
  patientNameAr: string;
  insuranceCompanyId: string;
  insuranceCompanyName: string;
  policyNumber: string;
  claimAmount: number;
  approvedAmount?: number;
  submissionDate: string;
  status: 'draft' | 'submitted' | 'approved' | 'partially_approved' | 'rejected' | 'paid';
  rejectionReason?: string;
}

export interface Expense {
  id: string;
  clinicId: string;
  branchId: string;
  category: 'rent' | 'salaries' | 'utilities' | 'medical_supplies' | 'equipment' | 'marketing' | 'maintenance' | 'other';
  description: string;
  amount: number;
  currency: string;
  date: string;
  supplierName?: string;
  receiptNumber?: string;
  recordedBy: string;
}

export interface AuditLog {
  id: string;
  clinicId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entity: string;
  entityId: string;
  timestamp: string;
  ipAddress?: string;
  details?: string;
}

export interface DocumentAttachment {
  id: string;
  clinicId: string;
  patientId: string;
  fileName: string;
  fileType: 'pdf' | 'image' | 'lab_report' | 'radiology_scan' | 'referral' | 'other';
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  description: string;
  url: string;
}

export interface MedicalCertificate {
  id: string;
  clinicId: string;
  patientId: string;
  patientNameAr: string;
  patientNameEn: string;
  nationalId: string;
  doctorId: string;
  doctorNameAr: string;
  doctorNameEn: string;
  type: 'sick_leave' | 'medical_report' | 'referral_letter' | 'fitness_certificate';
  issueDate: string;
  startDate?: string;
  endDate?: string;
  daysOfRest?: number;
  diagnosisSummary: string;
  recommendations: string;
  certificateNumber: string;
}

export interface SpecialtyTemplate {
  specialtyKey: string;
  titleAr: string;
  titleEn: string;
  chiefComplaintSuggestionsAr: string[];
  chiefComplaintSuggestionsEn: string[];
  symptomSuggestionsAr: string[];
  symptomSuggestionsEn: string[];
  examinationChecklistAr: string[];
  examinationChecklistEn: string[];
}
