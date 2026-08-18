import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { Patient, Diagnosis, PrescriptionItem, VitalSigns } from '../../types';
import { calculateBMI, getBMIStatus } from '../../utils/formatters';
import {
  Stethoscope,
  Activity,
  Pill,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

interface ConsultationRoomProps {
  patient: Patient;
  onClose: () => void;
  onConsultationSaved: () => void;
}

export const ConsultationRoom: React.FC<ConsultationRoomProps> = ({
  patient,
  onClose,
  onConsultationSaved,
}) => {
  const { currentClinic, activeBranchId, currentUser } = useAuth();
  const { lang, t } = useLanguage();

  // Consultation State
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [symptomsInput, setSymptomsInput] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);

  // Vital Signs State
  const [systolic, setSystolic] = useState<number | ''>(120);
  const [diastolic, setDiastolic] = useState<number | ''>(80);
  const [heartRate, setHeartRate] = useState<number | ''>(72);
  const [temp, setTemp] = useState<number | ''>(37.0);
  const [respRate, setRespRate] = useState<number | ''>(16);
  const [spo2, setSpo2] = useState<number | ''>(98);
  const [weight, setWeight] = useState<number | ''>(75);
  const [height, setHeight] = useState<number | ''>(175);

  const bmi = calculateBMI(typeof weight === 'number' ? weight : undefined, typeof height === 'number' ? height : undefined);
  const bmiStatus = getBMIStatus(bmi, lang);

  // SOAP Notes
  const [subjective, setSubjective] = useState('');
  const [objective, setObjective] = useState('');
  const [assessment, setAssessment] = useState('');
  const [plan, setPlan] = useState('');

  // Specialty Template Selector
  const [selectedTemplate, setSelectedTemplate] = useState('general');

  // Diagnoses List
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [diagTitle, setDiagTitle] = useState('');
  const [diagCode, setDiagCode] = useState('');

  // Prescription Items
  const [rxItems, setRxItems] = useState<PrescriptionItem[]>([]);
  const [medName, setMedName] = useState('');
  const [medStrength, setMedStrength] = useState('500mg');
  const [medDosage, setMedDosage] = useState('قرص واحد');
  const [medFreq, setMedFreq] = useState('مرتين يومياً (كل 12 ساعة)');
  const [medDuration, setMedDuration] = useState('7 أيام');
  const [medInstructions, setMedInstructions] = useState('تناول الدواء بعد الطعام');

  // Common Medication Options for Jordan Market
  const jordanMeds = [
    'Augmentin (أوجمنتين 1g)',
    'Amoxicillin (أمبيسلين / أموكسيسيلين 500mg)',
    'Panadol Extra (باراسيتامول / بنادول)',
    'Metformin (جلوكوفاج / متفورمين 850mg)',
    'Omeprazole (أوميبرازول 20mg)',
    'Atorvastatin (ليبيتور / أتورفاستاتين 20mg)',
    'Ciprodar (سيبرودار / سيبروفلوكساسين 500mg)',
    'Ventolin Inhaler (فنتولين بخاخ)',
  ];

  const applySpecialtyTemplate = (tplKey: string) => {
    setSelectedTemplate(tplKey);
    if (tplKey === 'cardiology') {
      setChiefComplaint('ألم حاد بالصدر أو ألم ممتد للذراع مع تسارع نبضات القلب عند المجهود');
      setSubjective('يشكو المريض من ثقل في منطقة الصدر منذ يومين زادت شدته صباح اليوم.');
      setAssessment('احتمالية ارتفاع ضغط شرياني مؤقت مع تسارع نبضات القلب - يوصى بتخطيط القلب.');
      setPlan('1. إجراء تخطيط قلب ECG فوراً\n2. وصف علاج للضغط\n3. مراجعة بعد أسبوع.');
    } else if (tplKey === 'pediatrics') {
      setChiefComplaint('ارتفاع درجة الحرارة مع سعال جاف وفقدان شهية');
      setSubjective('الطفل يعاني من حرارة مرتفعة منذ يومين مع سعال ليلي متكرر.');
      setAssessment('التهاب مجاري تنفسية علوية حاد (URTI).');
      setPlan('1. خافض حرارة باراسيتامول شراب\n2. زيادة كمية السوائل\n3. راحة تامة.');
    } else if (tplKey === 'dermatology') {
      setChiefComplaint('حكة حادة مع ظهور طفح جلدي واحمرار بالأيدي والوجه');
      setSubjective('ظهور بقع حمراء تحك حكة شديدة بعد التعرض للمنظفات.');
      setAssessment('إكزيما تلامسية حادة (Contact Dermatitis).');
      setPlan('1. مرهم كورتيكوستيرويد موضعي\n2. مضاد هيستامين لعلاج الحكة.');
    }
  };

  const handleAddDiagnosis = () => {
    if (diagTitle.trim()) {
      const newDiag: Diagnosis = {
        id: `diag-${Date.now()}`,
        code: diagCode.trim() || 'ICD-10',
        titleAr: diagTitle.trim(),
        titleEn: diagTitle.trim(),
        type: diagnoses.length === 0 ? 'primary' : 'secondary',
        status: 'active',
      };
      setDiagnoses([...diagnoses, newDiag]);
      setDiagTitle('');
      setDiagCode('');
    }
  };

  const handleAddMedication = () => {
    if (medName.trim()) {
      const item: PrescriptionItem = {
        id: `rx-item-${Date.now()}`,
        medicationName: medName.trim(),
        strength: medStrength,
        dosage: medDosage,
        frequency: medFreq,
        duration: medDuration,
        quantity: 1,
        route: 'Oral (عن طريق الفم)',
        instructions: medInstructions,
      };
      setRxItems([...rxItems, item]);
      setMedName('');
    }
  };

  const handleCompleteConsultation = () => {
    if (!chiefComplaint.trim()) {
      alert(lang === 'ar' ? 'يرجى تسجيل الشكوى الرئيسية للمريض' : 'Please enter chief complaint');
      return;
    }

    const vitalsData: VitalSigns = {
      bloodPressureSystolic: typeof systolic === 'number' ? systolic : undefined,
      bloodPressureDiastolic: typeof diastolic === 'number' ? diastolic : undefined,
      heartRate: typeof heartRate === 'number' ? heartRate : undefined,
      temperature: typeof temp === 'number' ? temp : undefined,
      respiratoryRate: typeof respRate === 'number' ? respRate : undefined,
      oxygenSaturation: typeof spo2 === 'number' ? spo2 : undefined,
      weight: typeof weight === 'number' ? weight : undefined,
      height: typeof height === 'number' ? height : undefined,
      bmi: bmi,
      recordedAt: new Date().toISOString(),
      recordedBy: currentUser.nameAr,
    };

    // Save Consultation Record
    const savedConsultation = dbService.saveConsultation(
      {
        clinicId: currentClinic.id,
        branchId: activeBranchId === 'all' ? 'branch-abdali' : activeBranchId,
        patientId: patient.id,
        doctorId: currentUser.id,
        doctorNameAr: currentUser.nameAr,
        doctorNameEn: currentUser.nameEn,
        visitDate: new Date().toISOString().split('T')[0],
        chiefComplaint,
        symptoms,
        vitalSigns: vitalsData,
        subjectiveNote: subjective,
        objectiveNote: objective,
        assessmentNote: assessment,
        planNote: plan,
        specialty: currentUser.specialty || 'General',
        diagnoses,
        status: 'completed',
      },
      currentUser
    );

    // Save Prescription if items exist
    if (rxItems.length > 0) {
      dbService.savePrescription(
        {
          clinicId: currentClinic.id,
          visitId: savedConsultation.id,
          patientId: patient.id,
          patientNameAr: patient.nameAr,
          doctorId: currentUser.id,
          doctorNameAr: currentUser.nameAr,
          date: new Date().toISOString().split('T')[0],
          items: rxItems,
          status: 'issued',
        },
        currentUser
      );
    }

    onConsultationSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white max-w-4xl w-full p-6 my-6 border border-[#EEEEEE] relative text-xs text-[#111111]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#EEEEEE] mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#111111] text-white">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-[0.3em] font-semibold text-[#888888] block">Clinical Examination Room</span>
              <h3 className="font-semibold text-[#111111] text-sm tracking-tight">
                غرفة المعاينة والعيادة الطبية - د. {currentUser.nameAr}
              </h3>
              <p className="text-[#888888] font-mono text-[11px] mt-0.5">
                المريض: <strong className="text-[#111111] font-semibold">{patient.nameAr}</strong> (ملف: {patient.fileNumber}) • العمر: {patient.dateOfBirth}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="px-3 py-1.5 border border-[#EEEEEE] hover:bg-[#F9F9F9] text-[#111111] font-medium text-xs whitespace-nowrap">
            إغلاق
          </button>
        </div>

        {/* Allergy Warning inside consultation */}
        {patient.hasAllergyAlert && (
          <div className="mb-4 p-3 bg-[#111111] text-white text-xs font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>تنبيه حرج: المريض لديه حساسية مسجلة من ({patient.allergies.map(a => a.allergen).join(', ')})!</span>
          </div>
        )}

        {/* Specialty Template Quick Switcher */}
        <div className="mb-4 p-3 bg-[#F9F9F9] border border-[#EEEEEE] flex items-center justify-between">
          <span className="font-semibold text-[#111111] text-xs">قوالب التخصص السريعة (Medical Templates):</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => applySpecialtyTemplate('cardiology')}
              className="px-2.5 py-1 bg-white border border-[#EEEEEE] hover:bg-[#111111] hover:text-white text-[#111111] font-medium transition-colors whitespace-nowrap"
            >
              قلب وباطنية
            </button>
            <button
              type="button"
              onClick={() => applySpecialtyTemplate('pediatrics')}
              className="px-2.5 py-1 bg-white border border-[#EEEEEE] hover:bg-[#111111] hover:text-white text-[#111111] font-medium transition-colors whitespace-nowrap"
            >
              أطفال
            </button>
            <button
              type="button"
              onClick={() => applySpecialtyTemplate('dermatology')}
              className="px-2.5 py-1 bg-white border border-[#EEEEEE] hover:bg-[#111111] hover:text-white text-[#111111] font-medium transition-colors whitespace-nowrap"
            >
              جلدية
            </button>
          </div>
        </div>

        {/* Form Sections */}
        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          
          {/* Section 1: Chief Complaint & Symptoms */}
          <div className="p-4 bg-white border border-[#EEEEEE] space-y-2">
            <h4 className="font-semibold text-[#111111] text-xs flex items-center gap-1.5 uppercase tracking-[0.1em]">
              <Activity className="w-3.5 h-3.5 text-[#111111]" />
              <span>الشكوى الرئيسية والأعراض (Chief Complaint & Symptoms)</span>
            </h4>

            <div>
              <input
                type="text"
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder="ما هي الشكوى التي حضر المريض لأجلها اليوم؟"
                className="w-full p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs font-medium text-[#111111] focus:bg-white focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          {/* Section 2: Vital Signs Entry */}
          <div className="p-4 bg-white border border-[#EEEEEE] space-y-3">
            <h4 className="font-semibold text-[#111111] text-xs flex items-center gap-1.5 uppercase tracking-[0.1em]">
              <Activity className="w-3.5 h-3.5 text-[#111111]" />
              <span>تسجيل العلائم الحيوية (Vital Signs)</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.15em] font-medium text-[#888888] mb-1">ضغط انقباضي</label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(Number(e.target.value))}
                  className="w-full p-1.5 bg-[#F9F9F9] border border-[#EEEEEE] font-mono font-semibold text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.15em] font-medium text-[#888888] mb-1">ضغط انبساطي</label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(Number(e.target.value))}
                  className="w-full p-1.5 bg-[#F9F9F9] border border-[#EEEEEE] font-mono font-semibold text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.15em] font-medium text-[#888888] mb-1">النبض (bpm)</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(Number(e.target.value))}
                  className="w-full p-1.5 bg-[#F9F9F9] border border-[#EEEEEE] font-mono font-semibold text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.15em] font-medium text-[#888888] mb-1">الحرارة (°م)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                  className="w-full p-1.5 bg-[#F9F9F9] border border-[#EEEEEE] font-mono font-semibold text-xs text-[#111111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.15em] font-medium text-[#888888] mb-1">الوزن (كغم)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full p-1.5 bg-[#F9F9F9] border border-[#EEEEEE] font-mono font-semibold text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.15em] font-medium text-[#888888] mb-1">الطول (سم)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full p-1.5 bg-[#F9F9F9] border border-[#EEEEEE] font-mono font-semibold text-xs text-[#111111]"
                />
              </div>
              <div className="col-span-2 flex items-center justify-between bg-[#F9F9F9] p-2 border border-[#EEEEEE]">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#888888] block font-semibold">مؤشر كتلة الجسم (BMI):</span>
                  <span className="text-sm font-semibold font-mono text-[#111111]">{bmi || '-'}</span>
                </div>
                <span className="text-xs font-semibold text-[#111111]">[{bmiStatus.label}]</span>
              </div>
            </div>
          </div>

          {/* Section 3: SOAP Clinical Notes */}
          <div className="p-4 bg-white border border-[#EEEEEE] space-y-3">
            <h4 className="font-semibold text-[#111111] text-xs uppercase tracking-[0.1em]">الملاحظات السريرية (SOAP Notes)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#111111] mb-1">Subjective (الأعراض والرواية)</label>
                <textarea
                  rows={2}
                  value={subjective}
                  onChange={(e) => setSubjective(e.target.value)}
                  className="w-full p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs text-[#111111] focus:bg-white focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#111111] mb-1">Assessment & Plan (التقييم والخطة)</label>
                <textarea
                  rows={2}
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  className="w-full p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs text-[#111111] focus:bg-white focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Diagnoses (ICD-10) */}
          <div className="p-4 bg-white border border-[#EEEEEE] space-y-3">
            <h4 className="font-semibold text-[#111111] text-xs uppercase tracking-[0.1em]">التشخيص الطبي (ICD-10 Diagnoses)</h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={diagTitle}
                onChange={(e) => setDiagTitle(e.target.value)}
                placeholder="التشخيص بالعربية..."
                className="flex-1 p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs focus:bg-white focus:outline-none focus:border-[#111111]"
              />
              <input
                type="text"
                value={diagCode}
                onChange={(e) => setDiagCode(e.target.value)}
                placeholder="كود ICD-10 (مثال: I10)"
                className="w-32 p-2 bg-[#F9F9F9] border border-[#EEEEEE] font-mono text-xs focus:bg-white focus:outline-none focus:border-[#111111]"
              />
              <button
                type="button"
                onClick={handleAddDiagnosis}
                className="px-3 py-2 bg-[#111111] text-white font-medium text-xs whitespace-nowrap"
              >
                + إضافة
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {diagnoses.map((d) => (
                <span key={d.id} className="px-2.5 py-1 bg-[#F9F9F9] border border-[#EEEEEE] text-[#111111] font-semibold text-xs flex items-center gap-2">
                  <span>{d.titleAr} [{d.code}]</span>
                  <button type="button" onClick={() => setDiagnoses(diagnoses.filter((x) => x.id !== d.id))} className="text-[#888888] hover:text-[#111111] font-bold">×</button>
                </span>
              ))}
            </div>
          </div>

          {/* Section 5: Electronic Prescription Writer */}
          <div className="p-4 bg-white border border-[#EEEEEE] space-y-3">
            <h4 className="font-semibold text-[#111111] text-xs flex items-center gap-1.5 uppercase tracking-[0.1em]">
              <Pill className="w-3.5 h-3.5 text-[#111111]" />
              <span>إصدار الوصفة الطبية الإلكترونية (E-Prescription)</span>
            </h4>

            {/* Quick Med Select */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                onChange={(e) => setMedName(e.target.value)}
                className="p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs font-semibold focus:outline-none"
              >
                <option value="">اختر دواء من القائمة الأردنية...</option>
                {jordanMeds.map((m, idx) => (
                  <option key={idx} value={m}>{m}</option>
                ))}
              </select>
              <input
                type="text"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="أو اكتب اسم دواء آخر..."
                className="p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs focus:outline-none focus:border-[#111111]"
              />
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="الجرعة (مثال: قرص واحد)"
                className="p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={medFreq}
                onChange={(e) => setMedFreq(e.target.value)}
                placeholder="التكرار (كل 12 ساعة)"
                className="p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs focus:outline-none focus:border-[#111111]"
              />
              <input
                type="text"
                value={medDuration}
                onChange={(e) => setMedDuration(e.target.value)}
                placeholder="المدة (7 أيام)"
                className="p-2 bg-[#F9F9F9] border border-[#EEEEEE] text-xs focus:outline-none focus:border-[#111111]"
              />
              <button
                type="button"
                onClick={handleAddMedication}
                className="px-3.5 py-2 bg-[#111111] hover:bg-[#222222] text-white font-medium text-xs whitespace-nowrap transition-colors"
              >
                + إضافة الدواء للوصفة
              </button>
            </div>

            <div className="space-y-1">
              {rxItems.map((item, i) => (
                <div key={item.id} className="p-2.5 bg-[#F9F9F9] border border-[#EEEEEE] flex items-center justify-between font-semibold text-xs text-[#111111]">
                  <span>{i + 1}. {item.medicationName} — {item.dosage} ({item.frequency}) لمدة {item.duration}</span>
                  <button type="button" onClick={() => setRxItems(rxItems.filter((x) => x.id !== item.id))} className="text-[#888888] hover:text-[#111111] font-semibold">حذف</button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#EEEEEE] mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-[#EEEEEE] font-medium text-xs text-[#111111] hover:bg-[#F9F9F9] whitespace-nowrap"
          >
            إلغاء
          </button>
          <button
            onClick={handleCompleteConsultation}
            className="flex items-center gap-1.5 px-5 py-2 bg-[#111111] hover:bg-[#222222] text-white font-medium text-xs whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">حفظ واعتماد المعاينة الطبية</span>
          </button>
        </div>

      </div>
    </div>
  );
};
