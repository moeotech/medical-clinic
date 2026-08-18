import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Header } from './components/common/Header';
import { Sidebar, ActiveTab } from './components/common/Sidebar';
import { TenantIsolationNotice } from './components/common/MedicalAlertBanner';

// Dashboard views
import { ClinicOwnerDashboard } from './components/dashboard/ClinicOwnerDashboard';
import { DoctorDashboard } from './components/dashboard/DoctorDashboard';
import { ReceptionDashboard } from './components/dashboard/ReceptionDashboard';
import { SuperAdminDashboard } from './components/dashboard/SuperAdminDashboard';

// Module components
import { PatientList } from './components/patients/PatientList';
import { PatientDetailView } from './components/patients/PatientDetailView';
import { PatientRegisterModal } from './components/patients/PatientRegisterModal';
import { ConsultationRoom } from './components/consultation/ConsultationRoom';
import { AppointmentCalendar } from './components/appointments/AppointmentCalendar';
import { LiveQueue } from './components/appointments/LiveQueue';
import { LabModule } from './components/laboratory/LabModule';
import { RadiologyModule } from './components/radiology/RadiologyModule';

import { Patient } from './types';
import { dbService } from './services/dbService';
import { formatJOD, formatDate } from './utils/formatters';
import { LivePatientJourneyModal } from './components/common/LivePatientJourneyModal';
import { PlayCircle } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentUser, currentClinic, activeBranchId, setActiveBranchId } = useAuth();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  // Selected patient for EMR view
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Active consultation patient
  const [consultationPatient, setConsultationPatient] = useState<Patient | null>(null);

  // New patient modal trigger from reception/dashboard
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Live Patient Journey Demo Modal for Ali Ahmed
  const [showAliAhmedJourney, setShowAliAhmedJourney] = useState(false);

  const handleStartConsultation = (patient: Patient) => {
    setConsultationPatient(patient);
  };

  // Billing dummy view data
  const invoices = dbService.getInvoices(currentClinic.id);
  const auditLogs = dbService.getAuditLogs(currentClinic.id);

  return (
    <div className="min-h-screen bg-[#fdf2e9] text-[#1a1512] flex flex-col font-sans">
      {/* SaaS Tenant Isolation Status Notice Header */}
      <TenantIsolationNotice clinicName={currentClinic.nameAr} />

      {/* Featured Live Patient Journey Interactive Banner */}
      <div className="bg-[#1F2937] text-white px-4 py-2 border-b border-[#374151] flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-2">
          <span className="neo-tag bg-[#F97316] text-white text-[10px] px-2 py-0.5">LIVE DEMO JOURNEY</span>
          <span className="font-bold">
            مثال حي شامل للمريض: <strong className="text-[#F97316]">علي أحمد العلي</strong> (من فتح الملف، المعاينة، الفحوصات، الفاتورة حتى الإجازة المرضية)
          </span>
        </div>
        <button
          onClick={() => setShowAliAhmedJourney(true)}
          className="bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold px-3.5 py-1 rounded-md flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
        >
          <PlayCircle className="w-3.5 h-3.5" />
          <span>بدء وتشغيل المسار الحي لعلي أحمد ⚡</span>
        </button>
      </div>

      {/* Main Single-Row Top Bar Contract Header */}
      <Header onSearchQuery={(q) => {
        setGlobalSearchQuery(q);
        if (q.trim()) setActiveTab('patients');
      }} />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left/Right Sidebar depending on LTR/RTL */}
        <Sidebar activeTab={activeTab} setActiveTab={(tab) => {
          setSelectedPatient(null);
          setActiveTab(tab);
        }} />

        {/* Dynamic Content View Container */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 p-6 overflow-y-auto max-w-[1600px] mx-auto w-full">
            {selectedPatient ? (
              <PatientDetailView
                patient={selectedPatient}
                onBack={() => setSelectedPatient(null)}
                onStartConsultation={handleStartConsultation}
              />
            ) : (
              <>
                {/* DASHBOARD ROUTER */}
                {activeTab === 'dashboard' && (
                  <>
                    {currentUser.role === 'super_admin' ? (
                      <SuperAdminDashboard />
                    ) : currentUser.role === 'doctor' ? (
                      <DoctorDashboard onStartConsultation={handleStartConsultation} />
                    ) : currentUser.role === 'receptionist' ? (
                      <ReceptionDashboard
                        setActiveTab={setActiveTab}
                        onNewPatientModal={() => setShowRegisterModal(true)}
                      />
                    ) : (
                      <ClinicOwnerDashboard
                        setActiveTab={setActiveTab}
                        onOpenConsultation={(patientId) => {
                          const pat = dbService.getPatients(currentClinic.id).find(p => p.id === patientId);
                          if (pat) setConsultationPatient(pat);
                        }}
                      />
                    )}
                  </>
                )}

                {/* PATIENTS LIST & EMR */}
                {activeTab === 'patients' && (
                  <PatientList
                    searchQuery={globalSearchQuery}
                    onSelectPatient={(patient) => setSelectedPatient(patient)}
                  />
                )}

                {/* APPOINTMENTS CALENDAR */}
                {activeTab === 'appointments' && <AppointmentCalendar />}

                {/* LIVE QUEUE WAITING ROOM */}
                {activeTab === 'waitingRoom' && (
                  <LiveQueue onStartConsultation={handleStartConsultation} />
                )}

                {/* CLINICAL CONSULTATIONS */}
                {activeTab === 'consultations' && (
                  <div className="space-y-6">
                    <div className="neo-card-lg p-6 bg-[#1a1512] text-white flex items-center justify-between">
                      <div>
                        <span className="neo-tag bg-[#ff4d00] text-white">PHYSICIAN DESK</span>
                        <h2 className="font-heading font-bold text-3xl uppercase tracking-tight text-white mt-1">
                          سجل المعاينات والاستشارات السريرية
                        </h2>
                        <p className="text-sm font-bold text-[#fdf2e9] mt-1">
                          اختر مريضاً لبدء معاينة SOAP وتوليد الوصفة الطبية
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('patients')}
                        className="neo-btn-primary px-4 py-2 text-xs font-bold whitespace-nowrap"
                      >
                        اختر مريضاً من السجل
                      </button>
                    </div>

                    <PatientList
                      onSelectPatient={(patient) => handleStartConsultation(patient)}
                    />
                  </div>
                )}

                {/* LABORATORY MODULE */}
                {activeTab === 'laboratory' && <LabModule />}

                {/* RADIOLOGY MODULE */}
                {activeTab === 'radiology' && <RadiologyModule />}

                {/* PRESCRIPTIONS & PHARMACY */}
                {activeTab === 'prescriptions' && (
                  <div className="space-y-6">
                    <div className="neo-card-lg p-6 bg-[#1a1512] text-white">
                      <span className="neo-tag bg-[#ff4d00] text-white">PHARMACY E-RX</span>
                      <h2 className="font-heading font-bold text-3xl uppercase tracking-tight text-white mt-1">
                        وصفات الأدوية الصادرة والمصروفة الإلكترونية
                      </h2>
                      <p className="text-sm font-bold text-[#fdf2e9] mt-1">
                        إدارة وتتبع صرف الأدوية في صيدلية العيادة
                      </p>
                    </div>
                    <PatientList onSelectPatient={(patient) => setSelectedPatient(patient)} />
                  </div>
                )}

                {/* FINANCIAL BILLING & INVOICES */}
                {activeTab === 'billing' && (
                  <div className="space-y-6">
                    <div className="neo-card p-6 flex items-center justify-between">
                      <div>
                        <span className="neo-tag">FINANCIAL MANAGEMENT</span>
                        <h2 className="font-heading font-bold text-3xl uppercase tracking-tight text-[#1a1512] mt-1">
                          فواتير الكشفية والخدمات الطبية (JOD)
                        </h2>
                        <p className="font-mono text-xs font-bold text-[#1a1512] mt-1">
                          تحصيل رسوم المعاينة وتغطية شركات التأمين الأردنية
                        </p>
                      </div>
                    </div>

                    <div className="neo-card overflow-hidden">
                      <table className="w-full text-xs text-right">
                        <thead className="bg-[#1a1512] text-[#fdf2e9] font-heading text-sm uppercase border-b-3 border-[#1a1512]">
                          <tr>
                            <th className="py-3 px-4 font-bold">رقم الفاتورة</th>
                            <th className="py-3 px-4 font-bold">اسم المريض</th>
                            <th className="py-3 px-4 font-bold">الإجمالي</th>
                            <th className="py-3 px-4 font-bold">تغطية التأمين</th>
                            <th className="py-3 px-4 font-bold">المبلغ المدفوع</th>
                            <th className="py-3 px-4 font-bold">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-[#1a1512]">
                          {invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-[#fdf2e9] font-semibold text-[#1a1512]">
                              <td className="py-3 px-4 font-mono font-bold text-[#ff4d00]">{inv.invoiceNumber}</td>
                              <td className="py-3 px-4 font-heading font-bold text-base text-[#1a1512]">{inv.patientNameAr}</td>
                              <td className="py-3 px-4 font-mono font-bold text-[#1a1512]">{formatJOD(inv.grandTotal, lang)}</td>
                              <td className="py-3 px-4 font-mono font-bold text-[#1a1512]">{formatJOD(inv.insuranceShare, lang)}</td>
                              <td className="py-3 px-4 font-mono font-bold text-[#1a1512]">{formatJOD(inv.paidAmount, lang)}</td>
                              <td className="py-3 px-4">
                                <span className="neo-tag-accent">
                                  {inv.status.toUpperCase()}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* INSURANCE & CLAIMS */}
                {activeTab === 'insurance' && (
                  <div className="neo-card p-8 space-y-4">
                    <span className="neo-tag">INSURANCE PORTAL</span>
                    <h2 className="font-heading font-bold text-4xl uppercase tracking-tight text-[#1a1512]">
                      إدارة موافقات ومطالبات شركات التأمين الأردنية
                    </h2>
                    <p className="font-semibold text-lg text-[#1a1512]">
                      الربط المباشر مع شبكة التأمين: NatHealth, GIG Jordan, Islamic Insurance, MedNet, GlobeMed.
                    </p>
                    <div className="p-5 bg-[#fdf2e9] border-2 border-[#1a1512] font-mono font-bold text-sm text-[#ff4d00]">
                      [STATUS: INSURANCE_INTEGRATION_ONLINE] جميع نماذج التغطية ونسب التحمل معتمدة آلياً بناءً على الشريحة.
                    </div>
                  </div>
                )}

                {/* EXPENSES */}
                {activeTab === 'expenses' && (
                  <div className="neo-card p-8 space-y-4">
                    <span className="neo-tag">ACCOUNTING // EXPENSES</span>
                    <h2 className="font-heading font-bold text-4xl uppercase tracking-tight text-[#1a1512]">
                      سجل مصروفات ومستلزمات العيادة التشغيلية
                    </h2>
                    <p className="font-semibold text-lg text-[#1a1512]">
                      متابعة المشتريات المستهلكة، المستلزمات الطبية، الكهرباء، والإيجار مع إصدار التقارير الضريبية.
                    </p>
                  </div>
                )}

                {/* REPORTS */}
                {activeTab === 'reports' && (
                  <div className="neo-card p-8 space-y-4">
                    <span className="neo-tag">ANALYTICS // METRICS</span>
                    <h2 className="font-heading font-bold text-4xl uppercase tracking-tight text-[#1a1512]">
                      التقارير الإحصائية والمالية والسريرية
                    </h2>
                    <p className="font-semibold text-lg text-[#1a1512]">
                      تقارير صافي الدخل، إجمالي المعاينات الطبية، وتوزيع كفاءة الأطباء والموافقات.
                    </p>
                  </div>
                )}

                {/* AUDIT LOGS */}
                {activeTab === 'auditLogs' && (
                  <div className="space-y-6">
                    <div className="neo-card p-6">
                      <span className="neo-tag">COMPLIANCE // AUDIT TRAIL</span>
                      <h2 className="font-heading font-bold text-3xl uppercase tracking-tight text-[#1a1512] mt-1">
                        سجلات الأمان والرقابة (Audit Trail)
                      </h2>
                      <p className="font-mono text-xs font-bold text-[#1a1512] mt-1">
                        تتبع جميع العمليات وتعديلات الملفات الطبية للتأكد من المعايير
                      </p>
                    </div>

                    <div className="neo-card overflow-hidden">
                      <div className="divide-y-2 divide-[#1a1512]">
                        {auditLogs.map((log) => (
                          <div key={log.id} className="p-4 text-xs font-semibold flex items-center justify-between bg-[#fdf2e9]">
                            <div>
                              <div className="font-heading font-bold text-base text-[#1a1512]">{log.action}</div>
                              <div className="font-mono text-xs text-[#1a1512] font-bold mt-0.5">
                                المستخدم: {log.userName} • IP: {log.ipAddress}
                              </div>
                            </div>
                            <span className="neo-tag bg-[#1a1512] text-white">{formatDate(log.timestamp, lang)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SETTINGS */}
                {activeTab === 'settings' && (
                  <div className="neo-card-lg p-8 space-y-6">
                    <span className="neo-label">CONFIG // SETTINGS</span>
                    <h2 className="font-heading font-bold text-5xl uppercase tracking-tight text-[#1a1512]">
                      إعدادات العيادة، الفروع والطاقم الطبي
                    </h2>
                    <p className="font-semibold text-xl text-[#1a1512] max-w-3xl">
                      تخصيص الهوية الرسمية للعيادة، الهواتف، العناوين وشعار الترويسة لضمان تجربة مهنية متكاملة.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                      <div className="bg-[#fdf2e9] border-2 border-[#1a1512] p-5 shadow-[4px_4px_0_#1a1512]">
                        <label className="font-mono text-xs font-bold text-[#ff4d00] block uppercase mb-2">الموقع والفرع النشط</label>
                        <select
                          value={activeBranchId}
                          onChange={(e) => setActiveBranchId(e.target.value)}
                          className="w-full bg-white border-2 border-[#1a1512] p-3 font-bold text-sm text-[#1a1512] outline-none cursor-pointer"
                        >
                          <option value="branch-abdali">مركز العبدلي الطبي الشامل - عمان</option>
                          <option value="branch-[#1a1512]isani">الفرع الرئيسي - الشميساني</option>
                        </select>
                      </div>

                      <div className="bg-[#fdf2e9] border-2 border-[#1a1512] p-5 shadow-[4px_4px_0_#1a1512]">
                        <label className="font-mono text-xs font-bold text-[#ff4d00] block uppercase mb-2">نوع النظام ووضع الأمان</label>
                        <select className="w-full bg-white border-2 border-[#1a1512] p-3 font-bold text-sm text-[#1a1512] outline-none cursor-pointer">
                          <option>وضع المشفر التفاعلي - ENCRYPTED_HYBRID</option>
                          <option>وضع الخدمة المحلية المباشرة</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUPER ADMIN */}
                {activeTab === 'superAdmin' && <SuperAdminDashboard />}
              </>
            )}
          </main>

          {/* Footer matching Neo-Brutalist design mockup */}
          <footer className="bg-[#1a1512] text-[#fdf2e9] px-8 py-3 flex items-center justify-between font-mono text-xs border-t-3 border-[#1a1512] shrink-0">
            <div>© JCLINIC JORDAN 2026 — ARCH_ROOT</div>
            <div className="hidden sm:flex items-center gap-6">
              <div>ADMIN: م. خالد السرطاوي</div>
              <div>NODE_01: AMMAN_JS</div>
            </div>
          </footer>
        </div>
      </div>

      {/* CONSULTATION ROOM MODAL */}
      {consultationPatient && (
        <ConsultationRoom
          patient={consultationPatient}
          onClose={() => setConsultationPatient(null)}
          onConsultationSaved={() => {
            setConsultationPatient(null);
          }}
        />
      )}

      {/* REGISTER PATIENT MODAL */}
      {showRegisterModal && (
        <PatientRegisterModal
          onClose={() => setShowRegisterModal(false)}
          onPatientSaved={(patient) => {
            setShowRegisterModal(false);
            setSelectedPatient(patient);
          }}
        />
      )}

      {/* LIVE PATIENT JOURNEY MODAL FOR ALI AHMED */}
      {showAliAhmedJourney && (
        <LivePatientJourneyModal
          onClose={() => setShowAliAhmedJourney(false)}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
