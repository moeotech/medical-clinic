import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { Patient } from '../../types';
import { Search, UserPlus, Eye, Edit } from 'lucide-react';
import { PatientRegisterModal } from './PatientRegisterModal';

interface PatientListProps {
  onSelectPatient: (patient: Patient) => void;
  searchQuery?: string;
}

export const PatientList: React.FC<PatientListProps> = ({ onSelectPatient, searchQuery = '' }) => {
  const { currentClinic, activeBranchId } = useAuth();
  const { lang } = useLanguage();

  const [filterQuery, setFilterQuery] = useState(searchQuery);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | undefined>(undefined);

  const [, setRefreshKey] = useState(0);

  const patients = dbService.getPatients(currentClinic.id, activeBranchId);

  const filteredPatients = patients.filter((p) => {
    const q = filterQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.nameAr.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.fileNumber.toLowerCase().includes(q) ||
      p.identificationNumber.includes(q) ||
      p.mobileNumber.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="neo-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="neo-tag">EMR RECORDS</span>
          <h2 className="font-heading font-bold text-2xl uppercase tracking-tight text-[#1a1512] mt-1">
            {lang === 'ar' ? 'سجل ملفات المرضى الإلكتروني' : 'Electronic Patient Records'}
          </h2>
          <p className="font-mono text-xs font-bold text-[#1a1512] mt-1">
            إجمالي المرضى المسجلين: <strong className="font-numeric text-[#ff4d00]">{patients.length}</strong>
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Search Bar */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#1a1512] absolute top-2.5 right-3" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="اسم، رقم ملف، رقم وطني، هاتف..."
              className="w-full neo-input text-xs py-2 pr-9 pl-3 text-[#1a1512] placeholder:text-[#888888]"
            />
          </div>

          <button
            onClick={() => {
              setEditingPatient(undefined);
              setShowRegisterModal(true);
            }}
            className="neo-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span className="whitespace-nowrap">+ تسجيل مريض جديد</span>
          </button>
        </div>
      </div>

      {/* Patient Table */}
      <div className="neo-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-[#1a1512] text-[#fdf2e9] font-heading text-sm uppercase tracking-wider border-b-3 border-[#1a1512]">
              <tr>
                <th className="py-3 px-4 font-bold">رقم الملف</th>
                <th className="py-3 px-4 font-bold">اسم المريض</th>
                <th className="py-3 px-4 font-bold">الرقم الوطني / الهوية</th>
                <th className="py-3 px-4 font-bold">رقم الهاتف</th>
                <th className="py-3 px-4 font-bold">فصيلة الدم والحساسية</th>
                <th className="py-3 px-4 font-bold">المحافظة</th>
                <th className="py-3 px-4 text-center font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#1a1512]">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 font-mono text-sm text-[#1a1512] bg-[#fdf2e9]">
                    لا توجد ملفات مرضى مطابقة لنتائج البحث.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-[#fdf2e9] transition-colors font-semibold text-[#1a1512]">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#ff4d00]">
                      {p.fileNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-[#1a1512]">{p.nameAr}</span>
                        {p.hasAllergyAlert && (
                          <span className="neo-tag bg-[#ff4d00] text-white" title="تحذير حساسية">
                            ALLERGY
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-[#888888]">{p.nameEn}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {p.identificationNumber || 'غير محدد'}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {p.mobileNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="neo-tag bg-[#1a1512] text-white">
                          {p.bloodType || 'A+'}
                        </span>
                        {p.allergies.length > 0 && (
                          <span className="neo-tag-accent">
                            {p.allergies.length} حساسية
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {p.governorate}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => onSelectPatient(p)}
                          className="neo-btn-primary px-3 py-1 text-xs font-bold flex items-center gap-1 whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="whitespace-nowrap">فتح الملف الطبي</span>
                        </button>
                        <button
                          onClick={() => {
                            setEditingPatient(p);
                            setShowRegisterModal(true);
                          }}
                          className="neo-btn p-1.5 text-[#1a1512]"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Registration Modal */}
      {showRegisterModal && (
        <PatientRegisterModal
          initialData={editingPatient}
          onClose={() => setShowRegisterModal(false)}
          onPatientSaved={(p) => {
            setRefreshKey((k) => k + 1);
            onSelectPatient(p);
          }}
        />
      )}
    </div>
  );
};
