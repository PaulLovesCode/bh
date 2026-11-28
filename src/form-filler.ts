import type { FormField } from "./form-scanner";

export function fillField(field: FormField, value: string): boolean {
  const element = field.element;

  if (field.tag === "select") {
    const option = Array.from(element.querySelectorAll("option")).find(
      (item) => item.value === value || item.textContent?.trim() === value,
    );

    if (!option) return false;

    option.selected = true;
  } else if (field.type === "radio") {
    const group = Array.from(
      (element.ownerDocument ?? document).querySelectorAll<HTMLInputElement>(
        'input[type="radio"]',
      ),
    ).filter((radio) => radio.name === field.name);
    const radio = group.find((item) => item.value === value);

    if (!radio) return false;

    radio.checked = true;
    dispatchEvents(radio);
    return true;
  } else if (field.type === "checkbox") {
    (element as HTMLInputElement).checked = /^(yes|true|1|on)$/i.test(value);
  } else if (field.tag === "input" || field.tag === "textarea") {
    (element as HTMLInputElement | HTMLTextAreaElement).value = value;
  } else {
    return false;
  }

  dispatchEvents(element);
  return true;
}

function dispatchEvents(element: Element): void {
  const EventCtor = element.ownerDocument?.defaultView?.Event ?? Event;

  element.dispatchEvent(new EventCtor("input", { bubbles: true }));
  element.dispatchEvent(new EventCtor("change", { bubbles: true }));
}
