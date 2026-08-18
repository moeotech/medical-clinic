import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { Appointment } from '../../types';
import { Calendar, Plus } from 'lucide-react';

export const AppointmentCalendar: React.FC = () => {
  const { currentClinic, activeBranchId, currentUser } = useAuth();
  const { lang } = useLanguage();

  const [selectedDate, setSelectedDate] = useState('2026-08-17');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('+962 7 ');
  const [doctorId, setDoctorId] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [reason, setReason] = useState('معاينة طبية عامة');

  const appointments = dbService.getAppointments(currentClinic.id, activeBranchId, selectedDate);
  const doctors = dbService.getDoctors(currentClinic.id);
  const patients = dbService.getPatients(currentClinic.id);

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === doctorId) || doctors[0];
    const pat = patients.find((p) => p.nameAr.includes(patientName)) || patients[0];

    dbService.createAppointment(
      {
        clinicId: currentClinic.id,
        branchId: activeBranchId === 'all' ? 'branch-abdali' : activeBranchId,
        patientId: pat?.id || 'pat-guest',
        patientNameAr: patientName || 'مريض مراجع',
        patientNameEn: patientName || 'Guest Patient',
        patientPhone,
        doctorId: doc?.id || currentUser.id,
        doctorNameAr: doc?.nameAr || currentUser.nameAr,
        doctorNameEn: doc?.nameEn || currentUser.nameEn,
        specialty: doc?.specialty || 'عام',
        date: selectedDate,
        startTime,
        endTime: '10:30',
        type: 'consultation',
        reason,
        status: 'scheduled',
        fee: doc?.consultationFee || 25,
      },
      currentUser
    );

    setShowAddModal(false);
    window.location.reload();
  };

  const handleStatusChange = (aptId: string, status: Appointment['status']) => {
    dbService.updateAppointmentStatus(aptId, status, currentUser);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="neo-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-[#ff4d00]" />
          <div>
            <span className="neo-tag">SCHEDULING</span>
            <h2 className="font-heading font-bold text-2xl uppercase tracking-tight text-[#1a1512] mt-1">
              جدول المواعيد والمراجعات الطبية
            </h2>
            <p className="font-mono text-xs font-bold text-[#1a1512] mt-0.5">
              مواعيد اليوم: <strong className="font-numeric text-[#ff4d00]">{appointments.length}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="neo-input p-2 font-mono text-xs font-bold text-[#1a1512]"
          />

          <button
            onClick={() => setShowAddModal(true)}
            className="neo-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">+ حجز موعد جديد</span>
          </button>
        </div>
      </div>

      {/* Appointment Slots List */}
      <div className="neo-card p-6 space-y-3">
        {appointments.length === 0 ? (
          <div className="text-center py-12 font-mono text-xs font-bold text-[#1a1512] bg-[#fdf2e9] border-2 border-[#1a1512]">
            لا توجد مواعيد حجز لهذا التاريخ.
          </div>
        ) : (
          appointments.map((apt) => (
            <div key={apt.id} className="neo-card-sm p-4 bg-[#fdf2e9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="neo-tag bg-[#1a1512] text-white">
                    {apt.startTime} - {apt.endTime}
                  </span>
                  <h4 className="font-heading font-bold text-lg text-[#1a1512]">{apt.patientNameAr}</h4>
                  <span className="font-mono text-xs text-[#1a1512] font-bold">({apt.patientPhone})</span>
                </div>
                <p className="font-mono text-xs font-semibold text-[#1a1512] mt-1">
                  الطبيب: {apt.doctorNameAr} • السبب: {apt.reason}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="neo-tag bg-white text-[#1a1512] border border-[#1a1512]">
                  {apt.status === 'checked_in' ? 'حضر وتأكد (Check-in)' : 'مجدول'}
                </span>

                {apt.status !== 'checked_in' && (
                  <button
                    onClick={() => handleStatusChange(apt.id, 'checked_in')}
                    className="neo-btn-primary px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
                  >
                    Check-In
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Add Appointment */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#1a1512]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="neo-card-lg max-w-md w-full p-6 text-xs">
            <h3 className="font-heading font-bold text-2xl uppercase tracking-tight text-[#1a1512] mb-4">حجز موعد جديد</h3>
            <form onSubmit={handleCreateAppointment} className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#ff4d00] mb-1">اسم المريض</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="اسم المريض الثلاثي..."
                  className="w-full neo-input p-2.5 text-xs text-[#1a1512]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#ff4d00] mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  required
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full neo-input p-2.5 font-mono text-xs text-[#1a1512]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#ff4d00] mb-1">الطبيب المعالج</label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="w-full neo-input p-2.5 text-xs font-bold text-[#1a1512]"
                >
                  <option value="">اختر طبيباً...</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>{d.nameAr} ({d.specialty})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-[#ff4d00] mb-1">الوقت</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full neo-input p-2.5 font-mono text-xs text-[#1a1512]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-[#ff4d00] mb-1">سبب المراجعة</label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full neo-input p-2.5 text-xs text-[#1a1512]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t-2 border-[#1a1512]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="neo-btn px-4 py-2 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="neo-btn-primary px-4 py-2 font-bold text-xs"
                >
                  حفظ الموعد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
