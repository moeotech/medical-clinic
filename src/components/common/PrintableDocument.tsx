import React from 'react';
import { Patient, Prescription, Invoice, MedicalCertificate, Clinic, User } from '../../types';
import { formatJOD, formatDate } from '../../utils/formatters';
import { Printer, Download, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface PrintableDocumentProps {
  type: 'prescription' | 'invoice' | 'certificate';
  clinic: Clinic;
  doctor?: User;
  patient: Patient;
  prescription?: Prescription;
  invoice?: Invoice;
  certificate?: MedicalCertificate;
  onClose: () => void;
}

export const PrintableDocument: React.FC<PrintableDocumentProps> = ({
  type,
  clinic,
  doctor,
  patient,
  prescription,
  invoice,
  certificate,
  onClose,
}) => {
  const { lang, t } = useLanguage();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 my-8 border border-slate-200 relative">
        {/* Top Control Bar (Hidden during print) */}
        <div className="no-print flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 text-sm">
              {type === 'prescription' && (lang === 'ar' ? 'معاينة وصفة طبية' : 'Prescription Preview')}
              {type === 'invoice' && (lang === 'ar' ? 'معاينة الفاتورة' : 'Invoice Preview')}
              {type === 'certificate' && (lang === 'ar' ? 'معاينة شهادة / تقرير طبي' : 'Medical Report Preview')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>{t('print')}</span>
            </button>
            <button
              onClick={onClose}
              className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100"
            >
              {t('close')}
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div className="printable-area p-8 border border-slate-200 rounded-xl bg-white text-slate-900 font-sans">
          
          {/* Official Clinic Header */}
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-6">
            <div>
              <h1 className="text-xl font-black text-slate-900">
                {clinic.nameAr}
              </h1>
              <p className="text-xs font-medium text-slate-600 mt-0.5">
                {clinic.nameEn}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {clinic.primaryPhone} • {clinic.email}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-blue-700 tracking-wider">
                JClinic
              </div>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                Kingdom of Jordan • EMR System
              </p>
            </div>
          </div>

          {/* Patient Info Bar */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-slate-500 block">{t('patientName')}:</span>
              <span className="font-bold text-slate-900">{patient.nameAr}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{t('fileNumber')}:</span>
              <span className="font-mono font-bold text-slate-900">{patient.fileNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{t('nationalId')}:</span>
              <span className="font-mono font-bold text-slate-900">{patient.identificationNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{t('date')}:</span>
              <span className="font-bold text-slate-900">{formatDate(new Date().toISOString(), lang)}</span>
            </div>
          </div>

          {/* PRESCRIPTION CONTENT */}
          {type === 'prescription' && prescription && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-black text-xl text-blue-900">Rx</span>
                <span className="text-xs text-slate-500 font-mono">Prescription #{prescription.id}</span>
              </div>

              <div className="space-y-4">
                {prescription.items.map((item, idx) => (
                  <div key={item.id} className="p-3 border-b border-slate-100 flex items-start justify-between">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {idx + 1}. {item.medicationName} <span className="text-xs text-slate-500 font-mono">({item.strength})</span>
                      </div>
                      <div className="text-xs text-slate-700 mt-1">
                        الجرعة: {item.dosage} • التكرار: {item.frequency} • المدة: {item.duration}
                      </div>
                      {item.instructions && (
                        <div className="text-[11px] text-slate-500 mt-0.5 italic">
                          إرشادات: {item.instructions}
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-mono font-bold bg-slate-100 px-2.5 py-1 rounded-md">
                      الكمية: {item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INVOICE CONTENT */}
          {type === 'invoice' && invoice && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-lg text-slate-900">فاتورة خدمات طبية / Invoice</span>
                <span className="text-xs font-mono font-bold text-slate-700">{invoice.invoiceNumber}</span>
              </div>

              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300 text-slate-700 font-bold bg-slate-50">
                    <th className="py-2 px-3 text-right">#</th>
                    <th className="py-2 px-3 text-right">البيان / الخدمة</th>
                    <th className="py-2 px-3 text-center">الكمية</th>
                    <th className="py-2 px-3 text-left">السعر الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoice.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-2 px-3 font-mono">{idx + 1}</td>
                      <td className="py-2 px-3 font-semibold">{item.descriptionAr}</td>
                      <td className="py-2 px-3 text-center font-mono">{item.quantity}</td>
                      <td className="py-2 px-3 text-left font-mono font-bold">{formatJOD(item.total, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end pt-4 border-t border-slate-200">
                <div className="w-64 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>المجموع الفرعي:</span>
                    <span className="font-mono">{formatJOD(invoice.subtotal, lang)}</span>
                  </div>
                  {invoice.insuranceShare > 0 && (
                    <div className="flex justify-between text-blue-700 font-semibold">
                      <span>تغطية التأمين:</span>
                      <span className="font-mono">-{formatJOD(invoice.insuranceShare, lang)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t">
                    <span>المبلغ المستحق على المريض:</span>
                    <span className="font-mono">{formatJOD(invoice.patientShare, lang)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-600">
                    <span>المدفوع:</span>
                    <span className="font-mono">{formatJOD(invoice.paidAmount, lang)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MEDICAL CERTIFICATE CONTENT */}
          {type === 'certificate' && certificate && (
            <div className="space-y-6">
              <div className="text-center my-4">
                <h2 className="text-lg font-black text-slate-900 underline decoration-2 underline-offset-4">
                  {certificate.type === 'sick_leave' ? 'تقرير إجازة مرضية رسمية' : 'تقرير طبي ومعاينة'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">رقم المستند: {certificate.certificateNumber}</p>
              </div>

              <div className="text-sm leading-relaxed space-y-4 text-slate-800">
                <p>
                  يشهد الطبيب الموقّع أدناه بأنه قام بمعاينة المريض/ة <strong className="font-bold text-slate-900">{certificate.patientNameAr}</strong> الحامل للرقم الوطني <strong className="font-mono">{certificate.nationalId}</strong> بتاريخ {formatDate(certificate.issueDate, lang)}.
                </p>

                {certificate.type === 'sick_leave' && (
                  <div className="p-4 bg-blue-50/80 rounded-xl border border-blue-200 font-semibold text-blue-900">
                    بناءً على المعاينة الطبية، يوصى بمنح المريض إجازة مرضية لمدة ({certificate.daysOfRest}) أيام استراحة، تبدأ من تاريخ {formatDate(certificate.startDate || '', lang)} ولغاية {formatDate(certificate.endDate || '', lang)}.
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase text-slate-500 mb-1">الملخص الطبي والتشخيص:</h4>
                  <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                    {certificate.diagnosisSummary}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase text-slate-500 mb-1">التوصيات الطبية:</h4>
                  <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                    {certificate.recommendations}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Signature Box */}
          <div className="mt-12 pt-6 border-t border-slate-200 flex items-end justify-between">
            <div className="text-[10px] text-slate-400">
              مستند معتمد إلكترونياً عبر منصة JClinic الأردن
              <br />
              تم الإصدار بتاريخ {formatDate(new Date().toISOString(), lang)}
            </div>
            <div className="text-center text-xs">
              <div className="font-bold text-slate-900">
                {doctor?.nameAr || 'اسم الطبيب والمعالج'}
              </div>
              <div className="text-[11px] text-slate-500">
                {doctor?.specialty || 'توقيع وختم العيادة'}
              </div>
              <div className="h-12 w-32 mx-auto border-b border-dashed border-slate-400 mt-2 flex items-center justify-center text-slate-300 italic text-[10px]">
                [توقيع وختم معتمد]
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
