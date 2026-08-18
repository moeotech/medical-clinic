import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { dbService } from '../../services/dbService';
import { LabOrder } from '../../types';
import { TestTube, CheckCircle2, FileText, Plus, Check } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const LabModule: React.FC = () => {
  const { currentClinic, currentUser } = useAuth();
  const { lang, t } = useLanguage();

  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [techNotes, setTechNotes] = useState('');
  const [hbValue, setHbValue] = useState('14.2');
  const [wbcValue, setWbcValue] = useState('7.5');

  const orders = dbService.getLabOrders(currentClinic.id);

  const handleSaveResults = () => {
    if (!selectedOrder) return;

    const updatedTests = [
      {
        testId: 'lt-cbc',
        testNameAr: 'تعداد عناصر الدم الكامل (CBC)',
        testNameEn: 'Complete Blood Count',
        resultValue: `Hb: ${hbValue} g/dL, WBC: ${wbcValue} 10^3/µL`,
        unit: 'g/dL',
        referenceRange: 'Hb: 13.5 - 17.5 g/dL',
        isAbnormal: false,
      }
    ];

    dbService.updateLabOrderResults(selectedOrder.id, updatedTests, techNotes, currentUser);
    setSelectedOrder(null);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TestTube className="w-6 h-6 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              قسم المختبر والتحاليل الطبية
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              إدارة طلبات الفحوصات المخبرية وتوثيق النتائج
            </p>
          </div>
        </div>

        <span className="text-xs font-bold bg-blue-100 text-blue-900 px-3 py-1.5 rounded-xl font-numeric">
          {orders.length} طلبات تحاليل
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        {orders.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            لا توجد طلبات تحاليل مخبرية معلقة حالياً.
          </div>
        ) : (
          orders.map((ord) => (
            <div key={ord.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900 text-sm">{ord.patientNameAr}</div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  رقم الطلب: #{ord.id} • الطبيب: {ord.doctorNameAr} • التاريخ: {formatDate(ord.orderDate, lang)}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {ord.status === 'completed' ? 'مكتمل ومصادق' : 'مطلوب للمختبر'}
                </span>

                <button
                  onClick={() => setSelectedOrder(ord)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  إدخال نتائج التحليل
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Result Entry Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              إدخال نتائج التحليل المخبري - {selectedOrder.patientNameAr}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">نتيجة الهيموجلوبين Hb (g/dL)</label>
                <input
                  type="text"
                  value={hbValue}
                  onChange={(e) => setHbValue(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">نتيجة كريات الدم البيضاء WBC (10^3/µL)</label>
                <input
                  type="text"
                  value={wbcValue}
                  onChange={(e) => setWbcValue(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات فني المختبر المصادق</label>
                <textarea
                  rows={2}
                  value={techNotes}
                  onChange={(e) => setTechNotes(e.target.value)}
                  placeholder="ملاحظات العينة والجودة..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button onClick={() => setSelectedOrder(null)} className="px-4 py-2 border border-slate-300 rounded-lg font-semibold">
                إلغاء
              </button>
              <button onClick={handleSaveResults} className="px-5 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-xs">
                حفظ واعتماد النتائج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
