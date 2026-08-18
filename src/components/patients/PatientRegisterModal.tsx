import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { Patient, IdentificationType, AllergyItem } from '../../types';
import { X, AlertTriangle, Plus, Trash2, UserCheck } from 'lucide-react';

interface PatientRegisterModalProps {
  onClose: () => void;
  onPatientSaved: (patient: Patient) => void;
  initialData?: Patient;
}

export const PatientRegisterModal: React.FC<PatientRegisterModalProps> = ({
  onClose,
  onPatientSaved,
  initialData,
}) => {
  const { currentClinic, activeBranchId, currentUser } = useAuth();
  const { lang, t } = useLanguage();

  const [nameAr, setNameAr] = useState(initialData?.nameAr || '');
  const [nameEn, setNameEn] = useState(initialData?.nameEn || '');
  const [identificationType, setIdentificationType] = useState<IdentificationType>(
    initialData?.identificationType || 'national_id'
  );
  const [identificationNumber, setIdentificationNumber] = useState(initialData?.identificationNumber || '');
  const [dateOfBirth, setDateOfBirth] = useState(initialData?.dateOfBirth || '1990-01-01');
  const [gender, setGender] = useState<'male' | 'female'>(initialData?.gender || 'male');
  const [mobileNumber, setMobileNumber] = useState(initialData?.mobileNumber || '+962 7 ');
  const [governorate, setGovernorate] = useState(initialData?.governorate || 'عمان');
  const [city, setCity] = useState(initialData?.city || 'عمان');
  const [address, setAddress] = useState(initialData?.address || '');
  const [bloodType, setBloodType] = useState<Patient['bloodType']>(initialData?.bloodType || 'A+');
  const [emergencyContactName, setEmergencyContactName] = useState(initialData?.emergencyContactName || '');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(initialData?.emergencyContactPhone || '');
  const [insuranceProvider, setInsuranceProvider] = useState(initialData?.insuranceProvider || '');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState(initialData?.insurancePolicyNumber || '');
  
  // Chronic diseases input
  const [chronicInput, setChronicInput] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState<string[]>(initialData?.chronicDiseases || []);

  // Allergies
  const [allergies, setAllergies] = useState<AllergyItem[]>(initialData?.allergies || []);
  const [newAllergen, setNewAllergen] = useState('');
  const [newReaction, setNewReaction] = useState('');
  const [newSeverity, setNewSeverity] = useState<AllergyItem['severity']>('severe');

  // Duplicate Check warning
  const [duplicateWarning, setDuplicateWarning] = useState<Patient | null>(null);

  const handleAddChronic = () => {
    if (chronicInput.trim()) {
      setChronicDiseases([...chronicDiseases, chronicInput.trim()]);
      setChronicInput('');
    }
  };

  const handleAddAllergy = () => {
    if (newAllergen.trim()) {
      const item: AllergyItem = {
        id: `alg-${Date.now()}`,
        allergen: newAllergen.trim(),
        type: 'drug',
        severity: newSeverity,
        reaction: newReaction.trim() || 'حساسية مفرطة',
        dateRecorded: new Date().toISOString().split('T')[0],
      };
      setAllergies([...allergies, item]);
      setNewAllergen('');
      setNewReaction('');
    }
  };

  const handleCheckDuplicate = () => {
    const found = dbService.checkDuplicatePatient(
      identificationNumber,
      mobileNumber,
      currentClinic.id,
      initialData?.id
    );
    setDuplicateWarning(found || null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nameAr.trim()) {
      alert(lang === 'ar' ? 'يرجى إدخال اسم المريض بالعربية' : 'Please enter patient Arabic name');
      return;
    }

    const patientData = {
      clinicId: currentClinic.id,
      branchId: activeBranchId === 'all' ? 'branch-abdali' : activeBranchId,
      nameAr,
      nameEn: nameEn || nameAr,
      identificationType,
      identificationNumber,
      dateOfBirth,
      gender,
      mobileNumber,
      governorate,
      city,
      address,
      bloodType,
      emergencyContactName,
      emergencyContactPhone,
      insuranceProvider,
      insurancePolicyNumber,
      chronicDiseases,
      allergies,
    };

    if (initialData) {
      const updated = dbService.updatePatient(initialData.id, patientData, currentUser);
      if (updated) onPatientSaved(updated);
    } else {
      const created = dbService.createPatient(patientData, currentUser);
      onPatientSaved(created);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 my-8 border border-slate-200 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <h3 className="font-bold text-slate-900 text-base">
            {initialData ? (lang === 'ar' ? 'تعديل بيانات مريض' : 'Edit Patient') : (lang === 'ar' ? 'تسجيل ملف مريض جديد' : 'Register New Patient')}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Duplicate Warning Box */}
        {duplicateWarning && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">{t('possibleDuplicate')}</span>
              <p className="mt-1">
                اسم المريض المسجل: <strong className="font-bold">{duplicateWarning.nameAr}</strong> (رقم الملف: {duplicateWarning.fileNumber})
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Row 1: Name Arabic & English */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">الاسم الكامل (بالعربية) *</label>
              <input
                type="text"
                required
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="مثال: طارق عبدالكريم المجالي"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name (English)</label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Tariq Al-Majali"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Row 2: ID Type & Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">نوع الهوية</label>
              <select
                value={identificationType}
                onChange={(e) => setIdentificationType(e.target.value as IdentificationType)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
              >
                <option value="national_id">الرقم الوطني الأردني</option>
                <option value="passport">جواز سفر</option>
                <option value="foreign_id">هوية أجنبية / إقامة</option>
                <option value="child_no_id">طفل بدون رقم وطني</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">رقم الهوية / الرقم الوطني</label>
              <input
                type="text"
                value={identificationNumber}
                onChange={(e) => setIdentificationNumber(e.target.value)}
                onBlur={handleCheckDuplicate}
                placeholder="10 أرقام للوطني"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">رقم الهاتف (الأردن)</label>
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                onBlur={handleCheckDuplicate}
                placeholder="+962 7 9xxx xxxx"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          {/* Row 3: DOB, Gender, Blood Group */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">تاريخ الميلاد</label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">الجنس</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">فصيلة الدم</label>
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          {/* Chronic Diseases Section */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <label className="block font-bold text-slate-800 mb-1">الأمراض المزمنة المسجلة</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={chronicInput}
                onChange={(e) => setChronicInput(e.target.value)}
                placeholder="مثال: ارتفاع ضغط الدم، السكري..."
                className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
              <button
                type="button"
                onClick={handleAddChronic}
                className="px-3 py-2 bg-slate-800 text-white font-semibold rounded-lg"
              >
                + إضافة
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {chronicDiseases.map((c, i) => (
                <span key={i} className="px-2.5 py-1 bg-amber-100 text-amber-900 font-medium rounded-md text-[11px] flex items-center gap-1">
                  {c}
                  <button type="button" onClick={() => setChronicDiseases(chronicDiseases.filter((_, idx) => idx !== i))}>×</button>
                </span>
              ))}
            </div>
          </div>

          {/* Allergies Section */}
          <div className="p-3 bg-red-50/50 rounded-xl border border-red-200">
            <label className="block font-bold text-red-900 mb-1 flex items-center gap-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>تسجيل الحساسية الدوائية / الطبية (Allergy Warnings)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
              <input
                type="text"
                value={newAllergen}
                onChange={(e) => setNewAllergen(e.target.value)}
                placeholder="اسم الدواء / المادة (مثال: بنسلين)"
                className="p-2 bg-white border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                value={newReaction}
                onChange={(e) => setNewReaction(e.target.value)}
                placeholder="نوع التفاعل (طرد جلدي، ضيق تنفس...)"
                className="p-2 bg-white border border-slate-200 rounded-lg"
              />
              <button
                type="button"
                onClick={handleAddAllergy}
                className="px-3 py-2 bg-red-600 text-white font-bold rounded-lg"
              >
                + إضافة تحذير حساسية
              </button>
            </div>
            <div className="space-y-1">
              {allergies.map((a) => (
                <div key={a.id} className="p-2 bg-white rounded border border-red-200 text-[11px] flex items-center justify-between">
                  <span className="font-bold text-red-900">{a.allergen} ({a.reaction})</span>
                  <button type="button" onClick={() => setAllergies(allergies.filter((x) => x.id !== a.id))} className="text-red-500 font-bold">حذف</button>
                </div>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
