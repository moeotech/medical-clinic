import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { Building2, Plus, UserCheck, ShieldCheck, CheckCircle2, User, ArrowLeftRight } from 'lucide-react';

export const SuperAdminDashboard: React.FC = () => {
  const { lang } = useLanguage();
  const { currentUser, switchUser } = useAuth();
  
  const [clinics, setClinics] = useState(() => dbService.getClinics());
  const allUsers = dbService.getUsers('system');
  const logs = dbService.getAuditLogs('system');

  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State for creating Clinic + Owner
  const [formData, setFormData] = useState({
    clinicNameAr: '',
    clinicNameEn: '',
    primaryPhone: '+962 6 ',
    email: '',
    subscriptionPlan: 'professional' as 'starter' | 'professional' | 'enterprise',
    governorate: 'عمان',
    city: 'عمان',
    ownerNameAr: '',
    ownerNameEn: '',
    ownerEmail: '',
    ownerPhone: '+962 7 ',
    specialty: 'المدير الطبي والمالك',
  });

  const handleCreateClinicAndOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clinicNameAr || !formData.ownerNameAr || !formData.ownerEmail) {
      alert(lang === 'ar' ? 'يرجى تعبئة كافة الحقول المطلوبة (اسم العيادة، اسم مالك العيادة، وبريده)' : 'Please fill all required fields');
      return;
    }

    const { clinic, owner } = dbService.createClinicAndOwner(formData, currentUser);
    
    // Refresh local list
    setClinics(dbService.getClinics());
    setShowAddModal(false);
    
    // Reset form
    setFormData({
      clinicNameAr: '',
      clinicNameEn: '',
      primaryPhone: '+962 6 ',
      email: '',
      subscriptionPlan: 'professional',
      governorate: 'عمان',
      city: 'عمان',
      ownerNameAr: '',
      ownerNameEn: '',
      ownerEmail: '',
      ownerPhone: '+962 7 ',
      specialty: 'المدير الطبي والمالك',
    });

    setToastMessage(
      lang === 'ar'
        ? `تم إنشاء العيادة (${clinic.nameAr}) وتعيين المالك (${owner.nameAr}) بنجاح!`
        : `Successfully created clinic ${clinic.nameEn} and assigned owner ${owner.nameEn}!`
    );

    setTimeout(() => setToastMessage(null), 5000);
  };

  return (
    <div className="space-y-8">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] p-4 rounded-xl flex items-center gap-3 text-[#059669] text-sm font-bold shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <span className="neo-tag text-[#0284C7] bg-[#E0F2FE]">SAAS PLATFORM ADMINISTRATION</span>
          <h1 className="text-3xl font-extrabold text-[#1F2937] tracking-tight mt-1">
            {lang === 'ar' ? 'لوحة تحكم منصة JClinic (SaaS Master)' : 'JClinic SaaS Master Dashboard'}
          </h1>
          <p className="text-[#6B7280] text-sm mt-1 font-medium">
            {lang === 'ar' ? 'إدارة المستأجرين، إنشاء العيادات، وتعيين حسابات مالكي العيادات' : 'Manage clinic tenants, provision clinics, and create clinic owners'}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary neo-btn-primary px-5 py-3 text-xs font-bold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? '+ إضافة عيادة جديدة وتعيين المالك' : '+ Create Clinic & Owner Account'}</span>
        </button>
      </header>

      {/* Stats row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card neo-card p-6">
          <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-2">
            {lang === 'ar' ? 'إجمالي العيادات المسجلة' : 'REGISTERED CLINICS'}
          </span>
          <div className="stat-value text-4xl font-bold font-mono text-[#0284C7]">
            {clinics.length} عيادات
          </div>
        </div>

        <div className="card neo-card p-6">
          <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-2">
            {lang === 'ar' ? 'إجمالي مستخدمي النظام' : 'TOTAL SYSTEM USERS'}
          </span>
          <div className="stat-value text-4xl font-bold font-mono text-[#0284C7]">
            {allUsers.length} مستخدم
          </div>
        </div>

        <div className="card neo-card p-6">
          <span className="label font-mono text-xs uppercase tracking-widest text-[#6B7280] block mb-2">
            {lang === 'ar' ? 'سجل الرقابة والأمان' : 'AUDIT TRAILS'}
          </span>
          <div className="stat-value text-4xl font-bold font-mono text-[#0284C7]">
            {logs.length} سجلاً
          </div>
        </div>
      </section>

      {/* Tenant List */}
      <section className="card neo-card p-6 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
          <h2 className="text-xl font-bold text-[#1F2937] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#0284C7]" />
            <span>{lang === 'ar' ? 'قائمة المستأجرين ومالكي العيادات (Tenants & Clinic Owners)' : 'Registered Clinic Tenants & Owners'}</span>
          </h2>
          <span className="text-xs font-mono text-[#6B7280] bg-[#F3F4F6] px-3 py-1 rounded-md font-semibold">
            {clinics.length} Multi-tenant Nodes
          </span>
        </div>

        <div className="space-y-5">
          {clinics.map((c) => {
            const ownerUser = allUsers.find((u) => u.clinicId === c.id && u.role === 'clinic_owner');

            return (
              <div
                key={c.id}
                className="tenant-row border border-[#E5E7EB] p-6 rounded-xl space-y-4 bg-white hover:border-[#D1D5DB] transition-all shadow-2xs"
              >
                {/* Clinic Header Info */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#F3F4F6] pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-lg text-[#1F2937]">
                        {lang === 'ar' ? c.nameAr : c.nameEn}
                      </span>
                      <span className="bg-[#ECFDF5] text-[#059669] px-3 py-0.5 rounded-full font-bold text-xs border border-[#A7F3D0]">
                        {c.subscriptionStatus.toUpperCase()}
                      </span>
                      <span className="bg-[#F3F4F6] text-[#4B5563] px-2.5 py-0.5 rounded-md font-mono text-[11px] font-semibold">
                        {c.subscriptionPlan.toUpperCase()}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-[#6B7280] mt-1.5 flex items-center gap-4 flex-wrap">
                      <span>ID العيادة: <strong className="text-[#1F2937]">{c.id}</strong></span>
                      <span>الهاتف: <strong className="text-[#1F2937]">{c.primaryPhone}</strong></span>
                      <span>البريد: <strong className="text-[#1F2937]">{c.email}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Owner User Card */}
                <div className="bg-[#F9FAFB] border border-[#E5E7EB] p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center font-bold shrink-0 border border-[#BAE6FD]">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-mono text-[#6B7280] font-bold uppercase tracking-wider">
                        {lang === 'ar' ? 'مالك العيادة والمدير الطبي المعتمد' : 'Assigned Clinic Owner Account'}
                      </div>
                      <div className="text-sm font-bold text-[#1F2937] mt-0.5">
                        {ownerUser ? (lang === 'ar' ? ownerUser.nameAr : ownerUser.nameEn) : 'لم يتم تعيين مالك'}
                      </div>
                      {ownerUser && (
                        <div className="text-xs text-[#6B7280] font-mono mt-0.5 flex items-center gap-3 flex-wrap">
                          <span>البريد: <strong className="text-[#0284C7]">{ownerUser.email}</strong></span>
                          <span>الجوال: <strong>{ownerUser.phone}</strong></span>
                          {ownerUser.specialty && <span>التخصص: <strong>{ownerUser.specialty}</strong></span>}
                          {ownerUser.licenseNumber && <span>ترخيص: <strong>{ownerUser.licenseNumber}</strong></span>}
                        </div>
                      )}
                    </div>
                  </div>

                  {ownerUser && (
                    <button
                      onClick={() => switchUser(ownerUser.id)}
                      className="neo-btn bg-[#0284C7] text-white hover:bg-[#0369A1] px-4 py-2 text-xs font-bold flex items-center gap-2 shrink-0 rounded-lg shadow-2xs"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'دخول آلي كمالك العيادة' : 'Login as Owner'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal for adding Clinic and Clinic Owner User */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#1F2937]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white p-6 rounded-2xl max-w-2xl w-full border border-[#E5E7EB] shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E7EB]">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-2.5 py-1 rounded-md">
                  TENANT & CLINIC OWNER PROVISIONING
                </span>
                <h3 className="font-bold text-2xl text-[#1F2937] mt-1">
                  إضافة مستأجر عيادة جديد وتعيين المالك
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#6B7280] hover:text-[#1F2937] font-bold text-lg p-2"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateClinicAndOwner} className="space-y-6">
              {/* SECTION 1: CLINIC DETAILS */}
              <div className="space-y-4">
                <div className="text-xs font-bold font-mono text-[#0284C7] uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-[#E5E7EB]">
                  <Building2 className="w-4 h-4" />
                  <span>1. بيانات العيادة / المركز الطبي (Clinic Tenant)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      اسم العيادة بالعربية <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: مجمع الشميساني الطبي الشامل"
                      value={formData.clinicNameAr}
                      onChange={(e) => setFormData({ ...formData, clinicNameAr: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      اسم العيادة بالإنجليزية (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Shmeisani Medical Center"
                      value={formData.clinicNameEn}
                      onChange={(e) => setFormData({ ...formData, clinicNameEn: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      هاتف العيادة الرئيسي <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.primaryPhone}
                      onChange={(e) => setFormData({ ...formData, primaryPhone: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-mono rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      بريد العيادة الرسمي <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="info@clinic.jo"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-mono rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">المحافظة والمدينة</label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={formData.governorate}
                        onChange={(e) => setFormData({ ...formData, governorate: e.target.value, city: e.target.value })}
                        className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                      >
                        <option value="عمان">عمان (Amman)</option>
                        <option value="إربد">إربد (Irbid)</option>
                        <option value="الزرقاء">الزرقاء (Zarqa)</option>
                        <option value="العقبة">العقبة (Aqaba)</option>
                        <option value="السلط">السلط (Salt)</option>
                        <option value="مأدبا">مأدبا (Madaba)</option>
                      </select>
                      <input
                        type="text"
                        placeholder="المنطقة / الشارع"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">باقة الاشتراك (SaaS Tier)</label>
                    <select
                      value={formData.subscriptionPlan}
                      onChange={(e) => setFormData({ ...formData, subscriptionPlan: e.target.value as any })}
                      className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                    >
                      <option value="starter">الباقة الأساسية (Starter - 1 Clinic Branch)</option>
                      <option value="professional">الباقة الاحترافية (Professional - Multi-branch)</option>
                      <option value="enterprise">باقة المؤسسات (Enterprise Pro - Full Suite)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: CLINIC OWNER USER DETAILS */}
              <div className="space-y-4 pt-2">
                <div className="text-xs font-bold font-mono text-[#F97316] uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-[#E5E7EB]">
                  <UserCheck className="w-4 h-4" />
                  <span>2. بيانات حساب مالك العيادة والمدير الطبي (Clinic Owner User Account)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      اسم المالك / الطبيب بالعربية <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: د. سامر الحوراني"
                      value={formData.ownerNameAr}
                      onChange={(e) => setFormData({ ...formData, ownerNameAr: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      الاسم بالإنجليزية (Owner English Name)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Samer Al-Hourani"
                      value={formData.ownerNameEn}
                      onChange={(e) => setFormData({ ...formData, ownerNameEn: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      البريد الإلكتروني لتسجيل الدخول <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="dr.samer@shmeisani.jo"
                      value={formData.ownerEmail}
                      onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-mono rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      رقم الجوال الشخصي <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.ownerPhone}
                      onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-mono rounded-lg border-[#D1D5DB]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      التخصص الطبي / المسمى الوظيفي
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: استشاري طب وجراحة القلب والأوعية الدموية - المدير الطبي"
                      value={formData.specialty}
                      onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                      className="w-full neo-input p-2.5 text-xs font-semibold rounded-lg border-[#D1D5DB]"
                    />
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="neo-btn px-5 py-2.5 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="neo-btn-primary px-6 py-2.5 text-xs font-bold flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>حفظ وإنشاء العيادة مع المالك</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


