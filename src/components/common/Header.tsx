import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Globe,
  Building2,
  UserCheck,
  Search,
  MapPin
} from 'lucide-react';
import { UserRole } from '../../types';

interface HeaderProps {
  onSearchQuery?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onSearchQuery }) => {
  const {
    currentUser,
    currentClinic,
    activeBranchId,
    setActiveBranchId,
    switchUserRole,
    switchClinic,
    allClinics,
    availableBranches
  } = useAuth();

  const { lang, toggleLang, t, isRtl } = useLanguage();

  const rolesList: { role: UserRole; labelAr: string; labelEn: string }[] = [
    { role: 'clinic_owner', labelAr: 'مالك العيادة', labelEn: 'Clinic Owner' },
    { role: 'doctor', labelAr: 'طبيب معالج', labelEn: 'Doctor' },
    { role: 'nurse', labelAr: 'ممرض / ممرضة', labelEn: 'Nurse' },
    { role: 'receptionist', labelAr: 'استقبال', labelEn: 'Reception' },
    { role: 'accountant', labelAr: 'محاسب', labelEn: 'Accountant' },
    { role: 'lab_staff', labelAr: 'مختبر', labelEn: 'Lab Tech' },
    { role: 'radiology_staff', labelAr: 'أشعة', labelEn: 'Radiology' },
    { role: 'super_admin', labelAr: 'SaaS Admin', labelEn: 'SaaS Admin' },
  ];

  return (
    <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-30 shadow-xs">
      {/* Top Bar Contract - Single functional row with 3 zones */}
      <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        
        {/* Zone 1: Clinic / Tenant Brand Info */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 bg-[#0284C7] text-white rounded-lg flex items-center justify-center font-bold text-lg tracking-tight shadow-xs">
            J
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#1F2937] text-lg tracking-tight whitespace-nowrap">
              {lang === 'ar' ? currentClinic.nameAr : currentClinic.nameEn}
            </span>
            <span className="neo-tag">
              SYSTEM V2.5
            </span>
          </div>

          {/* Clinic Switcher */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#6B7280] pl-3 border-l border-[#E5E7EB] ml-2 font-mono">
            <Building2 className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
            <select
              value={currentClinic.id}
              onChange={(e) => switchClinic(e.target.value)}
              className="bg-[#F9FAFB] border border-[#E5E7EB] text-xs text-[#1F2937] font-semibold cursor-pointer focus:outline-none px-2 py-1 rounded-md"
            >
              {allClinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'ar' ? c.nameAr : c.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Zone 2: Branch Selector & Quick Search */}
        <div className="flex-1 max-w-md hidden md:flex items-center gap-3">
          {/* Branch selector */}
          <div className="flex items-center gap-1.5 bg-[#F9FAFB] px-2.5 py-1 border border-[#E5E7EB] rounded-md shrink-0 text-xs text-[#1F2937] font-mono font-semibold">
            <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
            <select
              value={activeBranchId}
              onChange={(e) => setActiveBranchId(e.target.value)}
              className="bg-transparent font-semibold cursor-pointer focus:outline-none text-xs text-[#1F2937]"
            >
              <option value="all">{t('all')} {t('selectBranch')}</option>
              {availableBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {lang === 'ar' ? b.nameAr : b.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Search */}
          <div className="relative flex-1">
            <Search className={`w-3.5 h-3.5 text-[#9CA3AF] absolute top-2.5 ${isRtl ? 'right-3' : 'left-3'}`} />
            <input
              type="text"
              placeholder={t('search')}
              onChange={(e) => onSearchQuery?.(e.target.value)}
              className={`w-full text-xs neo-input py-1.5 ${
                isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'
              } text-[#1F2937] placeholder:text-[#9CA3AF]`}
            />
          </div>
        </div>

        {/* Zone 3: Actions & Quick Role Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Quick Role Switcher */}
          <div className="hidden lg:flex items-center gap-1.5 border border-[#E5E7EB] px-2.5 py-1 rounded-md bg-[#F9FAFB]">
            <UserCheck className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#6B7280] shrink-0 whitespace-nowrap">
              {lang === 'ar' ? 'الدور:' : 'Role:'}
            </span>
            <select
              value={currentUser.role}
              onChange={(e) => switchUserRole(e.target.value as UserRole)}
              className="bg-transparent text-xs font-semibold text-[#1F2937] cursor-pointer focus:outline-none"
            >
              {rolesList.map((r) => (
                <option key={r.role} value={r.role}>
                  {lang === 'ar' ? r.labelAr : r.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Language Toggle */}
          <button
            onClick={toggleLang}
            className="neo-btn px-2.5 py-1 text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap"
            title="Switch Language / تغيير اللغة"
          >
            <Globe className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>{t('switchLang')}</span>
          </button>

          {/* User Profile Badge */}
          <div className="flex items-center gap-2.5 pl-3 border-l border-[#E5E7EB]">
            <div className="w-8 h-8 bg-[#1F2937] text-white font-bold flex items-center justify-center text-sm rounded-full">
              {(currentUser.nameEn || currentUser.nameAr).charAt(0)}
            </div>
            <div className="hidden sm:block text-xs text-right">
              <div className="font-bold text-[#1F2937] leading-tight whitespace-nowrap">
                {lang === 'ar' ? currentUser.nameAr : currentUser.nameEn}
              </div>
              <div className="text-[10px] font-mono font-semibold text-[#F97316] uppercase tracking-wider whitespace-nowrap">
                {t(currentUser.role as any)}
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};

