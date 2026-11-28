import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import { scanForm } from "./form-scanner.ts";

const html = `
  <form>
    <label for="name">Full name</label>
    <input id="name" name="fullName" required placeholder="Type here" />
    <input id="phone" aria-label="Phone number" aria-describedby="phone-hint" />
    <span id="phone-hint">Include country code</span>
    <select id="city" name="city">
      <option value="">Choose a city</option>
      <option>Dhaka</option>
      <option>Kolkata</option>
    </select>
    <input type="radio" name="gender" value="female" id="f" />
    <label for="f">Female</label>
    <input type="radio" name="gender" value="male" id="m" />
    <label for="m">Male</label>
    <input type="hidden" name="csrf" value="secret" />
    <button type="submit">Send</button>
  </form>
`;

test("scans form controls with their labels, options and descriptions", () => {
  const { document } = parseHTML(html);
  const fields = scanForm(document as unknown as Document);

  assert.equal(fields.length, 5, "hidden inputs and buttons are ignored");

  assert.equal(fields[0]?.label, "Full name");
  assert.equal(fields[0]?.required, true);
  assert.equal(fields[0]?.name, "fullName");

  assert.equal(fields[1]?.label, "Phone number");
  assert.equal(fields[1]?.description, "Include country code");

  assert.deepEqual(fields[2]?.options, ["Choose a city", "Dhaka", "Kolkata"]);

  assert.deepEqual(fields.slice(3).map((field) => field.options), [
    ["female", "male"],
    ["female", "male"],
  ]);
});

test("uses wrapping label and placeholder as fallbacks", () => {
  const { document } = parseHTML(`
    <form>
      <label>Age <input id="age" type="number" /></label>
      <input id="email" placeholder="you@example.com" />
    </form>
  `);
  const fields = scanForm(document as unknown as Document);

  assert.match(fields[0]?.label ?? "", /Age/);
  assert.equal(fields[1]?.label, "you@example.com");
});
