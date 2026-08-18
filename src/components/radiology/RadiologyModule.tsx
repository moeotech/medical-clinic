import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { RadiologyOrder } from '../../types';
import { FileCheck, Upload, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const RadiologyModule: React.FC = () => {
  const { currentClinic, currentUser } = useAuth();
  const { lang, t } = useLanguage();

  const [selectedOrder, setSelectedOrder] = useState<RadiologyOrder | null>(null);
  const [findings, setFindings] = useState('لا توجد كسور أو التواءات عظمية واضحة. أنسجة رخوة طبيعية.');
  const [impression, setImpression] = useState('Normal radiological examination');

  const orders = dbService.getRadiologyOrders(currentClinic.id);

  const handleSaveReport = () => {
    if (!selectedOrder) return;
    dbService.updateRadiologyReport(selectedOrder.id, findings, impression, currentUser);
    setSelectedOrder(null);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileCheck className="w-6 h-6 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              قسم الأشعة والتصوير الطبي (Radiology & Imaging)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              إدارة الفحوصات الشعاعية (X-Ray, Ultrasound, CT, MRI)
            </p>
          </div>
        </div>

        <span className="text-xs font-bold bg-blue-100 text-blue-900 px-3 py-1.5 rounded-xl font-numeric">
          {orders.length} طلبات أشعة
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        {orders.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            لا توجد طلبات تصوير شعاعي معلقة.
          </div>
        ) : (
          orders.map((ord) => (
            <div key={ord.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900 text-sm">
                  {ord.procedureType} - {ord.bodyPart} ({ord.patientNameAr})
                </div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  رقم الطلب: #{ord.id} • الطبيب: {ord.doctorNameAr} • التاريخ: {formatDate(ord.orderDate, lang)}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {ord.status === 'completed' ? 'مكتمل وموثق' : 'بانتظار التصوير'}
                </span>

                <button
                  onClick={() => setSelectedOrder(ord)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  كتابة التقرير الشعاعي
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Radiology Report Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              إدخال التقرير الشعاعي - {selectedOrder.procedureType} ({selectedOrder.patientNameAr})
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">النتائج والمشاهدات الشعاعية (Findings)</label>
                <textarea
                  rows={3}
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الانطباع والتشخيص الشعاعي النهائي (Impression)</label>
                <textarea
                  rows={2}
                  value={impression}
                  onChange={(e) => setImpression(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button onClick={() => setSelectedOrder(null)} className="px-4 py-2 border border-slate-300 rounded-lg font-semibold">
                إلغاء
              </button>
              <button onClick={handleSaveReport} className="px-5 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-xs">
                حفظ التقرير والشعاع
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
