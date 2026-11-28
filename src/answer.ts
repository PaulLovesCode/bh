import type { FormField } from "./form-scanner";

const LEAD_IN = /^(my name is|the answer is|i am|i live in|it is|answer:)\s+/i;

// The translator outputs prose; this turns it into the short value a field wants.
export function toFieldValue(text: string, field: FormField | null): string {
  let value = text.trim().replace(LEAD_IN, "").replace(/[.!?]+$/, "").trim();

  if (field?.tag === "select" || field?.type === "radio") {
    const match = field.options.find(
      (option) => option.toLowerCase() === value.toLowerCase(),
    ) ?? field.options.find((option) => value.toLowerCase().includes(option.toLowerCase()));

    if (match) return match;
  }

  if (field?.type === "checkbox") {
    return /^(yes|true|1|on)$/i.test(value) ? "yes" : value;
  }

  if (field?.type === "email") {
    return value.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0] ?? value;
  }

  if (field?.type === "tel") {
    return value.match(/[+\d][\d\s()-]{5,}/)?.[0].trim() ?? value;
  }

  if (field?.type === "number") {
    return value.match(/-?\d+(?:\.\d+)?/)?.[0] ?? value;
  }

  return value;
}
