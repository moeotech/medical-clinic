import {
  Clinic,
  Branch,
  User,
  Patient,
  Appointment,
  QueueItem,
  Consultation,
  Prescription,
  LabOrder,
  RadiologyOrder,
  Invoice,
  Payment,
  InsuranceCompany,
  Expense,
  AuditLog,
  ServiceItem,
  VitalSigns,
  LabTest
} from '../types';

import {
  INITIAL_CLINICS,
  INITIAL_BRANCHES,
  INITIAL_USERS,
  INITIAL_PATIENTS,
  INITIAL_SERVICES,
  INITIAL_LAB_TESTS,
  INITIAL_INSURANCE_COMPANIES,
  INITIAL_APPOINTMENTS,
  INITIAL_QUEUES,
  INITIAL_INVOICES,
  INITIAL_EXPENSES,
  INITIAL_AUDIT_LOGS
} from './mockData';

const STORAGE_KEYS = {
  CLINICS: 'jclinic_clinics_v1',
  BRANCHES: 'jclinic_branches_v1',
  USERS: 'jclinic_users_v1',
  PATIENTS: 'jclinic_patients_v1',
  SERVICES: 'jclinic_services_v1',
  LAB_TESTS: 'jclinic_lab_tests_v1',
  INSURANCE: 'jclinic_insurance_v1',
  APPOINTMENTS: 'jclinic_appointments_v1',
  QUEUES: 'jclinic_queues_v1',
  CONSULTATIONS: 'jclinic_consultations_v1',
  PRESCRIPTIONS: 'jclinic_prescriptions_v1',
  LAB_ORDERS: 'jclinic_lab_orders_v1',
  RADIOLOGY_ORDERS: 'jclinic_radiology_orders_v1',
  INVOICES: 'jclinic_invoices_v1',
  EXPENSES: 'jclinic_expenses_v1',
  AUDIT_LOGS: 'jclinic_audit_logs_v1',
};

class DBService {
  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.warn(`LocalStorage read error for ${key}:`, e);
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`LocalStorage write error for ${key}:`, e);
    }
  }

  constructor() {
    this.initializeDefaults();
  }

  public initializeDefaults(forceReset: boolean = false) {
    if (forceReset || !localStorage.getItem(STORAGE_KEYS.CLINICS)) {
      this.setItem(STORAGE_KEYS.CLINICS, INITIAL_CLINICS);
      this.setItem(STORAGE_KEYS.BRANCHES, INITIAL_BRANCHES);
      this.setItem(STORAGE_KEYS.USERS, INITIAL_USERS);
      this.setItem(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS);
      this.setItem(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
      this.setItem(STORAGE_KEYS.LAB_TESTS, INITIAL_LAB_TESTS);
      this.setItem(STORAGE_KEYS.INSURANCE, INITIAL_INSURANCE_COMPANIES);
      this.setItem(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS);
      this.setItem(STORAGE_KEYS.QUEUES, INITIAL_QUEUES);
      this.setItem(STORAGE_KEYS.CONSULTATIONS, []);
      this.setItem(STORAGE_KEYS.PRESCRIPTIONS, []);
      this.setItem(STORAGE_KEYS.LAB_ORDERS, []);
      this.setItem(STORAGE_KEYS.RADIOLOGY_ORDERS, []);
      this.setItem(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
      this.setItem(STORAGE_KEYS.EXPENSES, INITIAL_EXPENSES);
      this.setItem(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
    }
  }

  // --- AUDIT LOGS ---
  public logAction(
    clinicId: string,
    user: User,
    action: string,
    entity: string,
    entityId: string,
    details?: string
  ): void {
    const logs = this.getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      clinicId,
      userId: user.id,
      userName: user.nameAr || user.nameEn,
      userRole: user.role,
      action,
      entity,
      entityId,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      ipAddress: '192.168.1.100',
      details,
    };
    logs.unshift(newLog);
    this.setItem(STORAGE_KEYS.AUDIT_LOGS, logs.slice(0, 500)); // Keep last 500
  }

  public getAuditLogs(clinicId: string): AuditLog[] {
    const logs = this.getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    if (clinicId === 'system') return logs;
    return logs.filter((l) => l.clinicId === clinicId);
  }

  // --- CLINICS & TENANTS ---
  public getClinics(): Clinic[] {
    return this.getItem<Clinic[]>(STORAGE_KEYS.CLINICS, INITIAL_CLINICS);
  }

  public getClinicById(id: string): Clinic | undefined {
    return this.getClinics().find((c) => c.id === id);
  }

  public createClinicAndOwner(
    params: {
      clinicNameAr: string;
      clinicNameEn: string;
      primaryPhone: string;
      email: string;
      subscriptionPlan: 'starter' | 'professional' | 'enterprise';
      governorate: string;
      city: string;
      ownerNameAr: string;
      ownerNameEn: string;
      ownerEmail: string;
      ownerPhone: string;
      specialty?: string;
    },
    currentUser: User
  ): { clinic: Clinic; owner: User; branch: Branch } {
    const clinics = this.getItem<Clinic[]>(STORAGE_KEYS.CLINICS, INITIAL_CLINICS);
    const branches = this.getItem<Branch[]>(STORAGE_KEYS.BRANCHES, INITIAL_BRANCHES);
    const users = this.getItem<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);

    const newClinicId = `clinic-${Date.now().toString(36)}`;
    const newBranchId = `branch-${Date.now().toString(36)}`;
    const newOwnerId = `usr-${Date.now().toString(36)}`;

    const newClinic: Clinic = {
      id: newClinicId,
      nameAr: params.clinicNameAr,
      nameEn: params.clinicNameEn || params.clinicNameAr,
      primaryPhone: params.primaryPhone,
      email: params.email,
      subscriptionPlan: params.subscriptionPlan,
      subscriptionStatus: 'active',
      currency: 'JOD',
      active: true,
    };

    const newBranch: Branch = {
      id: newBranchId,
      clinicId: newClinicId,
      nameAr: `الفرع الرئيسي - ${params.city || params.governorate}`,
      nameEn: `Main Branch - ${params.city || params.governorate}`,
      code: 'MAIN',
      city: params.city || 'عمان',
      governorate: params.governorate || 'عمان',
      address: `${params.city} - الشارع الرئيسي`,
      phone: params.primaryPhone,
      email: params.email,
      workingHours: '08:00 AM - 08:00 PM',
      active: true,
    };

    const newOwner: User = {
      id: newOwnerId,
      clinicId: newClinicId,
      branchIds: [newBranchId],
      nameAr: params.ownerNameAr,
      nameEn: params.ownerNameEn || params.ownerNameAr,
      email: params.ownerEmail,
      role: 'clinic_owner',
      phone: params.ownerPhone,
      specialty: params.specialty || 'المدير الطبي والمالك',
      licenseNumber: `MOH-JO-${Math.floor(10000 + Math.random() * 90000)}`,
      active: true,
    };

    clinics.push(newClinic);
    branches.push(newBranch);
    users.push(newOwner);

    this.setItem(STORAGE_KEYS.CLINICS, clinics);
    this.setItem(STORAGE_KEYS.BRANCHES, branches);
    this.setItem(STORAGE_KEYS.USERS, users);

    this.logAction(
      'system',
      currentUser,
      'إنشاء عيادة جديدة وتعيين مالك العيادة',
      'Clinic',
      newClinicId,
      `العيادة: ${newClinic.nameAr} | المالك: ${newOwner.nameAr} (${newOwner.email})`
    );

    return { clinic: newClinic, owner: newOwner, branch: newBranch };
  }

  public getBranches(clinicId: string): Branch[] {
    const branches = this.getItem<Branch[]>(STORAGE_KEYS.BRANCHES, INITIAL_BRANCHES);
    if (clinicId === 'system') return branches;
    return branches.filter((b) => b.clinicId === clinicId);
  }

  // --- USERS ---
  public getUsers(clinicId: string): User[] {
    const users = this.getItem<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    if (clinicId === 'system') return users;
    return users.filter((u) => u.clinicId === clinicId || u.clinicId === 'system');
  }

  public getDoctors(clinicId: string): User[] {
    return this.getUsers(clinicId).filter((u) => u.role === 'doctor' || u.role === 'clinic_owner');
  }

  // --- PATIENTS ---
  public getPatients(clinicId: string, branchId?: string): Patient[] {
    const patients = this.getItem<Patient[]>(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS);
    let filtered = patients.filter((p) => p.clinicId === clinicId);
    if (branchId && branchId !== 'all') {
      filtered = filtered.filter((p) => p.branchId === branchId);
    }
    return filtered;
  }

  public getPatientById(id: string, clinicId: string): Patient | undefined {
    const patient = this.getPatients(clinicId).find((p) => p.id === id);
    return patient;
  }

  public checkDuplicatePatient(
    nationalId: string,
    mobileNumber: string,
    clinicId: string,
    excludePatientId?: string
  ): Patient | undefined {
    const patients = this.getPatients(clinicId);
    const cleanNational = nationalId.trim().toLowerCase();
    const cleanMobile = mobileNumber.replace(/\D/g, '');

    return patients.find((p) => {
      if (excludePatientId && p.id === excludePatientId) return false;
      const pNational = (p.identificationNumber || '').trim().toLowerCase();
      const pMobile = (p.mobileNumber || '').replace(/\D/g, '');
      return (cleanNational && pNational === cleanNational) || (cleanMobile && pMobile && pMobile === cleanMobile);
    });
  }

  public createPatient(patientData: Omit<Patient, 'id' | 'fileNumber' | 'registrationDate'>, currentUser: User): Patient {
    const patients = this.getItem<Patient[]>(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS);
    const count = patients.length + 1;
    const year = new Date().getFullYear();
    const fileNumber = `JCL-${year}-${String(count).padStart(4, '0')}`;

    const newPatient: Patient = {
      ...patientData,
      id: `pat-${Date.now()}`,
      fileNumber,
      registrationDate: new Date().toISOString().split('T')[0],
      hasAllergyAlert: patientData.allergies && patientData.allergies.length > 0,
    };

    patients.unshift(newPatient);
    this.setItem(STORAGE_KEYS.PATIENTS, patients);

    this.logAction(
      patientData.clinicId,
      currentUser,
      'إضافة ملف مريض جديد',
      'Patient',
      newPatient.id,
      `اسم المريض: ${newPatient.nameAr} - رقم الملف: ${fileNumber}`
    );

    return newPatient;
  }

  public updatePatient(id: string, patientData: Partial<Patient>, currentUser: User): Patient | undefined {
    const patients = this.getItem<Patient[]>(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS);
    const index = patients.findIndex((p) => p.id === id && p.clinicId === currentUser.clinicId);
    if (index === -1) return undefined;

    const updated = {
      ...patients[index],
      ...patientData,
      hasAllergyAlert: (patientData.allergies || patients[index].allergies || []).length > 0,
    };

    patients[index] = updated;
    this.setItem(STORAGE_KEYS.PATIENTS, patients);

    this.logAction(
      currentUser.clinicId,
      currentUser,
      'تحديث بيانات مريض',
      'Patient',
      id,
      `تعديل ملف المريض: ${updated.nameAr}`
    );

    return updated;
  }

  // --- APPOINTMENTS & QUEUE ---
  public getAppointments(clinicId: string, branchId?: string, date?: string, doctorId?: string): Appointment[] {
    const apts = this.getItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS);
    let filtered = apts.filter((a) => a.clinicId === clinicId);
    if (branchId && branchId !== 'all') filtered = filtered.filter((a) => a.branchId === branchId);
    if (date) filtered = filtered.filter((a) => a.date === date);
    if (doctorId && doctorId !== 'all') filtered = filtered.filter((a) => a.doctorId === doctorId);
    return filtered;
  }

  public createAppointment(data: Omit<Appointment, 'id'>, currentUser: User): Appointment {
    const apts = this.getItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS);
    const newApt: Appointment = {
      ...data,
      id: `apt-${Date.now()}`,
    };
    apts.unshift(newApt);
    this.setItem(STORAGE_KEYS.APPOINTMENTS, apts);

    this.logAction(
      data.clinicId,
      currentUser,
      'حجز موعد طبي',
      'Appointment',
      newApt.id,
      `المريض: ${data.patientNameAr} - الطبيب: ${data.doctorNameAr} - التاريخ: ${data.date} ${data.startTime}`
    );

    return newApt;
  }

  public updateAppointmentStatus(
    id: string,
    status: Appointment['status'],
    currentUser: User
  ): Appointment | undefined {
    const apts = this.getItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS);
    const index = apts.findIndex((a) => a.id === id && a.clinicId === currentUser.clinicId);
    if (index === -1) return undefined;

    apts[index].status = status;
    if (status === 'checked_in') {
      apts[index].checkInTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      this.addToQueue(apts[index], currentUser);
    }

    this.setItem(STORAGE_KEYS.APPOINTMENTS, apts);
    return apts[index];
  }

  // --- QUEUE ---
  public getQueue(clinicId: string, branchId?: string): QueueItem[] {
    const queue = this.getItem<QueueItem[]>(STORAGE_KEYS.QUEUES, INITIAL_QUEUES);
    let filtered = queue.filter((q) => q.clinicId === clinicId);
    if (branchId && branchId !== 'all') filtered = filtered.filter((q) => q.branchId === branchId);
    return filtered;
  }

  public addToQueue(apt: Appointment, currentUser: User): QueueItem {
    const queue = this.getItem<QueueItem[]>(STORAGE_KEYS.QUEUES, INITIAL_QUEUES);
    const existing = queue.find((q) => q.appointmentId === apt.id);
    if (existing) return existing;

    const patient = this.getPatientById(apt.patientId, apt.clinicId);
    const queueNum = queue.filter((q) => q.branchId === apt.branchId && q.status !== 'completed').length + 1;

    const newQueueItem: QueueItem = {
      id: `q-${Date.now()}`,
      clinicId: apt.clinicId,
      branchId: apt.branchId,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientNameAr: apt.patientNameAr,
      patientNameEn: apt.patientNameEn,
      patientFileNumber: patient?.fileNumber || 'JCL-2026-0000',
      doctorId: apt.doctorId,
      doctorNameAr: apt.doctorNameAr,
      queueNumber: queueNum,
      checkInTime: apt.checkInTime || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'waiting',
      vitalSignsRecorded: false,
    };

    queue.push(newQueueItem);
    this.setItem(STORAGE_KEYS.QUEUES, queue);
    return newQueueItem;
  }

  public updateQueueStatus(id: string, status: QueueItem['status'], currentUser: User): QueueItem | undefined {
    const queue = this.getItem<QueueItem[]>(STORAGE_KEYS.QUEUES, INITIAL_QUEUES);
    const index = queue.findIndex((q) => q.id === id && q.clinicId === currentUser.clinicId);
    if (index === -1) return undefined;

    queue[index].status = status;
    this.setItem(STORAGE_KEYS.QUEUES, queue);
    return queue[index];
  }

  // --- CONSULTATIONS & MEDICAL RECORDS ---
  public getConsultations(clinicId: string, patientId?: string): Consultation[] {
    const items = this.getItem<Consultation[]>(STORAGE_KEYS.CONSULTATIONS, []);
    let filtered = items.filter((c) => c.clinicId === clinicId);
    if (patientId) filtered = filtered.filter((c) => c.patientId === patientId);
    return filtered;
  }

  public saveConsultation(consultationData: Omit<Consultation, 'id'>, currentUser: User): Consultation {
    const items = this.getItem<Consultation[]>(STORAGE_KEYS.CONSULTATIONS, []);
    const newConsultation: Consultation = {
      ...consultationData,
      id: `cons-${Date.now()}`,
    };

    items.unshift(newConsultation);
    this.setItem(STORAGE_KEYS.CONSULTATIONS, items);

    // Update Queue status to completed
    const queue = this.getQueue(consultationData.clinicId);
    const qItem = queue.find((q) => q.patientId === consultationData.patientId && q.status !== 'completed');
    if (qItem) {
      this.updateQueueStatus(qItem.id, 'completed', currentUser);
    }

    this.logAction(
      consultationData.clinicId,
      currentUser,
      'إكمال معاينة واستشارة طبية',
      'Consultation',
      newConsultation.id,
      `الطبيب: ${currentUser.nameAr} - المريض ID: ${consultationData.patientId}`
    );

    return newConsultation;
  }

  // --- PRESCRIPTIONS ---
  public getPrescriptions(clinicId: string, patientId?: string): Prescription[] {
    const items = this.getItem<Prescription[]>(STORAGE_KEYS.PRESCRIPTIONS, []);
    let filtered = items.filter((p) => p.clinicId === clinicId);
    if (patientId) filtered = filtered.filter((p) => p.patientId === patientId);
    return filtered;
  }

  public savePrescription(data: Omit<Prescription, 'id' | 'version'>, currentUser: User): Prescription {
    const items = this.getItem<Prescription[]>(STORAGE_KEYS.PRESCRIPTIONS, []);
    const newRx: Prescription = {
      ...data,
      id: `rx-${Date.now()}`,
      version: 1,
    };
    items.unshift(newRx);
    this.setItem(STORAGE_KEYS.PRESCRIPTIONS, items);

    this.logAction(
      data.clinicId,
      currentUser,
      'إصدار وصفة طبية إلكترونية',
      'Prescription',
      newRx.id,
      `المريض: ${data.patientNameAr} - عدد الأدوية: ${data.items.length}`
    );

    return newRx;
  }

  // --- LAB ORDERS ---
  public getLabOrders(clinicId: string, patientId?: string): LabOrder[] {
    const items = this.getItem<LabOrder[]>(STORAGE_KEYS.LAB_ORDERS, []);
    let filtered = items.filter((l) => l.clinicId === clinicId);
    if (patientId) filtered = filtered.filter((l) => l.patientId === patientId);
    return filtered;
  }

  public createLabOrder(data: Omit<LabOrder, 'id' | 'status'>, currentUser: User): LabOrder {
    const items = this.getItem<LabOrder[]>(STORAGE_KEYS.LAB_ORDERS, []);
    const newOrder: LabOrder = {
      ...data,
      id: `lab-${Date.now()}`,
      status: 'requested',
    };
    items.unshift(newOrder);
    this.setItem(STORAGE_KEYS.LAB_ORDERS, items);

    this.logAction(
      data.clinicId,
      currentUser,
      'إنشاء طلب تحاليل مخبرية',
      'LabOrder',
      newOrder.id,
      `المريض: ${data.patientNameAr}`
    );

    return newOrder;
  }

  public updateLabOrderResults(
    orderId: string,
    tests: LabOrder['tests'],
    notes: string,
    currentUser: User
  ): LabOrder | undefined {
    const items = this.getItem<LabOrder[]>(STORAGE_KEYS.LAB_ORDERS, []);
    const index = items.findIndex((l) => l.id === orderId && l.clinicId === currentUser.clinicId);
    if (index === -1) return undefined;

    items[index].tests = tests;
    items[index].technicianNotes = notes;
    items[index].status = 'completed';
    items[index].completedAt = new Date().toISOString();

    this.setItem(STORAGE_KEYS.LAB_ORDERS, items);

    this.logAction(
      currentUser.clinicId,
      currentUser,
      'إدخال نتائج التحاليل المخبرية',
      'LabOrder',
      orderId,
      `تم اعتماد نتائج التحاليل لمصادقة الفني: ${currentUser.nameAr}`
    );

    return items[index];
  }

  // --- RADIOLOGY ORDERS ---
  public getRadiologyOrders(clinicId: string, patientId?: string): RadiologyOrder[] {
    const items = this.getItem<RadiologyOrder[]>(STORAGE_KEYS.RADIOLOGY_ORDERS, []);
    let filtered = items.filter((r) => r.clinicId === clinicId);
    if (patientId) filtered = filtered.filter((r) => r.patientId === patientId);
    return filtered;
  }

  public createRadiologyOrder(data: Omit<RadiologyOrder, 'id' | 'status'>, currentUser: User): RadiologyOrder {
    const items = this.getItem<RadiologyOrder[]>(STORAGE_KEYS.RADIOLOGY_ORDERS, []);
    const newOrder: RadiologyOrder = {
      ...data,
      id: `rad-${Date.now()}`,
      status: 'requested',
    };
    items.unshift(newOrder);
    this.setItem(STORAGE_KEYS.RADIOLOGY_ORDERS, items);

    this.logAction(
      data.clinicId,
      currentUser,
      'إنشاء طلب أشعة وتصوير طبية',
      'RadiologyOrder',
      newOrder.id,
      `نوع الفحص: ${data.procedureType} - المريض: ${data.patientNameAr}`
    );

    return newOrder;
  }

  public updateRadiologyReport(
    orderId: string,
    findings: string,
    impression: string,
    currentUser: User
  ): RadiologyOrder | undefined {
    const items = this.getItem<RadiologyOrder[]>(STORAGE_KEYS.RADIOLOGY_ORDERS, []);
    const index = items.findIndex((r) => r.id === orderId && r.clinicId === currentUser.clinicId);
    if (index === -1) return undefined;

    items[index].reportFindings = findings;
    items[index].reportImpression = impression;
    items[index].radiologistName = currentUser.nameAr;
    items[index].status = 'completed';
    items[index].completedAt = new Date().toISOString();

    this.setItem(STORAGE_KEYS.RADIOLOGY_ORDERS, items);
    return items[index];
  }

  // --- INVOICES & BILLING ---
  public getInvoices(clinicId: string, patientId?: string): Invoice[] {
    const items = this.getItem<Invoice[]>(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    let filtered = items.filter((inv) => inv.clinicId === clinicId);
    if (patientId) filtered = filtered.filter((inv) => inv.patientId === patientId);
    return filtered;
  }

  public createInvoice(data: Omit<Invoice, 'id' | 'invoiceNumber'>, currentUser: User): Invoice {
    const items = this.getItem<Invoice[]>(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    const count = items.length + 1;
    const invNum = `INV-2026-${String(count).padStart(4, '0')}`;

    const newInv: Invoice = {
      ...data,
      id: `inv-${Date.now()}`,
      invoiceNumber: invNum,
    };

    items.unshift(newInv);
    this.setItem(STORAGE_KEYS.INVOICES, items);

    this.logAction(
      data.clinicId,
      currentUser,
      'إنشاء فاتورة خدمات جديدة',
      'Invoice',
      newInv.id,
      `رقم الفاتورة: ${invNum} - المجموع: ${newInv.grandTotal} د.أ`
    );

    return newInv;
  }

  public addPayment(payment: Omit<Payment, 'id'>, currentUser: User): Invoice | undefined {
    const invoices = this.getItem<Invoice[]>(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    const index = invoices.findIndex((inv) => inv.id === payment.invoiceId && inv.clinicId === currentUser.clinicId);
    if (index === -1) return undefined;

    const inv = invoices[index];
    const newPayment: Payment = {
      ...payment,
      id: `pay-${Date.now()}`,
    };

    inv.payments.push(newPayment);
    inv.paidAmount += payment.amount;
    inv.remainingAmount = Math.max(0, inv.patientShare - inv.paidAmount);

    if (inv.remainingAmount === 0) {
      inv.status = 'paid';
    } else {
      inv.status = 'partially_paid';
    }

    invoices[index] = inv;
    this.setItem(STORAGE_KEYS.INVOICES, invoices);

    this.logAction(
      currentUser.clinicId,
      currentUser,
      'تسجيل دفعة مالية جديدة',
      'Payment',
      newPayment.id,
      `الفاتورة: ${inv.invoiceNumber} - المبلغ: ${payment.amount} د.أ`
    );

    return inv;
  }

  // --- EXPENSES ---
  public getExpenses(clinicId: string): Expense[] {
    const items = this.getItem<Expense[]>(STORAGE_KEYS.EXPENSES, INITIAL_EXPENSES);
    return items.filter((e) => e.clinicId === clinicId);
  }

  public addExpense(data: Omit<Expense, 'id'>, currentUser: User): Expense {
    const items = this.getItem<Expense[]>(STORAGE_KEYS.EXPENSES, INITIAL_EXPENSES);
    const newExpense: Expense = {
      ...data,
      id: `exp-${Date.now()}`,
    };
    items.unshift(newExpense);
    this.setItem(STORAGE_KEYS.EXPENSES, items);

    this.logAction(
      data.clinicId,
      currentUser,
      'تسجيل مصروفات عيادة',
      'Expense',
      newExpense.id,
      `الفئة: ${data.category} - المبلغ: ${data.amount} د.أ`
    );

    return newExpense;
  }

  // --- SERVICES & LAB TEST CATALOG ---
  public getServices(clinicId: string): ServiceItem[] {
    const items = this.getItem<ServiceItem[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    return items.filter((s) => s.clinicId === clinicId);
  }

  public getLabTests(): LabTest[] {
    return this.getItem<LabTest[]>(STORAGE_KEYS.LAB_TESTS, INITIAL_LAB_TESTS);
  }

  public getInsuranceCompanies(clinicId: string): InsuranceCompany[] {
    const items = this.getItem<InsuranceCompany[]>(STORAGE_KEYS.INSURANCE, INITIAL_INSURANCE_COMPANIES);
    return items.filter((ins) => ins.clinicId === clinicId);
  }
}

export const dbService = new DBService();
