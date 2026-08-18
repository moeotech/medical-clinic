import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { formatJOD } from '../../utils/formatters';
import {
  Users,
  CalendarCheck,
  Clock,
  DollarSign,
  AlertCircle,
  Stethoscope
} from 'lucide-react';
import { ActiveTab } from '../common/Sidebar';

interface DashboardProps {
  setActiveTab: (tab: ActiveTab) => void;
  onOpenConsultation?: (patientId: string) => void;
}

export const ClinicOwnerDashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { currentClinic, activeBranchId } = useAuth();
  const { lang, t } = useLanguage();

  const patients = dbService.getPatients(currentClinic.id, activeBranchId);
  const appointments = dbService.getAppointments(currentClinic.id, activeBranchId);
  const queue = dbService.getQueue(currentClinic.id, activeBranchId);
  const invoices = dbService.getInvoices(currentClinic.id);
  const doctors = dbService.getDoctors(currentClinic.id);

  // Financial calculations
  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
  const pendingBalance = invoices.reduce((acc, inv) => acc + inv.remainingAmount, 0);
  const todayAppointments = appointments.length;
  const waitingPatientsCount = queue.filter((q) => q.status === 'waiting' || q.status === 'preparing').length;

  return (
    <div className="space-y-8">
      {/* Top Banner Overview */}
      <div className="neo-card-lg p-6 bg-white border border-[#E5E7EB] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="neo-tag text-[#0284C7] bg-[#E0F2FE]">OPERATIONAL DASHBOARD</span>
          <h2 className="text-2xl font-bold tracking-tight text-[#1F2937] mt-1">
            {lang === 'ar' ? 'لوحة القيادة والمؤشرات الطبية والمالية' : 'Clinic Operational & Financial Dashboard'}
          </h2>
          <p className="text-sm text-[#6B7280] mt-1 font-medium">
            {lang === 'ar'
              ? `نظرة شاملة لفرع [${activeBranchId === 'all' ? 'جميع الفروع' : activeBranchId}] - ${currentClinic.nameAr}`
              : `Overview for clinic: ${currentClinic.nameEn}`}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('patients')}
            className="neo-btn-primary px-4 py-2.5 text-xs font-bold whitespace-nowrap"
          >
            + {t('add')} {lang === 'ar' ? 'مريض جديد' : 'New Patient'}
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className="neo-btn px-4 py-2.5 text-xs font-semibold whitespace-nowrap"
          >
            {t('appointments')}
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Patients */}
        <div className="neo-card p-6 flex items-center justify-between">
          <div>
            <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-1">{lang === 'ar' ? 'إجمالي المرضى' : 'Registered Patients'}</span>
            <div className="stat-value text-4xl font-bold font-mono text-[#0284C7] mt-2 block">{patients.length}</div>
            <span className="font-mono text-xs font-semibold text-[#F97316] mt-2 block">↑ +12% هذا الشهر</span>
          </div>
          <div className="w-12 h-12 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#0284C7] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Today Appointments */}
        <div className="neo-card p-6 flex items-center justify-between">
          <div>
            <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-1">{lang === 'ar' ? 'مواعيد اليوم' : "Today's Appointments"}</span>
            <div className="stat-value text-4xl font-bold font-mono text-[#0284C7] mt-2 block">{todayAppointments}</div>
            <span className="font-mono text-xs font-semibold text-[#6B7280] mt-2 block">{waitingPatientsCount} في الانتظار</span>
          </div>
          <div className="w-12 h-12 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#0284C7] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Total Collected Revenue */}
        <div className="neo-card p-6 flex items-center justify-between">
          <div>
            <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-1">{lang === 'ar' ? 'الإيرادات المحصلة' : 'Total Revenue'}</span>
            <div className="stat-value text-3xl font-bold font-mono text-[#0284C7] mt-2 block">{formatJOD(totalRevenue, lang)}</div>
            <span className="font-mono text-xs font-semibold text-[#6B7280] mt-2 block">{invoices.length} فواتير مسددة</span>
          </div>
          <div className="w-12 h-12 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#0284C7] flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Balance */}
        <div className="neo-card p-6 flex items-center justify-between">
          <div>
            <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-1">{lang === 'ar' ? 'ذمم التأمين الآجلة' : 'Outstanding Claims'}</span>
            <div className="stat-value text-3xl font-bold font-mono text-[#F97316] mt-2 block">{formatJOD(pendingBalance, lang)}</div>
            <span className="font-mono text-xs font-semibold text-[#F97316] mt-2 block">ذمم معلقة</span>
          </div>
          <div className="w-12 h-12 rounded-xl border border-[#E5E7EB] bg-[#FFF7ED] text-[#F97316] flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid Section: Queue & Doctors Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Queue Waiting Room Status (2 Cols) */}
        <div className="lg:col-span-2 neo-card p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#F97316]" />
              <h3 className="font-bold text-lg text-[#1F2937]">
                {lang === 'ar' ? 'قائمة غرف الانتظار والتسلسل الحي' : 'Live Waiting Queue Status'}
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('waitingRoom')}
              className="font-mono font-semibold text-xs text-[#0284C7] hover:underline whitespace-nowrap"
            >
              {t('viewDetail')} →
            </button>
          </div>

          {queue.length === 0 ? (
            <div className="text-center py-10 font-mono text-xs font-medium text-[#6B7280] bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
              {lang === 'ar' ? 'لا يوجد مرضى في الانتظار حالياً.' : 'No waiting patients right now.'}
            </div>
          ) : (
            <div className="space-y-3">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="neo-tag bg-[#1F2937] text-white text-xs px-2.5 py-1 rounded-md">
                      #{item.queueNumber}
                    </span>
                    <div>
                      <div className="font-bold text-[#1F2937] text-base">
                        {item.patientNameAr}
                      </div>
                      <div className="font-mono text-xs text-[#6B7280] mt-0.5">
                        {item.patientFileNumber} • وصل الساعة: {item.checkInTime}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="neo-tag bg-white text-[#1F2937] border border-[#E5E7EB]">
                      {item.doctorNameAr}
                    </span>
                    <span className="neo-tag-accent">
                      {item.status === 'preparing' ? 'تحضير' : item.status === 'with_doctor' ? 'عند الطبيب' : 'في الانتظار'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Doctors Staff Overview (1 Col) */}
        <div className="neo-card p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#0284C7]" />
              <h3 className="font-bold text-lg text-[#1F2937]">
                {lang === 'ar' ? 'طاقم الأطباء المناوب' : 'Attending Physicians'}
              </h3>
            </div>
            <span className="font-mono text-xs font-semibold text-[#6B7280]">{doctors.length} أطباء</span>
          </div>

          <div className="space-y-3">
            {doctors.map((doc) => (
              <div key={doc.id} className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] flex items-center gap-3">
                <div className="w-9 h-9 bg-[#0284C7] text-white font-bold flex items-center justify-center text-sm rounded-lg shrink-0">
                  {doc.nameAr.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[#1F2937] text-sm truncate">
                    {doc.nameAr}
                  </div>
                  <div className="text-xs text-[#6B7280] truncate font-medium">
                    {doc.specialty}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="bg-[#ECFDF5] text-[#059669] px-2 py-0.5 rounded text-[10px] font-bold border border-[#A7F3D0]">
                    متاح
                  </span>
                  <div className="font-mono text-xs font-bold text-[#1F2937] mt-1">
                    {formatJOD(doc.consultationFee || 25, lang)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

