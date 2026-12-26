// Set this to the API endpoint that should receive cooperation requests.
// Payload (JSON): { fullName, phone, website, description }
// While empty, the form validates locally and runs in demo mode (no network request).
const FORM_ENDPOINT = "";

const DEMO_DELAY_MS = 450;
const PHONE_MIN_DIGITS = 8;
const PHONE_MAX_DIGITS = 15;
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const toLatinDigits = (value) =>
  value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));

const normalizePhone = (value) => {
  const latin = toLatinDigits(value).trim();
  const digits = latin.replace(/\D/g, "");
  return latin.startsWith("+") ? `+${digits}` : digits;
};

const isValidPhone = (value) => {
  const digits = value.replace(/\D/g, "");
  return digits.length >= PHONE_MIN_DIGITS && digits.length <= PHONE_MAX_DIGITS;
};

const normalizeWebsite = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") || url.hostname.startsWith(".") || url.hostname.endsWith(".")) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
};

export function initRequestForm() {
  const form = document.querySelector("[data-request-form]");
  if (!form) return;

  const success = document.querySelector("[data-request-success]");
  const alertEl = form.querySelector("[data-request-alert]");
  const submit = form.querySelector("[data-request-submit]");
  const descriptionInput = form.querySelector('[name="description"]');
  let submitting = false;

  const getField = (name) => {
    const input = form.querySelector(`[name="${name}"]`);
    if (!input) return null;
    const errorId = input.getAttribute("aria-describedby");
    return {
      input,
      wrap: input.closest(".request__field"),
      error: errorId ? document.getElementById(errorId) : null,
    };
  };

  const fields = {
    fullName: getField("fullName"),
    phone: getField("phone"),
    website: getField("website"),
  };

  // Localized strings ride on the form's data attributes (bound in i18n).
  const messageFor = (key) =>
    ({
      nameRequired: form.dataset.msgNameRequired,
      phoneRequired: form.dataset.msgPhoneRequired,
      phoneInvalid: form.dataset.msgPhoneInvalid,
      websiteInvalid: form.dataset.msgWebsiteInvalid,
      failed: form.dataset.msgFailed,
    })[key] || "";

  const clearError = (field) => {
    if (!field || !field.error) return;
    field.error.hidden = true;
    field.error.textContent = "";
    delete field.error.dataset.errorKey;
    field.input.removeAttribute("aria-invalid");
    field.wrap?.classList.remove("is-invalid");
  };

  const showError = (field, key) => {
    if (!field || !field.error) return;
    field.error.dataset.errorKey = key;
    field.error.textContent = messageFor(key);
    field.error.hidden = false;
    field.input.setAttribute("aria-invalid", "true");
    field.wrap?.classList.add("is-invalid");
  };

  Object.values(fields).forEach((field) => {
    if (!field) return;
    field.input.addEventListener("input", () => clearError(field));
  });

  document.addEventListener("vpon:localechange", () => {
    form.querySelectorAll("[data-error-key]").forEach((el) => {
      if (!el.hidden) el.textContent = messageFor(el.dataset.errorKey);
    });
  });

  const showSuccess = () => {
    form.hidden = true;
    if (!success) return;
    success.hidden = false;
    success.focus();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (alertEl) {
      alertEl.hidden = true;
      delete alertEl.dataset.errorKey;
    }
    Object.values(fields).forEach(clearError);

    const fullName = fields.fullName?.input.value.trim() || "";
    const phoneRaw = fields.phone?.input.value.trim() || "";
    const phone = normalizePhone(phoneRaw);
    const websiteRaw = fields.website?.input.value.trim() || "";
    const description = descriptionInput?.value.trim() || "";

    let firstInvalid = null;

    if (!fullName) {
      showError(fields.fullName, "nameRequired");
      firstInvalid ||= fields.fullName?.input;
    }

    if (!phoneRaw) {
      showError(fields.phone, "phoneRequired");
      firstInvalid ||= fields.phone?.input;
    } else if (!isValidPhone(phone)) {
      showError(fields.phone, "phoneInvalid");
      firstInvalid ||= fields.phone?.input;
    }

    let website = "";
    if (websiteRaw) {
      website = normalizeWebsite(websiteRaw);
      if (!website) {
        showError(fields.website, "websiteInvalid");
        firstInvalid ||= fields.website?.input;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const payload = { fullName, phone, website, description };

    submitting = true;
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");

    try {
      if (FORM_ENDPOINT) {
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      } else {
        await new Promise((resolve) => setTimeout(resolve, DEMO_DELAY_MS));
      }
      showSuccess();
    } catch {
      if (alertEl) {
        alertEl.dataset.errorKey = "failed";
        alertEl.textContent = messageFor("failed");
        alertEl.hidden = false;
      }
    } finally {
      submitting = false;
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
    }
  });
}
