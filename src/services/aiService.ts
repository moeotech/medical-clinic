import { GoogleGenAI } from '@google/genai';
import { Patient, Consultation, LabOrder, RadiologyOrder } from '../types';

export class AIService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : '');
    if (apiKey) {
      try {
        this.ai = new GoogleGenAI({ apiKey });
      } catch (e) {
        console.warn('Gemini API initialization warning:', e);
      }
    }
  }

  public async generateClinicalSummary(
    patient: Patient,
    consultations: Consultation[],
    labs: LabOrder[],
    radiology: RadiologyOrder[],
    lang: 'ar' | 'en' = 'ar'
  ): Promise<string> {
    const prompt = `
You are an expert physician assistant inside JClinic EMR. Generate a concise, highly readable clinical summary for the attending physician for patient:
Name: ${patient.nameAr} (${patient.nameEn})
Age/DOB: ${patient.dateOfBirth}
Gender: ${patient.gender}
Blood Group: ${patient.bloodType || 'Not specified'}
Known Allergies: ${patient.allergies.map(a => `${a.allergen} (${a.severity})`).join(', ') || 'None reported'}
Chronic Diseases: ${patient.chronicDiseases.join(', ') || 'None reported'}

Past Consultations Count: ${consultations.length}
Recent Diagnoses: ${consultations.flatMap(c => c.diagnoses.map(d => d.titleAr)).join(', ') || 'None'}
Recent Lab Orders Count: ${labs.length}
Recent Radiology Orders Count: ${radiology.length}

Please output a structured clinical summary in ${lang === 'ar' ? 'Arabic' : 'English'} covering:
1. Executive Health Overview & Alerts
2. Key Chronic Conditions & Allergy Warnings
3. Recent Medical Encounters & Diagnoses
4. Recommendations & Suggested Monitoring Items for today's visit.

IMPORTANT: Do not make final clinical decisions or autonomously order medications. Keep formatting clean with bullet points.
`;

    if (this.ai) {
      try {
        const response = await this.ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        if (response.text) {
          return response.text;
        }
      } catch (err) {
        console.warn('Gemini API call error, falling back to smart local summarizer:', err);
      }
    }

    // Smart Local Fallback
    if (lang === 'ar') {
      return `📋 **ملخص السجل الطبي الذكي لـ ${patient.nameAr}**:
• **الحساسية والتحذيرات**: ${patient.hasAllergyAlert ? `⚠️ تحذير حرج: حساسية مسجلة لـ ${patient.allergies.map(a => a.allergen).join(', ')}` : 'لا توجد حساسية دوائية مسجلة حادة.'}
• **الأمراض المزمنة**: ${patient.chronicDiseases.length > 0 ? patient.chronicDiseases.join(' | ') : 'لا توجد أمراض مزمنة مسجلة.'}
• **التاريخ الطبي والسابق**: تم إجراء ${consultations.length} معاينة سابقة. أهم التشخيصات: ${consultations.flatMap(c => c.diagnoses.map(d => d.titleAr)).join('، ') || 'لا توجد تشخيصات مسجلة مؤخراً.'}
• **التحاليل والأشعة**: ${labs.length} طلبات تحاليل مخبرية و ${radiology.length} فحوصات شعاعية مسجلة.
• **توصية الطبيب**: يوصى بمراجعة قياسات ضغط الدم والعلائم الحيوية اليوم والتحقق من الانتظام في الأدوية.`;
    } else {
      return `📋 **AI Clinical Record Summary for ${patient.nameEn}**:
• **Allergies & Alerts**: ${patient.hasAllergyAlert ? `⚠️ CRITICAL: Known Allergies to ${patient.allergies.map(a => a.allergen).join(', ')}` : 'No severe drug allergies reported.'}
• **Chronic Conditions**: ${patient.chronicDiseases.length > 0 ? patient.chronicDiseases.join(' | ') : 'No recorded chronic conditions.'}
• **Encounters & Diagnoses**: ${consultations.length} prior visits. Recent diagnoses: ${consultations.flatMap(c => c.diagnoses.map(d => d.titleEn || d.titleAr)).join(', ') || 'None'}
• **Labs & Imaging**: ${labs.length} lab orders and ${radiology.length} radiology scans on record.
• **Clinical Note**: Review vital signs and medication adherence during today's consultation.`;
    }
  }
}

export const aiService = new AIService();
