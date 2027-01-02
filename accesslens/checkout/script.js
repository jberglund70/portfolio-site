const form = document.querySelector("#payment-form");
const quoteSide = document.querySelector(".quote");
const done = document.querySelector("#done");
const $ = (id) => document.getElementById(id);
const digits = (text) => text.replace(/\D/g, "");

/* Theme ----------------------------------------------------
   Shares the "al-theme" key with the AccessLens landing page, so a
   visitor's choice carries over when both are on the same site. */
const root = document.documentElement;
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let savedTheme = null;
try { savedTheme = localStorage.getItem("al-theme"); } catch { /* storage is off */ }

function applyTheme(theme) {
  root.dataset.theme = theme;
  $("theme-toggle").setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
}
applyTheme(savedTheme ?? (systemDark.matches ? "dark" : "light"));

$("theme-toggle").addEventListener("click", () => {
  savedTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(savedTheme);
  try { localStorage.setItem("al-theme", savedTheme); } catch { /* storage is off */ }
});
systemDark.addEventListener("change", (event) => {
  if (!savedTheme) applyTheme(event.matches ? "dark" : "light");
});

/* Quote ---------------------------------------------------- */
const TOTAL = 4860;
const dollars = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const amountToday = () => (TOTAL * Number(form.elements.share.value)) / 100;

function updateQuote() {
  const today = amountToday();
  $("pay").textContent = `Scan and pay ${dollars(today)}`;
  $("balance").textContent =
    today === TOTAL ? "Nothing more to pay." : `${dollars(TOTAL - today)} is due when setup is finished.`;
}

/* Card types ------------------------------------------------ */
const CARDS = [
  { name: "Visa", starts: /^4/, lengths: [13, 16, 19], code: 3 },
  { name: "Mastercard", starts: /^(5[1-5]|2[2-7])/, lengths: [16], code: 3 },
  { name: "Amex", starts: /^3[47]/, lengths: [15], code: 4 },
  { name: "Discover", starts: /^6(011|4[4-9]|5)/, lengths: [16], code: 3 },
];
const cardFor = (number) => CARDS.find((card) => card.starts.test(number));

// Luhn checksum: catches most mistyped card numbers.
function passesChecksum(number) {
  const sum = [...number].reverse().reduce((total, digit, i) => {
    const n = Number(digit) * (i % 2 ? 2 : 1);
    return total + (n > 9 ? n - 9 : n);
  }, 0);
  return sum % 10 === 0;
}

/* Formatting ------------------------------------------------ */
const formatters = {
  "card-number": (d) =>
    cardFor(d)?.name === "Amex"
      ? [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(" ")
      : (d.slice(0, 19).match(/.{1,4}/g) ?? []).join(" "),
  expiry: (d) => (d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2, 4)}` : d),
  "security-code": (d) => d.slice(0, 4),
  phone: (raw) => {
    const d = (raw.length > 10 ? raw.replace(/^1/, "") : raw).slice(0, 10);
    if (d.length < 4) return d;
    if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  },
  zip: (d) => d.slice(0, 5),
};

// Reformat, then put the cursor back after the same digit.
function format(input) {
  const formatter = formatters[input.id];
  if (!formatter) return;
  const before = digits(input.value.slice(0, input.selectionStart)).length;
  input.value = formatter(digits(input.value));
  let position = 0;
  for (let seen = 0; seen < before && position < input.value.length; position++) {
    if (/\d/.test(input.value[position])) seen++;
  }
  input.setSelectionRange(position, position);
}

/* Validation: each rule returns a message, or "" when it's fine. */
const rules = {
  "card-number": (v) => {
    const n = digits(v);
    if (!n) return "Enter your card number.";
    const card = cardFor(n);
    if (!card) return "We accept Visa, Mastercard, American Express and Discover.";
    return card.lengths.includes(n.length) && passesChecksum(n)
      ? "" : "Check the card number. A digit looks wrong or missing.";
  },
  expiry: (v) => {
    const d = digits(v);
    const month = Number(d.slice(0, 2));
    if (d.length !== 4 || month < 1 || month > 12) return "Enter the date as MM / YY, like 08 / 29.";
    // Cards work through the last day of the month shown.
    const firstDayAfter = new Date(2000 + Number(d.slice(2)), month, 1);
    return firstDayAfter > new Date() ? "" : "This card has expired. Use a different one.";
  },
  "security-code": (v) => {
    const length = cardFor(digits($("card-number").value))?.code ?? 3;
    return digits(v).length === length ? "" : `Enter the ${length}-digit security code.`;
  },
  "full-name": (v) => (v.trim() ? "" : "Enter the name on the card."),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "Enter an email address, like jdoe@example.com."),
  phone: (v) => (digits(v).length === 10 ? "" : "Enter a 10-digit phone number."),
  street: (v) => (v.trim() ? "" : "Enter your street address."),
  city: (v) => (v.trim() ? "" : "Enter your city."),
  state: (v) => (/^[a-z]{2}$/i.test(v.trim()) ? "" : "Enter your state as two letters, like WI."),
  zip: (v) => (digits(v).length === 5 ? "" : "Enter a 5-digit ZIP code."),
};
const fields = Object.keys(rules).map($);

function showError(input, message) {
  const id = `${input.id}-error`;
  let error = $(id);
  if (!message) {
    error?.remove();
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    return;
  }
  if (!error) {
    error = document.createElement("p");
    error.id = id;
    error.className = "error";
    input.closest(".field").append(error);
  }
  error.textContent = message;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", id);
}

function check(input) {
  const message = rules[input.id](input.value);
  showError(input, message);
  return !message;
}

/* Status bar: one bar per field ----------------------------- */
$("bars").append(...fields.map(() => document.createElement("span")));

function updateStatus() {
  let ready = 0;
  fields.forEach((input, i) => {
    const valid = !rules[input.id](input.value);
    if (valid) ready++;
    $("bars").children[i].className =
      valid ? "ready" : input.hasAttribute("aria-invalid") ? "problem" : "";
  });
  const left = fields.length - ready;
  $("progress").textContent =
    left ? `${left} ${left === 1 ? "field" : "fields"} to complete` : "Ready to scan";
  updateResults();
}

/* Scan results: a linked list of what still needs fixing ----- */
function updateResults() {
  const problems = fields.filter((input) => input.hasAttribute("aria-invalid"));
  $("results-heading").textContent =
    `${problems.length} ${problems.length === 1 ? "issue" : "issues"} to fix`;
  $("results-list").replaceChildren(...problems.map((input) => {
    const link = document.createElement("a");
    link.href = `#${input.id}`;
    link.textContent = $(`${input.id}-error`).textContent;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      input.focus();
    });
    const item = document.createElement("li");
    item.append(link);
    return item;
  }));
  if (!problems.length) $("results").hidden = true;
}

// Sweep the beam across the form, or skip it for reduced motion.
function scan() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const width = form.clientWidth;
  return $("beam").animate(
    [
      { transform: "translateX(0)", opacity: 1 },
      { transform: `translateX(${width}px)`, opacity: 1 },
    ],
    { duration: 900, easing: "ease-in-out" },
  ).finished;
}

/* Events ---------------------------------------------------- */
form.noValidate = true; // Our messages replace the browser's.

const showCardType = () => {
  $("card-type").textContent = cardFor(digits($("card-number").value))?.name ?? "";
};

fields.forEach((input) => {
  input.addEventListener("input", () => {
    format(input);
    if (input.id === "card-number") {
      showCardType();
      // Code length depends on the card, so recheck it too.
      const code = $("security-code");
      if (code.value) check(code);
    }
    // Once an error is showing, clear it as soon as it's fixed.
    if (input.getAttribute("aria-invalid")) check(input);
    updateStatus();
  });
  // Don't complain about fields someone is only passing through.
  input.addEventListener("blur", () => {
    if (input.value) check(input);
    updateStatus();
  });
});

document.querySelectorAll('[name="share"]').forEach((radio) =>
  radio.addEventListener("change", updateQuote));

$("fill-sample").addEventListener("click", () => {
  const year = String(new Date().getFullYear() + 2).slice(2);
  const sample = {
    "card-number": "4242 4242 4242 4242", expiry: `08 / ${year}`, "security-code": "123",
    "full-name": "Jamie Doe", email: "jdoe@example.com", phone: "(920) 555-0142",
    street: "12 Sample Street", city: "Appleton", state: "WI", zip: "54911",
  };
  fields.forEach((input) => { input.value = sample[input.id]; check(input); });
  showCardType();
  updateStatus();
});

let scanning = false;
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (scanning) return;
  scanning = true;
  await scan();
  scanning = false;

  const problems = fields.filter((input) => !check(input));
  updateStatus();
  if (problems.length) {
    $("results").hidden = false;
    $("results-heading").focus();
    return;
  }
  $("done-text").textContent =
    `On a real site, ${dollars(amountToday())} would now be charged and a receipt sent to ${$("email").value.trim()}. Nothing left this page.`;
  form.hidden = quoteSide.hidden = true;
  done.hidden = false;
  $("done-heading").focus();
});

$("restart").addEventListener("click", () => {
  form.reset();
  fields.forEach((input) => showError(input, ""));
  showCardType();
  updateQuote();
  updateStatus();
  done.hidden = true;
  form.hidden = quoteSide.hidden = false;
  $("card-number").focus();
});
