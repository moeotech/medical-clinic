import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { UserPlus, CalendarPlus, CheckCircle2, Receipt } from 'lucide-react';
import { ActiveTab } from '../common/Sidebar';

interface ReceptionDashboardProps {
  setActiveTab: (tab: ActiveTab) => void;
  onNewPatientModal: () => void;
}

export const ReceptionDashboard: React.FC<ReceptionDashboardProps> = ({ setActiveTab, onNewPatientModal }) => {
  const { currentClinic, activeBranchId, currentUser } = useAuth();
  const { lang } = useLanguage();

  const appointments = dbService.getAppointments(currentClinic.id, activeBranchId);

  const handleCheckIn = (aptId: string) => {
    dbService.updateAppointmentStatus(aptId, 'checked_in', currentUser);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={onNewPatientModal}
          className="neo-btn-primary p-5 text-right flex items-center justify-between"
        >
          <div>
            <span className="font-heading font-bold text-base uppercase tracking-tight block text-white">{lang === 'ar' ? 'تسجيل مريض جديد' : 'Register New Patient'}</span>
            <span className="font-mono text-xs text-white opacity-90 mt-0.5 block">{lang === 'ar' ? 'إدخال ملف إلكتروني جديد' : 'New EMR File'}</span>
          </div>
          <UserPlus className="w-7 h-7 text-white shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('appointments')}
          className="neo-card p-5 text-right flex items-center justify-between hover:bg-[#fdf2e9] transition-colors"
        >
          <div>
            <span className="font-heading font-bold text-base uppercase tracking-tight text-[#1a1512] block">{lang === 'ar' ? 'حجز موعد طبي' : 'Schedule Appointment'}</span>
            <span className="font-mono text-xs text-[#1a1512] mt-0.5 block">{lang === 'ar' ? 'جدول أطباء العيادة' : 'Physician Schedule'}</span>
          </div>
          <CalendarPlus className="w-7 h-7 text-[#ff4d00] shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('billing')}
          className="neo-card p-5 text-right flex items-center justify-between hover:bg-[#fdf2e9] transition-colors"
        >
          <div>
            <span className="font-heading font-bold text-base uppercase tracking-tight text-[#1a1512] block">{lang === 'ar' ? 'إصدار فاتورة وتحصيل' : 'Create Invoice'}</span>
            <span className="font-mono text-xs text-[#1a1512] mt-0.5 block">{lang === 'ar' ? 'قبض رسوم الكشفية' : 'Collect Payment'}</span>
          </div>
          <Receipt className="w-7 h-7 text-[#ff4d00] shrink-0" />
        </button>
      </div>

      {/* Today's Appointments List & Fast Check-In */}
      <div className="neo-card p-6">
        <span className="neo-tag mb-2">RECEPTION WORKDESK</span>
        <h3 className="font-heading font-bold text-2xl uppercase text-[#1a1512] mb-6">
          {lang === 'ar' ? 'مواعيد اليوم - تسجيل الحضور والتأكيد (Check-In)' : "Today's Appointment Queue & Check-In"}
        </h3>

        <div className="space-y-3">
          {appointments.map((apt) => (
            <div key={apt.id} className="neo-card-sm p-4 bg-[#fdf2e9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="font-heading font-bold text-[#1a1512] text-base">
                  {apt.patientNameAr} <span className="font-mono text-xs font-semibold text-[#1a1512]">({apt.patientPhone})</span>
                </div>
                <div className="font-mono text-xs font-bold text-[#1a1512] mt-1">
                  الوقت: {apt.startTime} - {apt.endTime} • الطبيب: {apt.doctorNameAr}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className={`neo-tag ${apt.status === 'checked_in' ? 'bg-[#1a1512] text-white' : 'bg-[#fdf2e9] text-[#1a1512] border border-[#1a1512]'}`}>
                  {apt.status === 'checked_in' ? 'تم تسجيل الحضور' : 'مجدول'}
                </span>

                {apt.status !== 'checked_in' && (
                  <button
                    onClick={() => handleCheckIn(apt.id)}
                    className="neo-btn-primary px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Check-In</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
