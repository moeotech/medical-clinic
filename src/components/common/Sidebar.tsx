import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  Stethoscope,
  FileCheck,
  Pill,
  Receipt,
  Building,
  BarChart3,
  DollarSign,
  ShieldAlert,
  Settings,
  Server,
  FlaskConical,
  Activity,
  CreditCard,
  Briefcase,
  ChevronDown,
  UserCheck,
  Plus,
  Sparkles,
  ArrowRightLeft
} from 'lucide-react';
import { UserRole } from '../../types';

export type ActiveTab =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'waitingRoom'
  | 'consultations'
  | 'laboratory'
  | 'radiology'
  | 'prescriptions'
  | 'billing'
  | 'insurance'
  | 'expenses'
  | 'reports'
  | 'auditLogs'
  | 'settings'
  | 'superAdmin';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

interface NavItem {
  id: ActiveTab;
  labelAr: string;
  labelEn: string;
  icon: React.ReactNode;
  roles: UserRole[];
  category: 'overview' | 'clinical' | 'ancillary' | 'finance' | 'admin';
}

// Strictly Filtered Navigation Items per Role
const NAV_ITEMS: NavItem[] = [
  // Overview & Core
  {
    id: 'dashboard',
    labelAr: 'لوحة التحكم الرئيسية',
    labelEn: 'Dashboard Overview',
    icon: <LayoutDashboard className="w-4 h-4" />,
    roles: ['super_admin', 'clinic_owner', 'branch_manager', 'doctor', 'nurse', 'receptionist', 'accountant', 'lab_staff', 'radiology_staff'],
    category: 'overview',
  },
  {
    id: 'appointments',
    labelAr: 'جدول المواعيد والحجوزات',
    labelEn: 'Appointments Calendar',
    icon: <Calendar className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager', 'doctor', 'nurse', 'receptionist'],
    category: 'overview',
  },
  {
    id: 'waitingRoom',
    labelAr: 'غرفة الانتظار وقياس الحيويات',
    labelEn: 'Live Waiting Queue & Vitals',
    icon: <Clock className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager', 'doctor', 'nurse', 'receptionist'],
    category: 'overview',
  },
  {
    id: 'patients',
    labelAr: 'سجل المرضى (EMR)',
    labelEn: 'Patient Directory EMR',
    icon: <Users className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager', 'doctor', 'nurse', 'receptionist', 'lab_staff', 'radiology_staff'],
    category: 'overview',
  },

  // Clinical Care (Medical Desk)
  {
    id: 'consultations',
    labelAr: 'المعاينة والتشخيص (SOAP)',
    labelEn: 'Medical Consultations',
    icon: <Stethoscope className="w-4 h-4" />,
    roles: ['clinic_owner', 'doctor'],
    category: 'clinical',
  },
  {
    id: 'prescriptions',
    labelAr: 'الوصفات الطبية (E-Rx)',
    labelEn: 'E-Prescriptions & Rx',
    icon: <Pill className="w-4 h-4" />,
    roles: ['clinic_owner', 'doctor', 'nurse', 'receptionist'],
    category: 'clinical',
  },

  // Ancillary Diagnostics (Labs & Scans)
  {
    id: 'laboratory',
    labelAr: 'جدول التحاليل والمختبر',
    labelEn: 'Laboratory & Tests',
    icon: <FlaskConical className="w-4 h-4" />,
    roles: ['clinic_owner', 'doctor', 'lab_staff'],
    category: 'ancillary',
  },
  {
    id: 'radiology',
    labelAr: 'الأشعة والتصوير الشعاعي',
    labelEn: 'Radiology & Imaging',
    icon: <FileCheck className="w-4 h-4" />,
    roles: ['clinic_owner', 'doctor', 'radiology_staff'],
    category: 'ancillary',
  },

  // Financial Desk
  {
    id: 'billing',
    labelAr: 'الفواتير ونقطة البيع (POS)',
    labelEn: 'Billing & Cashier',
    icon: <Receipt className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager', 'receptionist', 'accountant'],
    category: 'finance',
  },
  {
    id: 'insurance',
    labelAr: 'مطالبات التأمين الأردني',
    labelEn: 'Insurance Claims',
    icon: <Building className="w-4 h-4" />,
    roles: ['clinic_owner', 'accountant'],
    category: 'finance',
  },
  {
    id: 'expenses',
    labelAr: 'المصروفات التشغيلية',
    labelEn: 'Operating Expenses',
    icon: <DollarSign className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager', 'accountant'],
    category: 'finance',
  },

  // System & Management Desk
  {
    id: 'reports',
    labelAr: 'التقارير والإحصائيات',
    labelEn: 'Analytics & Reports',
    icon: <BarChart3 className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager', 'accountant', 'lab_staff', 'radiology_staff', 'super_admin'],
    category: 'admin',
  },
  {
    id: 'auditLogs',
    labelAr: 'سجل الرقابة والأمان',
    labelEn: 'Security Audit Trail',
    icon: <ShieldAlert className="w-4 h-4" />,
    roles: ['clinic_owner', 'super_admin'],
    category: 'admin',
  },
  {
    id: 'settings',
    labelAr: 'إعدادات العيادة والفروع',
    labelEn: 'Clinic & Branch Settings',
    icon: <Settings className="w-4 h-4" />,
    roles: ['clinic_owner', 'branch_manager'],
    category: 'admin',
  },
  {
    id: 'superAdmin',
    labelAr: 'إدارة منصة SaaS',
    labelEn: 'SaaS Master Admin',
    icon: <Server className="w-4 h-4" />,
    roles: ['super_admin'],
    category: 'admin',
  },
];

const CATEGORY_TITLES: Record<string, { ar: string; en: string }> = {
  overview: { ar: 'الرئيسية والعمليات', en: 'Core Workflows' },
  clinical: { ar: 'الرعاية السريرية', en: 'Clinical Care' },
  ancillary: { ar: 'المختبر والأشعة', en: 'Diagnostics & Labs' },
  finance: { ar: 'المالية والتأمين', en: 'Finance & Claims' },
  admin: { ar: 'الإدارة والنظام', en: 'Management & SaaS' },
};

// Custom Visual Meta and Quick Action per Role
const ROLE_DETAILS: Record<
  UserRole,
  {
    portalTitleAr: string;
    portalTitleEn: string;
    badgeClass: string;
    bgAccent: string;
    icon: React.ReactNode;
    quickActionAr?: string;
    quickActionTab?: ActiveTab;
  }
> = {
  super_admin: {
    portalTitleAr: 'بوابة إدارة منصة SaaS',
    portalTitleEn: 'SaaS Platform Admin Portal',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    bgAccent: 'bg-purple-600 text-white',
    icon: <Server className="w-4 h-4 text-purple-600 shrink-0" />,
    quickActionAr: '+ إضافة عيادة SaaS جديد',
    quickActionTab: 'superAdmin',
  },
  clinic_owner: {
    portalTitleAr: 'بوابة مالك العيادة والمدير الطبي',
    portalTitleEn: 'Medical Director Portal',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    bgAccent: 'bg-[#0284C7] text-white',
    icon: <Briefcase className="w-4 h-4 text-[#0284C7] shrink-0" />,
    quickActionAr: '⚡ بدء معاينة جديدة',
    quickActionTab: 'consultations',
  },
  branch_manager: {
    portalTitleAr: 'بوابة إدارة الفرع',
    portalTitleEn: 'Branch Management Portal',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    bgAccent: 'bg-blue-600 text-white',
    icon: <Building className="w-4 h-4 text-blue-600 shrink-0" />,
    quickActionAr: '+ إضافة مصروف تشغيلي',
    quickActionTab: 'expenses',
  },
  doctor: {
    portalTitleAr: 'بوابة الطبيب المعالج',
    portalTitleEn: 'Physician Portal',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    bgAccent: 'bg-emerald-600 text-white',
    icon: <Stethoscope className="w-4 h-4 text-emerald-600 shrink-0" />,
    quickActionAr: '🩺 بدء معاينة مريض',
    quickActionTab: 'consultations',
  },
  nurse: {
    portalTitleAr: 'بوابة التمريض والحيويات',
    portalTitleEn: 'Clinical Nursing Portal',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    bgAccent: 'bg-teal-600 text-white',
    icon: <Activity className="w-4 h-4 text-teal-600 shrink-0" />,
    quickActionAr: '⏱️ أخذ العلامات الحيوية',
    quickActionTab: 'waitingRoom',
  },
  receptionist: {
    portalTitleAr: 'بوابة الاستقبال والمواعيد',
    portalTitleEn: 'Reception & Intake Portal',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    bgAccent: 'bg-orange-600 text-white',
    icon: <Users className="w-4 h-4 text-orange-600 shrink-0" />,
    quickActionAr: '📅 حجز موعد جديد',
    quickActionTab: 'appointments',
  },
  accountant: {
    portalTitleAr: 'بوابة المحاسبة والمالية',
    portalTitleEn: 'Finance & Accounting Portal',
    badgeClass: 'bg-green-50 text-green-800 border-green-200',
    bgAccent: 'bg-green-600 text-white',
    icon: <CreditCard className="w-4 h-4 text-green-600 shrink-0" />,
    quickActionAr: '🧾 تحصيل فاتورة جديدة',
    quickActionTab: 'billing',
  },
  lab_staff: {
    portalTitleAr: 'بوابة المختبر والتحاليل',
    portalTitleEn: 'Laboratory Specialist Portal',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    bgAccent: 'bg-cyan-600 text-white',
    icon: <FlaskConical className="w-4 h-4 text-cyan-600 shrink-0" />,
    quickActionAr: '🧪 إدخال نتيجة فحص',
    quickActionTab: 'laboratory',
  },
  radiology_staff: {
    portalTitleAr: 'بوابة الأشعة والتصوير',
    portalTitleEn: 'Radiology Tech Portal',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    bgAccent: 'bg-indigo-600 text-white',
    icon: <FileCheck className="w-4 h-4 text-indigo-600 shrink-0" />,
    quickActionAr: '🩻 رفع تقرير أشعة',
    quickActionTab: 'radiology',
  },
};

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, currentClinic, switchUserRole } = useAuth();
  const { lang } = useLanguage();
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const role = currentUser.role || 'clinic_owner';
  const roleMeta = ROLE_DETAILS[role] || ROLE_DETAILS.clinic_owner;

  // Filter navigation items tailored ONLY to the active user's role
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  // Automatically switch tab if current activeTab is not permitted for the role
  useEffect(() => {
    const allowedIds = visibleItems.map((item) => item.id);
    if (allowedIds.length > 0 && !allowedIds.includes(activeTab)) {
      setActiveTab(allowedIds[0]);
    }
  }, [role, activeTab, visibleItems, setActiveTab]);

  // Group visible items by category
  const categories = Array.from(new Set(visibleItems.map((item) => item.category)));

  const rolesList: { role: UserRole; titleAr: string; titleEn: string }[] = [
    { role: 'super_admin', titleAr: 'إدارة المنصة (SaaS Admin)', titleEn: 'Platform Admin' },
    { role: 'clinic_owner', titleAr: 'مالك العيادة / المدير الطبي', titleEn: 'Clinic Owner' },
    { role: 'doctor', titleAr: 'طبيب معالج (Doctor)', titleEn: 'Attending Physician' },
    { role: 'nurse', titleAr: 'قسم التمريض (Nurse)', titleEn: 'Nurse' },
    { role: 'receptionist', titleAr: 'قسم الاستقبال (Receptionist)', titleEn: 'Receptionist' },
    { role: 'accountant', titleAr: 'قسم المحاسبة (Accountant)', titleEn: 'Accountant' },
    { role: 'lab_staff', titleAr: 'فني المختبر (Lab Staff)', titleEn: 'Lab Tech' },
    { role: 'radiology_staff', titleAr: 'فني الأشعة (Radiology)', titleEn: 'Radiology Tech' },
  ];

  return (
    <aside className="w-64 bg-white text-[#1F2937] flex flex-col shrink-0 border-l border-[#E5E7EB] min-h-[calc(100vh-4rem)] p-4 select-none relative">
      {/* Brand & Clinic Name */}
      <div className="pb-3 mb-3 border-b border-[#E5E7EB] flex items-center justify-between">
        <div>
          <div className="text-xl font-black text-[#0284C7] tracking-tight flex items-center gap-1.5">
            <span>JClinic</span>
            <span className="w-2 h-2 rounded-full bg-[#F97316] inline-block"></span>
          </div>
          <div className="text-xs font-bold text-[#1F2937] truncate mt-0.5">
            {lang === 'ar' ? currentClinic.nameAr : currentClinic.nameEn}
          </div>
        </div>
      </div>

      {/* Role Identity & Interactive Portal Badge */}
      <div className="relative mb-4">
        <button
          onClick={() => setShowRoleMenu(!showRoleMenu)}
          className={`w-full p-2.5 rounded-xl border flex items-center justify-between gap-2 text-right transition-all cursor-pointer shadow-2xs ${roleMeta.badgeClass} hover:opacity-95`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {roleMeta.icon}
            <div className="min-w-0 text-right">
              <div className="text-[11px] font-black tracking-wide truncate">
                {lang === 'ar' ? roleMeta.portalTitleAr : roleMeta.portalTitleEn}
              </div>
              <div className="text-[10px] text-gray-600 font-mono truncate font-semibold">
                {currentUser.nameAr || currentUser.nameEn}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-gray-500 shrink-0">
            <ArrowRightLeft className="w-3.5 h-3.5 opacity-60" />
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </button>

        {/* Dropdown Role Switcher directly in Sidebar */}
        {showRoleMenu && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E5E7EB] rounded-xl shadow-xl z-50 p-2 space-y-1 animate-fade-in max-h-64 overflow-y-auto">
            <div className="text-[10px] font-mono font-bold text-[#6B7280] px-2 py-1 uppercase tracking-wider border-b">
              {lang === 'ar' ? 'تبديل دور المستخدم الفوري:' : 'Switch Active User Role:'}
            </div>
            {rolesList.map((r) => (
              <button
                key={r.role}
                onClick={() => {
                  switchUserRole(r.role);
                  setShowRoleMenu(false);
                }}
                className={`w-full text-right px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between hover:bg-gray-100 transition-colors ${
                  role === r.role ? 'bg-[#E0F2FE] text-[#0284C7]' : 'text-[#374151]'
                }`}
              >
                <span>{lang === 'ar' ? r.titleAr : r.titleEn}</span>
                {role === r.role && <UserCheck className="w-3.5 h-3.5 text-[#0284C7]" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action Button for Role */}
      {roleMeta.quickActionAr && roleMeta.quickActionTab && (
        <button
          onClick={() => setActiveTab(roleMeta.quickActionTab!)}
          className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 mb-4 shadow-2xs transition-all cursor-pointer ${roleMeta.bgAccent}`}
        >
          <span>{roleMeta.quickActionAr}</span>
        </button>
      )}

      {/* Categorized Tailored Nav List */}
      <nav className="flex-1 space-y-4 overflow-y-auto pr-1">
        {categories.map((catKey) => {
          const itemsInCat = visibleItems.filter((item) => item.category === catKey);
          if (itemsInCat.length === 0) return null;

          return (
            <div key={catKey} className="space-y-1">
              <div className="px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#9CA3AF]">
                {lang === 'ar' ? CATEGORY_TITLES[catKey].ar : CATEGORY_TITLES[catKey].en}
              </div>
              {itemsInCat.map((item) => {
                const isActive = activeTab === item.id;
                const label = lang === 'ar' ? item.labelAr : item.labelEn;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-start gap-2.5 px-3 py-2 text-xs transition-all text-right rounded-lg border ${
                      isActive
                        ? 'bg-[#FFF7ED] text-[#F97316] border-[#F97316] font-bold shadow-2xs'
                        : 'bg-transparent text-[#4B5563] border-transparent hover:bg-[#F9FAFB] hover:text-[#1F2937] font-medium'
                    }`}
                  >
                    <span className={`shrink-0 ${isActive ? 'text-[#F97316]' : 'text-[#6B7280]'}`}>
                      {item.icon}
                    </span>
                    <span className="truncate whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer system tag */}
      <div className="pt-3 mt-3 border-t border-[#E5E7EB] font-mono text-[10px] text-[#9CA3AF] text-center uppercase tracking-widest bg-[#F9FAFB] py-2 rounded-md">
        {visibleItems.length} {lang === 'ar' ? 'خيارات مخصصة لدورك' : 'Tailored items for your role'}
      </div>
    </aside>
  );
};



