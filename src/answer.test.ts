import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import { toFieldValue } from "./answer.ts";
import { fillField } from "./form-filler.ts";
import { scanForm } from "./form-scanner.ts";

function fields(html: string) {
  const { document } = parseHTML(html);
  return scanForm(document as unknown as Document);
}

test("turns translated prose into a plain field value", () => {
  const [name] = fields('<input id="name" name="name" />');

  assert.equal(toFieldValue("My name is Rahul Das.", name ?? null), "Rahul Das");
  assert.equal(toFieldValue("The answer is 25.", null), "25");
});

test("matches translated answers to select and radio options", () => {
  const controls = fields(`
    <select id="gender" name="gender"><option>Male</option><option>Female</option></select>
    <input type="radio" name="category" value="general" id="g" />
    <input type="radio" name="category" value="obc" id="o" />
  `);

  assert.equal(toFieldValue("female", controls[0] ?? null), "Female");
  assert.equal(toFieldValue("OBC category", controls[1] ?? null), "obc");
});

test("fills inputs, selects and radio groups with DOM events", () => {
  const { document } = parseHTML(`
    <form>
      <input id="email" name="email" type="email" />
      <select id="city" name="city"><option value="dhaka">Dhaka</option><option value="kolkata">Kolkata</option></select>
      <input type="radio" name="gender" value="female" id="f" />
      <input type="radio" name="gender" value="male" id="m" />
    </form>
  `);
  const controls = scanForm(document as unknown as Document);
  const events: string[] = [];

  document.addEventListener("input", () => events.push("input"), true);
  document.addEventListener("change", () => events.push("change"), true);

  assert.equal(fillField(controls[0]!, "rahul@example.com"), true);
  assert.equal((document.getElementById("email") as HTMLInputElement).value, "rahul@example.com");

  assert.equal(fillField(controls[1]!, "Kolkata"), true);
  assert.equal((document.getElementById("city") as HTMLSelectElement).value, "kolkata");

  assert.equal(fillField(controls[2]!, "female"), true);
  assert.equal((document.getElementById("f") as HTMLInputElement).checked, true);

  assert.ok(events.includes("input"));
  assert.ok(events.includes("change"));
});
