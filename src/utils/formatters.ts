// Jordanian Currency Formatting
export function formatJOD(amount: number, lang: 'ar' | 'en' = 'ar'): string {
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  });
  if (lang === 'ar') {
    return `${formatted} د.أ`;
  }
  return `${formatted} JOD`;
}

// Jordanian Phone Number Formatter
export function formatJordanPhone(phone: string): string {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('962')) {
    return `+962 ${cleaned.slice(3, 4)} ${cleaned.slice(4, 8)} ${cleaned.slice(8)}`;
  }
  if (cleaned.startsWith('07')) {
    return `+962 ${cleaned.slice(1, 2)} ${cleaned.slice(2, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
}

// Calculate Age from Date of Birth
export function calculateAge(dobString: string, lang: 'ar' | 'en' = 'ar'): string {
  if (!dobString) return '';
  const dob = new Date(dobString);
  const now = new Date();
  let years = now.getFullYear() - dob.getFullYear();
  let months = now.getMonth() - dob.getMonth();
  
  if (months < 0 || (months === 0 && now.getDate() < dob.getDate())) {
    years--;
    months += 12;
  }

  if (years === 0) {
    return lang === 'ar' ? `${months} شهر` : `${months} mos`;
  }

  return lang === 'ar' ? `${years} سنة` : `${years} yrs`;
}

// Calculate BMI
export function calculateBMI(weightKg?: number, heightCm?: number): number | undefined {
  if (!weightKg || !heightCm || heightCm <= 0) return undefined;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

// Get BMI Status
export function getBMIStatus(bmi?: number, lang: 'ar' | 'en' = 'ar'): { label: string; color: string } {
  if (!bmi) return { label: '-', color: 'text-gray-500' };
  if (bmi < 18.5) {
    return { label: lang === 'ar' ? 'نقص وزن' : 'Underweight', color: 'text-amber-600' };
  }
  if (bmi < 25) {
    return { label: lang === 'ar' ? 'وزن طبيعي' : 'Normal', color: 'text-emerald-600' };
  }
  if (bmi < 30) {
    return { label: lang === 'ar' ? 'زيادة وزن' : 'Overweight', color: 'text-orange-600' };
  }
  return { label: lang === 'ar' ? 'سمنة' : 'Obese', color: 'text-red-600' };
}

// Format Date for Amman timezone
export function formatDate(dateString: string, lang: 'ar' | 'en' = 'ar'): string {
  if (!dateString) return '';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString(lang === 'ar' ? 'ar-JO' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string, lang: 'ar' | 'en' = 'ar'): string {
  if (!dateString) return '';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString(lang === 'ar' ? 'ar-JO' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}
