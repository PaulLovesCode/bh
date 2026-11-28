export interface FormField {
  element: HTMLElement;
  tag: "input" | "textarea" | "select";
  type: string;
  name: string;
  id: string;
  label: string;
  required: boolean;
  description: string;
  options: string[];
  error: string;
}

const CONTROLS = [
  'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="image"]):not([type="file"])',
  "textarea",
  "select",
].join(",");

// Reads only form controls and their own labels/descriptions. No page-wide text.
export function scanForm(doc: Document): FormField[] {
  return Array.from(doc.querySelectorAll<HTMLElement>(CONTROLS)).map(
    (element): FormField => {
      const id = element.getAttribute("id") ?? "";
      const type = (element.getAttribute("type") ?? element.tagName.toLowerCase()).toLowerCase();
      const tag = element.tagName.toLowerCase() as FormField["tag"];
      const label = findLabel(doc, element, id);
      const description = findDescription(doc, element);

      return {
        element,
        tag,
        type,
        name: element.getAttribute("name") ?? id,
        id,
        label,
        required:
          element.hasAttribute("required") || element.getAttribute("aria-required") === "true",
        description,
        options: findOptions(doc, element, type),
        error: element.getAttribute("aria-invalid") === "true" ? description : "",
      };
    },
  );
}

function findLabel(doc: Document, element: HTMLElement, id: string): string {
  const ariaLabel = element.getAttribute("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;

  const labelledBy = referencedText(doc, element.getAttribute("aria-labelledby"));
  if (labelledBy) return labelledBy;

  if (id) {
    for (const label of Array.from(doc.querySelectorAll("label[for]"))) {
      if (label.getAttribute("for") === id) {
        return label.textContent?.trim() ?? "";
      }
    }
  }

  const wrapper = element.closest("label");
  if (wrapper) return wrapper.textContent?.trim() ?? "";

  return element.getAttribute("placeholder")?.trim() ?? "";
}

function findDescription(doc: Document, element: HTMLElement): string {
  return referencedText(doc, element.getAttribute("aria-describedby"));
}

function referencedText(doc: Document, ids: string | null): string {
  if (!ids) return "";

  return ids
    .split(/\s+/)
    .map((id) => doc.getElementById(id)?.textContent?.trim() ?? "")
    .filter(Boolean)
    .join(" ");
}

function findOptions(doc: Document, element: HTMLElement, type: string): string[] {
  if (element.tagName.toLowerCase() === "select") {
    return Array.from(element.querySelectorAll("option"))
      .map((option) => option.textContent?.trim() ?? "")
      .filter(Boolean);
  }

  if (type !== "radio") return [];

  const group = element.getAttribute("name");
  if (!group) return [];

  return Array.from(doc.querySelectorAll<HTMLElement>('input[type="radio"]'))
    .filter((radio) => radio.getAttribute("name") === group)
    .map((radio) => radio.getAttribute("value") ?? findLabel(doc, radio, radio.getAttribute("id") ?? ""))
    .filter(Boolean);
}
