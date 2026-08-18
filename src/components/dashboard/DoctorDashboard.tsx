import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { Clock, Play, AlertTriangle, Stethoscope } from 'lucide-react';
import { Patient } from '../../types';

interface DoctorDashboardProps {
  onStartConsultation: (patient: Patient) => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ onStartConsultation }) => {
  const { currentUser, currentClinic, activeBranchId } = useAuth();
  const { lang, t } = useLanguage();

  const queue = dbService.getQueue(currentClinic.id, activeBranchId);
  const myQueue = queue.filter((q) => q.doctorId === currentUser.id || currentUser.role === 'clinic_owner');
  const patients = dbService.getPatients(currentClinic.id);

  return (
    <div className="space-y-6">
      {/* Doctor Header Banner */}
      <div className="neo-card-lg p-6 bg-[#1a1512] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="neo-tag bg-[#ff4d00] text-white">PHYSICIAN WORKSPACE</span>
          <div className="flex items-center gap-3 mt-2">
            <Stethoscope className="w-7 h-7 text-[#ff4d00]" />
            <h2 className="font-heading font-bold text-3xl uppercase tracking-tight text-white">
              {lang === 'ar' ? `مرحباً د. ${currentUser.nameAr}` : `Welcome Dr. ${currentUser.nameEn}`}
            </h2>
          </div>
          <p className="text-sm font-bold text-[#fdf2e9] mt-1">
            {currentUser.specialty} • {currentClinic.nameAr}
          </p>
        </div>
        <div className="bg-[#fdf2e9] text-[#1a1512] border-2 border-[#1a1512] p-4 text-center shrink-0 min-w-[140px]">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider block">{lang === 'ar' ? 'المرضى المنتظرون اليوم:' : 'Waiting Today:'}</span>
          <span className="font-heading text-4xl font-bold text-[#ff4d00] font-numeric block">{myQueue.length}</span>
        </div>
      </div>

      {/* Waiting Room Patient Cards */}
      <div className="neo-card p-6">
        <div className="flex items-center justify-between mb-6 pb-3 border-b-2 border-[#1a1512]">
          <h3 className="font-heading font-bold text-xl uppercase text-[#1a1512] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#ff4d00]" />
            {lang === 'ar' ? 'قائمة المرضى بانتظار المعاينة والعيادة الحية' : 'Waiting Room & Consultation Queue'}
          </h3>
        </div>

        {myQueue.length === 0 ? (
          <div className="text-center py-12 text-[#1a1512] font-mono text-sm bg-[#fdf2e9] border-2 border-[#1a1512]">
            {lang === 'ar' ? 'لا يوجد مرضى في قاعة الانتظار حالياً.' : 'No patients currently in your waiting queue.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myQueue.map((item) => {
              const patient = patients.find((p) => p.id === item.patientId);
              if (!patient) return null;

              return (
                <div
                  key={item.id}
                  className="neo-card-sm p-4 bg-[#fdf2e9] relative flex flex-col justify-between gap-3"
                >
                  {/* Allergy Banner inside Card */}
                  {patient.hasAllergyAlert && (
                    <div className="px-2.5 py-1 bg-[#ff4d00] text-white text-[11px] font-mono font-bold tracking-wider flex items-center gap-1.5 border border-[#1a1512]">
                      <AlertTriangle className="w-4 h-4 text-white shrink-0" />
                      <span>{t('allergyWarning')} ({patient.allergies[0]?.allergen})</span>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="neo-tag">
                        #{item.queueNumber}
                      </span>
                      <h4 className="font-heading font-bold text-[#1a1512] text-lg mt-1">
                        {patient.nameAr}
                      </h4>
                      <p className="text-xs text-[#1a1512] font-mono font-bold mt-0.5">
                        ملف: {patient.fileNumber} • {patient.gender === 'male' ? 'ذكر' : 'أنثى'} • العمر: {patient.dateOfBirth}
                      </p>
                      {patient.chronicDiseases.length > 0 && (
                        <p className="text-xs text-[#1a1512] font-semibold mt-1">
                          مزمن: {patient.chronicDiseases.join('، ')}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => onStartConsultation(patient)}
                      className="neo-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-2 shrink-0 whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span className="whitespace-nowrap">{lang === 'ar' ? 'بدء المعاينة' : 'Start Encounter'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
