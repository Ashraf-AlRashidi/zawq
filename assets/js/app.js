const DEFAULT_WHATSAPP = "201000000000";
const DEFAULT_GREETING = "السلام عليكم فريق زوق (ZAWQ)، حابب أستفسر عن الخدمات وأحجز ميعاد مسبق.";

const state = {
  whatsappNumber: DEFAULT_WHATSAPP,
  whatsappGreeting: DEFAULT_GREETING
};

function sanitizePhone(num) {
  return String(num || "").replace(/[^\d]/g, "") || DEFAULT_WHATSAPP;
}

function buildWhatsappUrl(message) {
  const number = sanitizePhone(state.whatsappNumber);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderPackages(packages) {
  const grid = document.getElementById("packages-grid");
  const select = document.getElementById("field-package");
  if (!grid || !Array.isArray(packages) || packages.length === 0) return;

  grid.innerHTML = packages
    .slice(0, 3)
    .map((pkg) => {
      const value = `${pkg.nameEn} — ${pkg.labelAr}`;
      const featuredClass = pkg.featured ? " package-card--featured" : "";
      const btnClass = pkg.featured ? "btn btn--primary btn--full" : "btn btn--outline btn--full";
      const tagHtml = pkg.featured
        ? `<span class="package-card__tag en">Most Requested</span>`
        : `<span class="package-card__tag en">By Appointment</span>`;
      const pointsHtml = (pkg.points || [])
        .slice(0, 3)
        .map((pt) => `<li>${escapeHtml(pt)}</li>`)
        .join("");

      return `
        <article class="package-card${featuredClass}">
          <div class="package-card__head">
            ${tagHtml}
            <h3 class="package-card__name en">${escapeHtml(pkg.nameEn)}</h3>
            <p class="package-card__desc">${escapeHtml(pkg.descriptionAr)}</p>
          </div>
          <ul class="package-card__list">${pointsHtml}</ul>
          <div class="package-card__price-row">
            <span class="package-card__price-label en">Price</span>
            <span class="package-card__price">${escapeHtml(pkg.price)}</span>
          </div>
          <button
            type="button"
            class="${btnClass}"
            data-select-package="${escapeHtml(value)}"
          >${escapeHtml(pkg.ctaAr || "اختار الباقة")}</button>
        </article>
      `;
    })
    .join("");

  if (select) {
    const options = packages
      .slice(0, 3)
      .map((pkg) => {
        const value = `${pkg.nameEn} — ${pkg.labelAr}`;
        return `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`;
      })
      .join("");
    select.innerHTML = `<option value="" disabled selected>اختار الباقة</option>${options}`;
  }
}

function renderBeforeAfter(items) {
  const strip = document.getElementById("ba-strip");
  if (!strip || !Array.isArray(items) || items.length === 0) return;

  strip.innerHTML = items
    .map((item) => {
      const hasBefore = Boolean(item.beforeImage);
      const hasAfter = Boolean(item.afterImage);

      return `
        <article class="ba-card">
          <div class="ba-card__frames">
            <div class="ba-card__half ba-card__half--before${hasBefore ? " has-image" : ""}">
              ${hasBefore ? `<img src="${escapeHtml(item.beforeImage)}" alt="قبل — ${escapeHtml(item.captionAr)}" loading="lazy">` : ""}
              <span class="ba-card__tag en">Before</span>
              ${hasBefore ? "" : `<span class="ba-card__soon">قريباً</span>`}
            </div>
            <div class="ba-card__half ba-card__half--after${hasAfter ? " has-image" : ""}">
              ${hasAfter ? `<img src="${escapeHtml(item.afterImage)}" alt="بعد — ${escapeHtml(item.captionAr)}" loading="lazy">` : ""}
              <span class="ba-card__tag en">After</span>
              ${hasAfter ? "" : `<span class="ba-card__soon">قريباً</span>`}
            </div>
          </div>
          <p class="ba-card__caption">${escapeHtml(item.captionAr)}</p>
        </article>
      `;
    })
    .join("");
}

function updateFooterWhatsapp() {
  const link = document.getElementById("footer-whatsapp");
  if (!link) return;
  link.href = buildWhatsappUrl(state.whatsappGreeting);
}

function bindPackageButtons() {
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-select-package]");
    if (!btn) return;
    const pkgValue = btn.getAttribute("data-select-package");
    const select = document.getElementById("field-package");
    const booking = document.getElementById("booking");

    if (select && pkgValue) {
      select.value = pkgValue;
      select.removeAttribute("aria-invalid");
    }
    if (booking) {
      booking.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

function bindBookingForm() {
  const form = document.getElementById("booking-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) return;

  const fields = {
    name: document.getElementById("field-name"),
    phone: document.getElementById("field-phone"),
    address: document.getElementById("field-address"),
    pkg: document.getElementById("field-package"),
    condition: document.getElementById("field-condition"),
    notes: document.getElementById("field-notes")
  };

  Object.values(fields).forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => {
      el.removeAttribute("aria-invalid");
      if (feedback.textContent) feedback.textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = fields.name.value.trim();
    const phone = fields.phone.value.trim();
    const address = fields.address.value.trim();
    const pkg = fields.pkg.value.trim();
    const condition = fields.condition.value.trim();
    const notes = fields.notes.value.trim();

    const checks = [
      { el: fields.name, ok: name.length >= 2, msg: "اكتب اسمك عشان نقدر نتواصل معاك." },
      { el: fields.phone, ok: phone.replace(/[^\d]/g, "").length >= 10, msg: "اكتب رقم موبايل صحيح." },
      { el: fields.address, ok: address.length >= 3, msg: "اكتب عنوان الوحدة في العلمين الجديدة أو سيدي عبدالرحمن." },
      { el: fields.pkg, ok: pkg.length > 0, msg: "اختار الباقة المطلوبة." },
      { el: fields.condition, ok: condition.length >= 4, msg: "اوصف حالة الوحدة بدقة عشان نحدد السعر والميعاد صح." }
    ];

    for (const check of checks) {
      if (!check.ok) {
        check.el.setAttribute("aria-invalid", "true");
        check.el.focus();
        feedback.textContent = check.msg;
        return;
      }
    }

    const lines = [
      "السلام عليكم فريق زوق (ZAWQ)،",
      "طلب حجز مسبق وعرض سعر:",
      "",
      `الاسم: ${name}`,
      `الموبايل: ${phone}`,
      `العنوان: ${address}`,
      `الباقة: ${pkg}`,
      `وصف حالة الوحدة: ${condition}`,
      `ملاحظات: ${notes || "لا يوجد"}`
    ];

    const url = buildWhatsappUrl(lines.join("\n"));
    feedback.textContent = "تم تجهيز رسالتك وفتح واتساب الآن.";

    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.href = url;
    }
  });
}

async function hydrateFromContent() {
  try {
    const res = await fetch("./data/content.json", { cache: "no-cache" });
    if (!res.ok) return;
    const data = await res.json();

    if (data?.contact?.whatsappNumber) {
      state.whatsappNumber = data.contact.whatsappNumber;
    }
    if (data?.contact?.whatsappGreeting) {
      state.whatsappGreeting = data.contact.whatsappGreeting;
    }
    if (Array.isArray(data?.packages)) {
      renderPackages(data.packages);
    }
    if (Array.isArray(data?.beforeAfter)) {
      renderBeforeAfter(data.beforeAfter);
    }
    updateFooterWhatsapp();
  } catch {
    updateFooterWhatsapp();
  }
}

bindPackageButtons();
bindBookingForm();
updateFooterWhatsapp();
hydrateFromContent();
