import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { AllergyItem } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface AllergyAlertProps {
  allergies: AllergyItem[];
}

export const AllergyAlertBanner: React.FC<AllergyAlertProps> = ({ allergies }) => {
  const { lang, t } = useLanguage();

  if (!allergies || allergies.length === 0) return null;

  return (
    <div className="bg-[#FFF7ED] text-[#1F2937] border border-[#FFEDD5] p-4 rounded-xl shadow-xs mb-4">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-[#F97316] text-white rounded-lg shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-[#F97316] text-base tracking-tight">
              {t('allergyWarning')}
            </h4>
            <span className="neo-tag-accent">
              {allergies.length} {lang === 'ar' ? 'حساسية مسجلة' : 'Allergies'}
            </span>
          </div>
          <div className="mt-2 space-y-1.5">
            {allergies.map((a) => (
              <div key={a.id} className="text-xs text-[#1F2937] bg-white p-2.5 rounded-lg border border-[#FED7AA] font-semibold flex items-center justify-between">
                <div>
                  <span className="text-[#F97316] font-bold">{a.allergen}</span> — <span className="text-[#4B5563]">{a.reaction}</span>
                </div>
                <span className="neo-tag">[{a.severity.toUpperCase()}]</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TenantIsolationNotice: React.FC<{ clinicName: string }> = ({ clinicName }) => {
  const { lang } = useLanguage();

  return (
    <div className="bg-[#1F2937] text-white px-4 py-2 text-xs font-mono flex items-center justify-between border-b border-[#374151]">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-[#F97316]" />
        <span className="font-medium text-gray-200">
          {lang === 'ar'
            ? `عزل البيانات (SaaS Tenant Isolation) نشط: [${clinicName}]`
            : `Multi-Tenant SaaS Data Isolation Enforced: [${clinicName}]`}
        </span>
      </div>
      <span className="neo-tag-accent text-[10px]">
        ONLINE_ENCRYPTED
      </span>
    </div>
  );
};

