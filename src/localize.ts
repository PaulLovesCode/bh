import type { FormField } from "./form-scanner";

const LABELS: Record<string, Record<string, string>> = {
  name: { bn: "নাম", hi: "नाम" },
  "full name": { bn: "সম্পূর্ণ নাম", hi: "पूरा नाम" },
  email: { bn: "ইমেইল ঠিকানা", hi: "ईमेल पता" },
  phone: { bn: "ফোন নম্বর", hi: "फ़ोन नंबर" },
  mobile: { bn: "মোবাইল নম্বর", hi: "मोबाइल नंबर" },
  "date of birth": { bn: "জন্ম তারিখ", hi: "जन्म तिथि" },
  address: { bn: "ঠিকানা", hi: "पता" },
  city: { bn: "শহর", hi: "शहर" },
  state: { bn: "রাজ্য", hi: "राज्य" },
  pincode: { bn: "পিন কোড", hi: "पिन कोड" },
  gender: { bn: "লিঙ্গ", hi: "लिंग" },
  category: { bn: "শ্রেণী", hi: "श्रेणी" },
  course: { bn: "পাঠ্যক্রম", hi: "पाठ्यक्रम" },
  college: { bn: "কলেজ", hi: "कॉलेज" },
  institution: { bn: "প্রতিষ্ঠান", hi: "संस्थान" },
  income: { bn: "আয়", hi: "आय" },
  marks: { bn: "নম্বর", hi: "अंक" },
};

const QUESTIONS: Record<string, string> = {
  bn: "অনুগ্রহ করে আপনার %s বলুন।",
  hi: "कृपया अपना %s बताएं।",
  en: "Please enter your %s.",
};

export function localizeQuestion(field: FormField, language: string): string {
  const code = language.split("-")[0] ?? "en";
  const key = (field.label || field.name || field.type).trim().toLowerCase();
  const translated = LABELS[key]?.[code] ?? field.label ?? field.name ?? field.type;
  const template = QUESTIONS[code] ?? QUESTIONS.en!;

  return template.replace("%s", translated);
}
