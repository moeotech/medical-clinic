import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { aiService } from '../../services/aiService';
import { Patient, Prescription, Invoice, MedicalCertificate } from '../../types';
import { AllergyAlertBanner } from '../common/MedicalAlertBanner';
import { PrintableDocument } from '../common/PrintableDocument';
import {
  Activity,
  FileText,
  Clock,
  Pill,
  TestTube,
  FileCheck,
  Receipt,
  Sparkles,
  Printer,
  ChevronRight,
  Stethoscope
} from 'lucide-react';
import { formatDate, formatJOD, calculateAge } from '../../utils/formatters';

interface PatientDetailViewProps {
  patient: Patient;
  onBack: () => void;
  onStartConsultation: (patient: Patient) => void;
}

export const PatientDetailView: React.FC<PatientDetailViewProps> = ({
  patient: initialPatient,
  onBack,
  onStartConsultation,
}) => {
  const { currentClinic, currentUser } = useAuth();
  const { lang, t } = useLanguage();

  const [patient, setPatient] = useState<Patient>(initialPatient);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'visits' | 'history' | 'prescriptions' | 'lab' | 'radiology' | 'documents' | 'financial'
  >('overview');

  // AI Summary State
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Printable Document Modal State
  const [printableModal, setPrintableModal] = useState<{
    type: 'prescription' | 'invoice' | 'certificate';
    prescription?: Prescription;
    invoice?: Invoice;
    certificate?: MedicalCertificate;
  } | null>(null);

  // Load patient clinical records
  const consultations = dbService.getConsultations(currentClinic.id, patient.id);
  const prescriptions = dbService.getPrescriptions(currentClinic.id, patient.id);
  const labOrders = dbService.getLabOrders(currentClinic.id, patient.id);
  const radiologyOrders = dbService.getRadiologyOrders(currentClinic.id, patient.id);
  const invoices = dbService.getInvoices(currentClinic.id, patient.id);

  const handleGenerateAiSummary = async () => {
    setIsGeneratingAi(true);
    const summary = await aiService.generateClinicalSummary(
      patient,
      consultations,
      labOrders,
      radiologyOrders,
      lang
    );
    setAiSummary(summary);
    setIsGeneratingAi(false);
  };

  const handleIssueCertificate = () => {
    const cert: MedicalCertificate = {
      id: `cert-${Date.now()}`,
      clinicId: currentClinic.id,
      patientId: patient.id,
      patientNameAr: patient.nameAr,
      patientNameEn: patient.nameEn,
      nationalId: patient.identificationNumber,
      doctorId: currentUser.id,
      doctorNameAr: currentUser.nameAr,
      doctorNameEn: currentUser.nameEn,
      type: 'sick_leave',
      issueDate: new Date().toISOString().split('T')[0],
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString().split('T')[0],
      daysOfRest: 3,
      diagnosisSummary: 'حالة التهاب مجاري تنفسية علوية حاد مع صداع وارتفاع حرارة',
      recommendations: 'الراحة التامة والتزام العلاج والإنعاش بالسائل',
      certificateNumber: `MED-SL-${Date.now().toString().slice(-6)}`,
    };

    setPrintableModal({
      type: 'certificate',
      certificate: cert,
    });
  };

  return (
    <div className="space-y-4">
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs font-semibold text-[#111111] bg-white px-3 py-1.5 border border-[#EEEEEE] hover:bg-[#F9F9F9] transition-colors"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="whitespace-nowrap">العودة إلى سجل المرضى</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onStartConsultation(patient)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#111111] hover:bg-[#222222] text-white font-medium text-xs transition-colors whitespace-nowrap"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">+ بدء معاينة واستشارة جديدة</span>
          </button>
          <button
            onClick={handleIssueCertificate}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-[#EEEEEE] hover:bg-[#F9F9F9] text-[#111111] font-medium text-xs whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#888888]" />
            <span className="whitespace-nowrap">إصدار تقرير إجازة مرضية</span>
          </button>
        </div>
      </div>

      {/* PROMINENT ALLERGY WARNING BANNER */}
      {patient.hasAllergyAlert && (
        <AllergyAlertBanner allergies={patient.allergies} />
      )}

      {/* Patient Header Card */}
      <div className="bg-white p-5 border border-[#EEEEEE] relative">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#111111] text-white font-mono font-bold text-lg flex items-center justify-center shrink-0">
              {patient.bloodType || 'A+'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-[#111111] tracking-tight">{patient.nameAr}</h2>
                <span className="font-mono text-xs font-semibold text-[#111111] bg-[#F9F9F9] px-2 py-0.5 border border-[#EEEEEE]">
                  {patient.fileNumber}
                </span>
              </div>
              <p className="text-xs text-[#888888] font-mono mt-0.5">
                الرقم الوطني: {patient.identificationNumber || 'غير محدد'} • الهاتف: {patient.mobileNumber} • العمر: {calculateAge(patient.dateOfBirth, lang)}
              </p>

              {/* Chronic conditions pills */}
              {patient.chronicDiseases.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#AAAAAA] font-semibold">الأمراض المزمنة:</span>
                  {patient.chronicDiseases.map((c, i) => (
                    <span key={i} className="text-[10px] font-medium px-2 py-0.5 bg-[#F9F9F9] text-[#111111] border border-[#EEEEEE]">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="text-right text-xs bg-[#F9F9F9] p-3 border border-[#EEEEEE] space-y-0.5 shrink-0 min-w-48">
            <div>
              <span className="text-[#888888]">شركة التأمين: </span>
              <span className="font-semibold text-[#111111]">{patient.insuranceProvider || 'تأمين خاص / نقداً'}</span>
            </div>
            <div>
              <span className="text-[#888888]">رقم البوليصة: </span>
              <span className="font-mono font-semibold text-[#111111]">{patient.insurancePolicyNumber || '-'}</span>
            </div>
            <div>
              <span className="text-[#888888]">نسبة التغطية: </span>
              <span className="font-semibold text-[#111111] font-numeric">{patient.insuranceCoveragePercent || 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* EMR Tabs Navigation */}
      <div className="bg-white border-b border-[#EEEEEE] px-2 flex items-center gap-1 overflow-x-auto">
        {[
          { id: 'overview', label: 'ملخص السجل', icon: <Activity className="w-3.5 h-3.5" /> },
          { id: 'visits', label: 'سجل الزيارات', icon: <Clock className="w-3.5 h-3.5" /> },
          { id: 'history', label: 'التاريخ الطبي والتحسس', icon: <FileText className="w-3.5 h-3.5" /> },
          { id: 'prescriptions', label: 'الوصفات الطبية', icon: <Pill className="w-3.5 h-3.5" /> },
          { id: 'lab', label: 'المختبر والتحاليل', icon: <TestTube className="w-3.5 h-3.5" /> },
          { id: 'radiology', label: 'الأشعة والتصوير', icon: <FileCheck className="w-3.5 h-3.5" /> },
          { id: 'financial', label: 'الفواتير والمالية', icon: <Receipt className="w-3.5 h-3.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-[#111111] text-[#111111] font-semibold'
                : 'border-transparent text-[#888888] hover:text-[#111111]'
            }`}
          >
            {tab.icon}
            <span className="whitespace-nowrap">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & AI SUMMARY */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* AI Clinical Summary Trigger */}
          <div className="bg-[#111111] text-white p-5 border border-[#111111]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h3 className="font-semibold text-xs uppercase tracking-[0.2em] text-[#AAAAAA]">
                  {lang === 'ar' ? 'الملخص الطبي الذكي للعيادة (AI Clinical Summary)' : 'AI Clinical Assistant Summary'}
                </h3>
              </div>
              <button
                onClick={handleGenerateAiSummary}
                disabled={isGeneratingAi}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-[#111111] hover:bg-[#EEEEEE] disabled:opacity-50 text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">{isGeneratingAi ? 'جاري التحليل...' : 'توليد ملخص الملف بالسجل الطبي'}</span>
              </button>
            </div>

            {aiSummary ? (
              <div className="mt-3 p-3 bg-white/10 text-xs leading-relaxed whitespace-pre-wrap font-sans text-[#E0E0E0]">
                {aiSummary}
              </div>
            ) : (
              <p className="text-xs text-[#888888] mt-1">
                انقر على الزر لتوليد تلخيص شامل لجميع الزيارات السابقة والتحاليل والتحذيرات الطبية للمريض.
              </p>
            )}
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white p-4 border border-[#EEEEEE]">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#AAAAAA] font-semibold block">عدد المعاينات السابقة</span>
              <span className="text-2xl font-light text-[#111111] font-numeric mt-1 block">{consultations.length}</span>
            </div>
            <div className="bg-white p-4 border border-[#EEEEEE]">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#AAAAAA] font-semibold block">الوصفات الصادرة</span>
              <span className="text-2xl font-light text-[#111111] font-numeric mt-1 block">{prescriptions.length}</span>
            </div>
            <div className="bg-white p-4 border border-[#EEEEEE]">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#AAAAAA] font-semibold block">فحوصات المختبر والأشعة</span>
              <span className="text-2xl font-light text-[#111111] font-numeric mt-1 block">{labOrders.length + radiologyOrders.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VISITS HISTORY */}
      {activeTab === 'visits' && (
        <div className="space-y-3">
          {consultations.length === 0 ? (
            <div className="bg-white p-10 text-center text-[#AAAAAA] text-xs border border-[#EEEEEE]">
              لا توجد معاينات أو زيارات سابقة مسجلة للمريض حتى الآن.
            </div>
          ) : (
            consultations.map((c) => (
              <div key={c.id} className="bg-white p-4 border border-[#EEEEEE] space-y-2">
                <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-2">
                  <div className="font-semibold text-[#111111] text-xs">
                    معاينة طبيب: {c.doctorNameAr} <span className="text-[11px] text-[#888888] font-normal">({c.specialty})</span>
                  </div>
                  <span className="text-xs text-[#888888] font-mono">{formatDate(c.visitDate, lang)}</span>
                </div>

                <div className="text-xs space-y-1.5 text-[#333333]">
                  <p><strong className="font-semibold text-[#111111]">الشكوى الرئيسية: </strong>{c.chiefComplaint}</p>
                  {c.vitalSigns && (
                    <div className="p-2.5 bg-[#F9F9F9] border border-[#EEEEEE] grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                      <div>الضغط: {c.vitalSigns.bloodPressureSystolic}/{c.vitalSigns.bloodPressureDiastolic} mmHg</div>
                      <div>النبض: {c.vitalSigns.heartRate} bpm</div>
                      <div>الحرارة: {c.vitalSigns.temperature} °C</div>
                      <div>الوزن: {c.vitalSigns.weight} kg</div>
                    </div>
                  )}
                  {c.assessmentNote && <p><strong className="font-semibold text-[#111111]">التقييم والتشخيص: </strong>{c.assessmentNote}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: PRESCRIPTIONS */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-3">
          {prescriptions.length === 0 ? (
            <div className="bg-white p-10 text-center text-[#AAAAAA] text-xs border border-[#EEEEEE]">
              لا توجد وصفات طبية إلكترونية سابقة.
            </div>
          ) : (
            prescriptions.map((rx) => (
              <div key={rx.id} className="bg-white p-4 border border-[#EEEEEE] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#111111] text-xs">
                    وصفة طبية إلكترونية #{rx.id}
                  </div>
                  <div className="text-xs text-[#888888] font-mono mt-0.5">
                    التاريخ: {formatDate(rx.date, lang)} • الطبيب: {rx.doctorNameAr} • الأدوية: {rx.items.length}
                  </div>
                </div>

                <button
                  onClick={() => setPrintableModal({ type: 'prescription', prescription: rx })}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-white font-medium text-xs hover:bg-[#222222] whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="whitespace-nowrap">طباعة الوصفة</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 7: FINANCIALS */}
      {activeTab === 'financial' && (
        <div className="space-y-3">
          {invoices.length === 0 ? (
            <div className="bg-white p-10 text-center text-[#AAAAAA] text-xs border border-[#EEEEEE]">
              لا توجد فواتير مالية مسجلة لهذا المريض.
            </div>
          ) : (
            invoices.map((inv) => (
              <div key={inv.id} className="bg-white p-4 border border-[#EEEEEE] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#111111] text-xs">
                    فاتورة {inv.invoiceNumber}
                  </div>
                  <div className="text-xs text-[#888888] font-mono mt-0.5">
                    المجموع: {formatJOD(inv.grandTotal, lang)} • مدفوع: {formatJOD(inv.paidAmount, lang)} • المتبقي: {formatJOD(inv.remainingAmount, lang)}
                  </div>
                </div>

                <button
                  onClick={() => setPrintableModal({ type: 'invoice', invoice: inv })}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-white font-medium text-xs hover:bg-[#222222] whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="whitespace-nowrap">طباعة الفاتورة</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Printable Modal Overlay */}
      {printableModal && (
        <PrintableDocument
          type={printableModal.type}
          clinic={currentClinic}
          doctor={currentUser}
          patient={patient}
          prescription={printableModal.prescription}
          invoice={printableModal.invoice}
          certificate={printableModal.certificate}
          onClose={() => setPrintableModal(null)}
        />
      )}
    </div>
  );
};
