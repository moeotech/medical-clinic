import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import {
  User,
  Clock,
  Stethoscope,
  FlaskConical,
  FileCheck,
  Receipt,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Printer,
  ShieldCheck,
  Pill,
  Building,
  HeartPulse
} from 'lucide-react';
import { formatJOD } from '../../utils/formatters';

interface LivePatientJourneyModalProps {
  onClose: () => void;
  onNavigateTab: (tab: any) => void;
}

export const LivePatientJourneyModal: React.FC<LivePatientJourneyModalProps> = ({
  onClose,
  onNavigateTab
}) => {
  const { lang } = useLanguage();
  const { currentUser, currentClinic } = useAuth();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([1]);

  // Patient live state for Ali Ahmed
  const patientAli = {
    id: 'patient-ali-ahmed',
    fileNumber: 'JCL-2026-0005',
    nameAr: 'علي أحمد العلي',
    nameEn: 'Ali Ahmed Al-Ali',
    nationalId: '9951039821',
    mobile: '+962 7 9876 5432',
    dob: '1988-04-12',
    insurance: 'شركة الخليج العامة للتأمين (GIG Jordan)',
    policyNumber: 'GIG-POL-2026-901',
    coverage: 80,
    allergy: 'Sulfa Drugs (أدوية السلفا)',
    allergyReaction: 'طفح جلدي حاد وحكة وتورم بالفم',
  };

  const handleNextStep = (stepNumber: number) => {
    if (!completedSteps.includes(stepNumber)) {
      setCompletedSteps((prev) => [...prev, stepNumber]);
    }
    setCurrentStep(stepNumber);
  };

  const steps = [
    { num: 1, titleAr: '1. ملف المريض (EMR)', titleEn: '1. EMR Profile', icon: <User className="w-4 h-4" /> },
    { num: 2, titleAr: '2. غرفة الانتظار والحيويات', titleEn: '2. Live Queue & Vitals', icon: <Clock className="w-4 h-4" /> },
    { num: 3, titleAr: '3. المعاينة والوصفة (SOAP)', titleEn: '3. Physician SOAP & Rx', icon: <Stethoscope className="w-4 h-4" /> },
    { num: 4, titleAr: '4. المختبر (CBC Test)', titleEn: '4. Laboratory Test', icon: <FlaskConical className="w-4 h-4" /> },
    { num: 5, titleAr: '5. الأشعة (Chest X-Ray)', titleEn: '5. Radiology Scan', icon: <FileCheck className="w-4 h-4" /> },
    { num: 6, titleAr: '6. الفاتورة والتأمين', titleEn: '6. Billing & Claims', icon: <Receipt className="w-4 h-4" /> },
    { num: 7, titleAr: '7. الشهادة والتقرير الطبي', titleEn: '7. Medical Sick Leave', icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 bg-[#1F2937]/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[#E5E7EB] shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#1F2937] text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center font-bold text-white shadow-sm">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <span className="neo-tag bg-[#0284C7] text-white text-[10px] px-2 py-0.5">
                END-TO-END PATIENT LIVE WORKFLOW
              </span>
              <h2 className="text-xl font-bold mt-0.5">
                المسار الطبي والتنفيذي الكامل للمريض: <span className="text-[#F97316]">علي أحمد العلي</span>
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white font-bold text-xl px-2 py-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Stepper Navigation Bar */}
        <div className="bg-[#F9FAFB] border-b border-[#E5E7EB] p-3 overflow-x-auto shrink-0">
          <div className="flex items-center justify-between min-w-[700px] gap-2">
            {steps.map((s) => {
              const isActive = currentStep === s.num;
              const isDone = completedSteps.includes(s.num);
              return (
                <button
                  key={s.num}
                  onClick={() => setCurrentStep(s.num)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap border ${
                    isActive
                      ? 'bg-[#FFF7ED] text-[#F97316] border-[#F97316] shadow-2xs'
                      : isDone
                      ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                      : 'bg-white text-[#6B7280] border-[#E5E7EB] hover:bg-gray-100'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                    isActive ? 'bg-[#F97316] text-white' : isDone ? 'bg-[#059669] text-white' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {isDone && !isActive ? '✓' : s.num}
                  </span>
                  <span>{lang === 'ar' ? s.titleAr : s.titleEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body Content per Step */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* STEP 1: EMR PROFILE */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#E0F2FE] border border-[#BAE6FD] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#0284C7] uppercase">المرحلة الأولى</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">ملف السجل الطبي الإلكتروني (EMR Profile)</h3>
                  <p className="text-xs text-[#4B5563]">تم تسجيل ملف جديد للمريض علي أحمد العلي بالرقم الوطني وتوثيق التغطية التأمينية</p>
                </div>
                <span className="neo-tag bg-[#0284C7] text-white text-xs px-3 py-1">ملف نشط: {patientAli.fileNumber}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="neo-card p-5 space-y-3">
                  <h4 className="font-bold text-sm text-[#1F2937] border-b pb-2">البيانات الشخصية والوطنية</h4>
                  <div className="text-xs space-y-2 text-[#374151]">
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">اسم المريض:</span>
                      <strong className="text-[#1F2937]">{patientAli.nameAr}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">الرقم الوطني (+962):</span>
                      <strong className="font-mono text-[#0284C7]">{patientAli.nationalId}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">رقم الجوال:</span>
                      <strong className="font-mono">{patientAli.mobile}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">تاريخ الميلاد:</span>
                      <strong className="font-mono">{patientAli.dob} (38 عاماً)</strong>
                    </div>
                  </div>
                </div>

                <div className="neo-card p-5 space-y-3">
                  <h4 className="font-bold text-sm text-[#1F2937] border-b pb-2">بيانات التأمين والتنبيهات الحرج</h4>
                  <div className="text-xs space-y-2 text-[#374151]">
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">شركة التأمين:</span>
                      <strong className="text-[#1F2937]">{patientAli.insurance}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">نسبة التغطية المعتمدة:</span>
                      <strong className="text-[#059669] font-mono font-bold">{patientAli.coverage}%</strong>
                    </div>
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center gap-1.5 text-red-700 font-bold text-xs mb-1">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>تحذير حساسية حرج (Critical Allergy)</span>
                      </div>
                      <p className="text-[11px] text-red-600 font-semibold">{patientAli.allergy} — {patientAli.allergyReaction}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  onClick={() => handleNextStep(2)}
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <span>الانتقال لغرفة الانتظار وقياس العلامات الحيوية</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: LIVE QUEUE & VITALS */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#FFF7ED] border border-[#FFEDD5] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#F97316] uppercase">المرحلة الثانية</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">تسجيل الوصول لغرفة الانتظار الحي والعلائم الحيوية</h3>
                  <p className="text-xs text-[#4B5563]">وصل المريض علي أحمد للعيادة وتم إدخاله لرقم الانتظار #01 وقراءة القياسات الحيوية بواسطة الممرضة فرح</p>
                </div>
                <span className="neo-tag bg-[#F97316] text-white text-xs px-3 py-1">رقم الانتظار: #01</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="neo-card p-4 text-center">
                  <div className="text-[11px] font-mono text-[#6B7280] uppercase">ضغط الدم (BP)</div>
                  <div className="text-xl font-extrabold font-mono text-[#0284C7] mt-1">135/85</div>
                  <div className="text-[10px] text-emerald-600 font-bold mt-0.5">mmHg (مستقر)</div>
                </div>

                <div className="neo-card p-4 text-center">
                  <div className="text-[11px] font-mono text-[#6B7280] uppercase">النبض (Pulse)</div>
                  <div className="text-xl font-extrabold font-mono text-[#0284C7] mt-1">78</div>
                  <div className="text-[10px] text-emerald-600 font-bold mt-0.5">bpm (طبيعي)</div>
                </div>

                <div className="neo-card p-4 text-center">
                  <div className="text-[11px] font-mono text-[#6B7280] uppercase">الحرارة (Temp)</div>
                  <div className="text-xl font-extrabold font-mono text-[#0284C7] mt-1">37.1</div>
                  <div className="text-[10px] text-emerald-600 font-bold mt-0.5">°C (طبيعية)</div>
                </div>

                <div className="neo-card p-4 text-center">
                  <div className="text-[11px] font-mono text-[#6B7280] uppercase">الأكسجين (SPO2)</div>
                  <div className="text-xl font-extrabold font-mono text-[#0284C7] mt-1">98%</div>
                  <div className="text-[10px] text-emerald-600 font-bold mt-0.5">ممتاز</div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#1F2937]">الطبيب المعالج المسؤول:</div>
                  <div className="text-sm font-extrabold text-[#0284C7]">د. طارق ناصر (استشاري الطب الباطني والقلب)</div>
                </div>
                <span className="neo-tag bg-[#059669] text-white text-xs px-3 py-1">جاهز لدخول العيادة</span>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button onClick={() => setCurrentStep(1)} className="neo-btn px-4 py-2 text-xs font-bold">السابق</button>
                <button
                  onClick={() => handleNextStep(3)}
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <span>بدء المعاينة السريرية في مكتب الطبيب</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: CONSULTATION & SOAP */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#059669] uppercase">المرحلة الثالثة</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">المعاينة السريرية وتشخيص SOAP وتوليد الوصفة</h3>
                  <p className="text-xs text-[#4B5563]">تم فحص علي أحمد وتوثيق الأعراض وصرف وصفة إلكترونية آمنة خالية من السلفا</p>
                </div>
                <span className="neo-tag bg-[#059669] text-white text-xs px-3 py-1">SOAP APPROVED</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="neo-card p-4 space-y-3">
                  <h4 className="font-bold text-sm text-[#1F2937] border-b pb-2 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-[#0284C7]" />
                    <span>سجل المعاينة السريرية (SOAP Notes)</span>
                  </h4>
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-[#6B7280] font-bold block">الشكوى الرئيسية:</span>
                      <p className="font-semibold text-[#1F2937] mt-0.5">ألم حاد في الصدر والظهر مع سعال جاف وضيق تنفس عند المجهود.</p>
                    </div>
                    <div>
                      <span className="text-[#6B7280] font-bold block">التشخيص المعتمد (ICD-10):</span>
                      <p className="font-mono font-bold text-[#0284C7] mt-0.5">J20.9 — Acute Bronchitis (التهاب شعب هوائية حاد)</p>
                    </div>
                  </div>
                </div>

                <div className="neo-card p-4 space-y-3">
                  <h4 className="font-bold text-sm text-[#1F2937] border-b pb-2 flex items-center gap-2">
                    <Pill className="w-4 h-4 text-[#F97316]" />
                    <span>الوصفة الطبية الإلكترونية (E-Prescription)</span>
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <div className="font-bold text-[#1F2937]">1. Azithromycin 500mg</div>
                      <div className="text-[11px] text-[#059669] font-mono">حبة واحدة يومياً لمدة 3 أيام (آمن كلياً)</div>
                    </div>
                    <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <div className="font-bold text-[#1F2937]">2. Paracetamol 1000mg</div>
                      <div className="text-[11px] text-[#059669] font-mono">حبة كل 8 ساعات عند الحاجة لتسكين الألم</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button onClick={() => setCurrentStep(2)} className="neo-btn px-4 py-2 text-xs font-bold">السابق</button>
                <button
                  onClick={() => handleNextStep(4)}
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <span>إرسال طلب فحص المختبر (CBC)</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: LABORATORY TEST */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#E0F2FE] border border-[#BAE6FD] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#0284C7] uppercase">المرحلة الرابعة</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">تنفيذ واعتماد نتائج فحص المختبر (Complete Blood Count)</h3>
                  <p className="text-xs text-[#4B5563]">قام فني المختبر أحمد القضاة بسحب العينة وإدخال نتائج الفحص المخبري لعلي أحمد</p>
                </div>
                <span className="neo-tag bg-[#0284C7] text-white text-xs px-3 py-1">LAB COMPLETED</span>
              </div>

              <div className="neo-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h4 className="font-bold text-base text-[#1F2937]">فحص تعداد دم كامل (CBC)</h4>
                    <p className="text-xs text-[#6B7280]">طلب بتاريخ: 2026-08-17 • العينة: دم وريدي</p>
                  </div>
                  <span className="neo-tag-accent text-xs">تم الاعتماد المخبري</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right">
                    <thead className="bg-[#F9FAFB] border-b text-[#374151]">
                      <tr>
                        <th className="py-2.5 px-3 font-bold">عنصر التحليل</th>
                        <th className="py-2.5 px-3 font-bold">النتيجة</th>
                        <th className="py-2.5 px-3 font-bold">المعدل الطبيعي</th>
                        <th className="py-2.5 px-3 font-bold">الحالة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-[#1F2937]">
                      <tr>
                        <td className="py-2.5 px-3 font-bold">كريات الدم البيضاء (WBC)</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-red-600">11.2 10^3/µL</td>
                        <td className="py-2.5 px-3 font-mono text-[#6B7280]">4.0 - 11.0 10^3/µL</td>
                        <td className="py-2.5 px-3"><span className="neo-tag bg-red-100 text-red-700 text-[10px]">مرتفع قليلاً (التهاب)</span></td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-bold">الهيموجلوبين (Hb)</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-600">14.8 g/dL</td>
                        <td className="py-2.5 px-3 font-mono text-[#6B7280]">13.5 - 17.5 g/dL</td>
                        <td className="py-2.5 px-3"><span className="neo-tag bg-emerald-100 text-emerald-700 text-[10px]">طبيعي</span></td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-bold">الصفائح الدموية (Platelets)</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-600">245 10^3/µL</td>
                        <td className="py-2.5 px-3 font-mono text-[#6B7280]">150 - 450 10^3/µL</td>
                        <td className="py-2.5 px-3"><span className="neo-tag bg-emerald-100 text-emerald-700 text-[10px]">طبيعي</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button onClick={() => setCurrentStep(3)} className="neo-btn px-4 py-2 text-xs font-bold">السابق</button>
                <button
                  onClick={() => handleNextStep(5)}
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <span>الانتقال لقسم الأشعة والتصوير الشعاعي</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: RADIOLOGY SCAN */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#F3E8FF] border border-[#E9D5FF] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-purple-700 uppercase">المرحلة الخامسة</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">إجراء التقرير الشعاعي لصورة الصدر (Chest X-Ray)</h3>
                  <p className="text-xs text-[#4B5563]">قامت فنية الأشعة مايا عبيدات بإجراء الصورة وكتابة التقرير الشعاعي المعتمد</p>
                </div>
                <span className="neo-tag bg-purple-700 text-white text-xs px-3 py-1">X-RAY COMPLETED</span>
              </div>

              <div className="neo-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h4 className="font-bold text-base text-[#1F2937]">صورة أشعة سينية للصدر (Chest X-Ray PA View)</h4>
                    <p className="text-xs text-[#6B7280]">مركز العبدلي الطبي • قسم الأشعة والتصوير الشعاعي</p>
                  </div>
                  <span className="neo-tag-accent text-xs">تقرير معتمد</span>
                </div>

                <div className="p-4 bg-purple-50/50 border border-purple-200 rounded-xl space-y-3">
                  <div>
                    <div className="text-xs font-bold text-purple-900">نتائج الفحص الشعاعي (Findings):</div>
                    <p className="text-xs text-gray-800 mt-1 leading-relaxed">
                      تظهر صورة الصدر زيادة خفيفة في العلامات الشعبية القصَبية (Bronchovascular markings) متوافقة مع التهاب الشعب الهوائية الحاد. لا يوجد أي ارتشاح رئوي (No consolidation) ولا توجد انصبابات جنب (No pleural effusion). حجم وظل القلب طبيعي تماماً.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-purple-200">
                    <div className="text-xs font-bold text-purple-900">الانطباع التشخيصي النهائي (Impression):</div>
                    <p className="text-xs font-bold text-purple-800 mt-0.5">
                      Acute Bronchitis without pneumonia or heart failure.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button onClick={() => setCurrentStep(4)} className="neo-btn px-4 py-2 text-xs font-bold">السابق</button>
                <button
                  onClick={() => handleNextStep(6)}
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <span>الانتقال للمحاسبة والتحصيل المالي مع التأمين</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: BILLING & CLAIMS */}
          {currentStep === 6 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#059669] uppercase">المرحلة السادسة</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">إصدار الفاتورة وتغطية تأمين GIG Jordan والتحصيل النقدي</h3>
                  <p className="text-xs text-[#4B5563]">قام المحاسب يوسف باحتساب تغطية التأمين الأردني وتحصيل حصة المريض المتبقية</p>
                </div>
                <span className="neo-tag bg-[#059669] text-white text-xs px-3 py-1">INVOICE PAID & CLOSED</span>
              </div>

              <div className="neo-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h4 className="font-bold text-base text-[#1F2937]">فاتورة الخدمات الطبية رقم: INV-2026-0817</h4>
                    <p className="text-xs text-[#6B7280]">المريض: علي أحمد العلي • شركة التأمين: GIG Jordan (تغطية 80%)</p>
                  </div>
                  <span className="neo-tag bg-[#059669] text-white text-xs">تم المدفوع بالكامل</span>
                </div>

                <div className="divide-y text-xs">
                  <div className="py-2 flex justify-between">
                    <span>معاينة استشاري باطنية وقبول:</span>
                    <strong className="font-mono">25.000 د.أ</strong>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span>فحص دم شامل (CBC Lab Test):</span>
                    <strong className="font-mono">10.000 د.أ</strong>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span>صورة أشعة سينية للصدر (Chest X-Ray):</span>
                    <strong className="font-mono">50.000 د.أ</strong>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>إجمالي الخدمات التشخيصية:</span>
                    <span className="font-mono font-bold">85.000 د.أ</span>
                  </div>
                  <div className="flex justify-between text-[#0284C7] font-bold">
                    <span>مساهمة شركة التأمين (GIG Jordan - 80%):</span>
                    <span className="font-mono">- 68.000 د.أ</span>
                  </div>
                  <div className="flex justify-between text-[#059669] font-extrabold text-sm pt-2 border-t">
                    <span>المبلغ المدفوع نقدياً من المريض (20%):</span>
                    <span className="font-mono">17.000 د.أ</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button onClick={() => setCurrentStep(5)} className="neo-btn px-4 py-2 text-xs font-bold">السابق</button>
                <button
                  onClick={() => handleNextStep(7)}
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <span>إصدار الإجازة المرضية والتقرير الطبي النهائي</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: SICK LEAVE & MEDICAL REPORT */}
          {currentStep === 7 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#FFF7ED] border border-[#FFEDD5] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#F97316] uppercase">المرحلة السابعة والأخيرة</span>
                  <h3 className="text-lg font-bold text-[#1F2937]">إصدار التقرير الطبي والشهادة المرضية الرسمية</h3>
                  <p className="text-xs text-[#4B5563]">تم توليد شهادة إجازة مرضية رسمية لمدة 3 أيام مع التوقيع الإلكتروني والرمز المرجعي</p>
                </div>
                <span className="neo-tag bg-[#F97316] text-white text-xs px-3 py-1">FINAL COMPLETED</span>
              </div>

              {/* Official Sick Leave Certificate Preview */}
              <div className="bg-white border-2 border-[#1F2937] p-6 rounded-xl space-y-5 shadow-lg relative font-sans">
                {/* Header */}
                <div className="flex justify-between items-start border-b-2 border-[#1F2937] pb-4">
                  <div>
                    <h3 className="font-bold text-xl text-[#0284C7]">{currentClinic.nameAr}</h3>
                    <p className="text-xs font-semibold text-[#6B7280]">قسم الطب الباطني والاستشارات التخصصية - عمان</p>
                    <p className="text-[10px] font-mono text-[#9CA3AF] mt-0.5">مرخيص وزارة الصحة الأردنية • هاتف: +962 6 560 1122</p>
                  </div>
                  <div className="text-left font-mono text-xs">
                    <span className="bg-[#1F2937] text-white px-2 py-1 rounded font-bold">CERTIFICATE</span>
                    <div className="text-[10px] font-bold text-[#0284C7] mt-1">NO: JO-SL-2026-9901</div>
                    <div className="text-[10px] text-gray-500">التاريخ: 2026-08-17</div>
                  </div>
                </div>

                {/* Certificate Title */}
                <div className="text-center py-2">
                  <h4 className="font-extrabold text-xl text-[#1F2937] underline decoration-[#F97316] decoration-2">
                    شهادة إجازة مرضية معتمدة (Sick Leave Certificate)
                  </h4>
                </div>

                {/* Content Details */}
                <div className="text-xs text-[#374151] space-y-3 leading-relaxed bg-[#F9FAFB] p-4 rounded-lg border">
                  <p>
                    تشهد إدارة العيادة بأن السيد المريض: <strong className="text-base text-[#1F2937]">{patientAli.nameAr}</strong> (الرقم الوطني: <span className="font-mono text-[#0284C7] font-bold">{patientAli.nationalId}</span>) قد راجع العيادة بتاريخ <strong className="font-mono">2026-08-17</strong> وتبين بعد الفحص السريري والشعاعي إصابته بـ:
                  </p>

                  <div className="p-2.5 bg-white border border-[#E5E7EB] rounded font-bold text-sm text-[#0284C7]">
                    التشخيص: التهاب شعب هوائية حاد (Acute Bronchitis - ICD-10 J20.9)
                  </div>

                  <p>
                    وبناءً عليه تم منحه إجازة مرضية لمدة <strong className="text-base text-[#F97316]">ثلاثة أيام (3 أيام)</strong> تبدأ اعتباراً من صباح يوم الاثنين <strong className="font-mono">2026-08-17</strong> وتنتهي مساء يوم الأربعاء <strong className="font-mono">2026-08-19</strong> مع الراحة التامة وتناول العلاجات الموصوفة.
                  </p>
                </div>

                {/* Footer Signature */}
                <div className="flex justify-between items-end pt-4 border-t">
                  <div>
                    <div className="text-[10px] font-mono text-gray-400">رمز التحقق الإلكتروني (QR Validation):</div>
                    <div className="font-mono text-[10px] text-[#0284C7] font-bold">VERIFIED_JCLINIC_NODE_AMMAN_01</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-bold text-[#1F2937]">الطبيب المعالج:</div>
                    <div className="text-sm font-extrabold text-[#0284C7] mt-0.5">د. طارق ناصر</div>
                    <div className="text-[10px] text-gray-500 font-mono">استشاري الطب الباطني والقلب</div>
                    <div className="mt-1 border-b-2 border-dashed border-gray-400 w-32 mx-auto"></div>
                    <div className="text-[9px] text-emerald-600 font-mono font-bold mt-0.5">توقيع إلكتروني موثق ✓</div>
                  </div>
                </div>
              </div>

              {/* Final Actions */}
              <div className="flex justify-between items-center pt-4 border-t">
                <button onClick={() => setCurrentStep(6)} className="neo-btn px-4 py-2 text-xs font-bold">السابق</button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => window.print()}
                    className="neo-btn px-4 py-2 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" />
                    <span>طباعة التقرير والشهادة</span>
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateTab('patients');
                    }}
                    className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>إتمام المسار والانتقال لسجل المرضى</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
