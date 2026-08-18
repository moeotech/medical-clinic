import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { Play } from 'lucide-react';
import { Patient } from '../../types';

interface LiveQueueProps {
  onStartConsultation: (patient: Patient) => void;
}

export const LiveQueue: React.FC<LiveQueueProps> = ({ onStartConsultation }) => {
  const { currentClinic, activeBranchId, currentUser } = useAuth();

  const queue = dbService.getQueue(currentClinic.id, activeBranchId);
  const patients = dbService.getPatients(currentClinic.id);

  const handleStatusChange = (qId: string, status: any) => {
    dbService.updateQueueStatus(qId, status, currentUser);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="neo-card p-6 flex items-center justify-between">
        <div>
          <span className="neo-tag text-[#0284C7] bg-[#E0F2FE]">LIVE QUEUE MANAGEMENT</span>
          <h2 className="font-bold text-2xl text-[#1F2937] mt-1">
            غرفة الانتظار والانتظار الحي بالعيادة
          </h2>
          <p className="font-mono text-xs text-[#6B7280] mt-1">
            تتبع حضور المرضى وتسلسل دخولهم على الأطباء
          </p>
        </div>
        <span className="neo-tag-accent text-xs">
          {queue.length} مرضى
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {queue.map((q) => {
          const patient = patients.find((p) => p.id === q.patientId);
          if (!patient) return null;

          return (
            <div key={q.id} className="neo-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="neo-tag bg-[#1F2937] text-white text-xs px-2.5 py-1">
                  #{q.queueNumber}
                </span>
                <span className="neo-tag-accent">
                  {q.status === 'with_doctor' ? 'عند الطبيب' : q.status === 'preparing' ? 'تحضير ممرض' : 'في الانتظار'}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-[#1F2937] text-lg">{q.patientNameAr}</h4>
                <p className="font-mono text-xs text-[#6B7280] mt-1">ملف: {q.patientFileNumber} • وصل: {q.checkInTime}</p>
                <p className="font-semibold text-xs text-[#0284C7] mt-1">الطبيب: {q.doctorNameAr}</p>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex items-center gap-2">
                <button
                  onClick={() => handleStatusChange(q.id, 'with_doctor')}
                  className="neo-btn flex-1 py-2 font-semibold text-xs"
                >
                  إدخال للطبيب
                </button>
                <button
                  onClick={() => onStartConsultation(patient)}
                  className="neo-btn-primary px-3 py-2 font-bold text-xs flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>معاينة</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

