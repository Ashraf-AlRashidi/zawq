const ZAWQ = {
  whatsapp: "201002964561",
  prices: { chalet: "", postFinish: "", fullFinish: "" }
};

const DEFAULT_GREETING = "السلام عليكم فريق ذوق (ZAWQ)، حابب أستفسر عن الخدمات وأحجز ميعاد مسبق.";

const PACKAGE_PRICE_KEY = {
  "chalet-cleaning": "chalet",
  "post-finishing": "postFinish",
  "finishing-decoration": "fullFinish"
};

let selectedPackage = "";
let whatsappGreeting = DEFAULT_GREETING;

function getWhatsappNumber() {
  const digits = String(ZAWQ.whatsapp || "").replace(/[^\d]/g, "");
  return digits.length >= 8 ? digits : "";
}

function buildWhatsappUrl(message) {
  const number = getWhatsappNumber();
  if (!number) return "";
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

// No package prices were ever set by the business, so we never invent a number.
// Every card carries the same honest, indicative line instead.
const FALLBACK_PRICE_TEXT = "حسب المساحة — عرض سعر مكتوب";

function formatPriceText(priceKey) {
  const raw = ZAWQ.prices?.[priceKey];
  const clean = String(raw ?? "").trim();
  return clean ? `تبدأ من ${clean} ج.م (تقديري)` : FALLBACK_PRICE_TEXT;
}

function applyPricesToStaticCards() {
  document.querySelectorAll("[data-price-key]").forEach((el) => {
    const key = el.getAttribute("data-price-key");
    const text = formatPriceText(key);
    if (text) {
      el.textContent = text;
      el.hidden = false;
    } else {
      el.textContent = "";
      el.hidden = true;
    }
  });
}

function syncWhatsappButtons() {
  const number = getWhatsappNumber();
  const hasWhatsapp = Boolean(number);

  const footerBtn = document.getElementById("footer-whatsapp");
  if (footerBtn) {
    if (hasWhatsapp) {
      footerBtn.href = buildWhatsappUrl(whatsappGreeting);
      footerBtn.hidden = false;
    } else {
      footerBtn.removeAttribute("href");
      footerBtn.hidden = true;
    }
  }

  const submitBtn = document.getElementById("booking-submit");
  const bookingHint = document.getElementById("booking-hint");
  if (submitBtn) submitBtn.hidden = !hasWhatsapp;
  if (bookingHint) bookingHint.hidden = !hasWhatsapp;
}

function renderPackages(packages) {
  const grid = document.getElementById("packages-grid");
  const select = document.getElementById("field-package");
  if (!grid || !Array.isArray(packages) || packages.length === 0) return;

  const previousValue = select ? select.value : selectedPackage;

  grid.innerHTML = packages
    .slice(0, 3)
    .map((pkg) => {
      const value = `${pkg.nameEn} — ${pkg.labelAr}`;
      const priceKey = pkg.priceKey || PACKAGE_PRICE_KEY[pkg.id] || "";
      const priceText = formatPriceText(priceKey);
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
            <p class="package-card__price" data-price-key="${escapeHtml(priceKey)}"${priceText ? "" : " hidden"}>${escapeHtml(priceText)}</p>
            <p class="package-card__desc">${escapeHtml(pkg.descriptionAr)}</p>
          </div>
          <ul class="package-card__list">${pointsHtml}</ul>
          <button
            type="button"
            class="${btnClass}"
            data-select-package="${escapeHtml(value)}"
          >اختار الباقة</button>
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
    select.innerHTML = `<option value="" disabled selected>اختار الباقة / نوع الشغل</option>${options}`;
    if (previousValue) {
      select.value = previousValue;
    }
  }
}

function hydrateCompareSlider(data) {
  if (!data || typeof data !== "object") return;
  const beforeImg = document.getElementById("ba-img-before");
  const afterImg = document.getElementById("ba-img-after");
  const caption = document.getElementById("ba-compare-caption");

  if (beforeImg && data.beforeImage) beforeImg.src = data.beforeImage;
  if (afterImg && data.afterImage) afterImg.src = data.afterImage;
  if (caption && data.captionAr) caption.textContent = data.captionAr;
  const notice = document.getElementById("ba-compare-notice");
  if (notice && data.noticeAr) notice.textContent = data.noticeAr;
}

function initCompareSlider() {
  const stage = document.getElementById("ba-compare-stage");
  if (!stage) return;

  let currentPos = 50;
  let dragging = false;
  let hasPlayedIntro = false;
  let userInteracted = false;
  let animFrameId = 0;

  function setPosition(pct) {
    const clamped = Math.max(2, Math.min(98, pct));
    currentPos = clamped;
    stage.style.setProperty("--pos", `${clamped}%`);
    stage.setAttribute("aria-valuenow", String(Math.round(clamped)));
  }

  function stopIntro() {
    userInteracted = true;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = 0;
    }
  }

  function updateFromClientX(clientX) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(pct);
  }

  stage.addEventListener("pointerdown", (event) => {
    stopIntro();
    dragging = true;
    if (stage.setPointerCapture) {
      stage.setPointerCapture(event.pointerId);
    }
    updateFromClientX(event.clientX);
  });

  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  });

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    if (stage.releasePointerCapture && stage.hasPointerCapture?.(event.pointerId)) {
      stage.releasePointerCapture(event.pointerId);
    }
  }

  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stage.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stopIntro();
      setPosition(currentPos - 5);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stopIntro();
      setPosition(currentPos + 5);
    }
  });

  // One-time subtle intro sweep: 50% -> 70% -> 50% in 1.2s when entering viewport
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function playIntroOnce() {
    if (hasPlayedIntro || userInteracted) return;
    hasPlayedIntro = true;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPosition(50);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function frame(now) {
      if (userInteracted) return;
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);

      let pos;
      if (progress <= 0.5) {
        pos = 50 + 20 * easeInOutCubic(progress * 2);
      } else {
        pos = 70 - 20 * easeInOutCubic((progress - 0.5) * 2);
      }

      setPosition(pos);

      if (progress < 1) {
        animFrameId = requestAnimationFrame(frame);
      } else {
        animFrameId = 0;
        setPosition(50);
      }
    }

    animFrameId = requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            playIntroOnce();
            break;
          }
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(stage);
  }
}

function bindPackageButtons() {
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-select-package]");
    if (!btn) return;
    const pkgValue = btn.getAttribute("data-select-package") || "";
    const select = document.getElementById("field-package");
    const booking = document.getElementById("booking");
    const nameInput = document.getElementById("field-name");

    selectedPackage = pkgValue;

    if (select && pkgValue) {
      select.value = pkgValue;
      select.removeAttribute("aria-invalid");
    }
    if (booking) {
      booking.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (nameInput) {
      setTimeout(() => nameInput.focus({ preventScroll: true }), 420);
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
    pkg: document.getElementById("field-package"),
    size: document.getElementById("field-size"),
    location: document.getElementById("field-location"),
    address: document.getElementById("field-address"),
    condition: document.getElementById("field-condition"),
    notes: document.getElementById("field-notes")
  };

  Object.values(fields).forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => {
      el.removeAttribute("aria-invalid");
      if (feedback.textContent) feedback.textContent = "";
    });
    el.addEventListener("change", () => {
      el.removeAttribute("aria-invalid");
      if (el === fields.pkg) selectedPackage = el.value;
      if (feedback.textContent) feedback.textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!getWhatsappNumber()) {
      feedback.textContent = "التواصل عبر واتساب غير متاح حالياً.";
      return;
    }

    const name = fields.name.value.trim();
    const phone = fields.phone.value.trim();
    const pkg = fields.pkg.value.trim() || selectedPackage;
    const size = fields.size.value.trim();
    const location = fields.location.value.trim();
    const address = fields.address.value.trim();
    const condition = fields.condition.value.trim();
    const notes = fields.notes.value.trim();

    const checks = [
      { el: fields.name, ok: name.length >= 2, msg: "اكتب اسمك عشان نقدر نتواصل معاك." },
      { el: fields.phone, ok: phone.replace(/[^\d]/g, "").length >= 10, msg: "اكتب رقم موبايل صحيح." },
      { el: fields.pkg, ok: pkg.length > 0, msg: "اختار الباقة أو نوع الشغل المطلوب." },
      { el: fields.size, ok: size.length >= 1, msg: "اكتب مساحة الوحدة بالمتر." },
      { el: fields.location, ok: location.length > 0, msg: "اختار المنطقة (العلمين الجديدة أو سيدي عبدالرحمن)." },
      { el: fields.address, ok: address.length >= 3, msg: "اكتب عنوان الوحدة." },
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
      "السلام عليكم فريق ذوق (ZAWQ)،",
      "طلب حجز مسبق وعرض سعر:",
      "",
      `الاسم: ${name}`,
      `الرقم: ${phone}`,
      `نوع الشغل / الباقة: ${pkg}`,
      `المساحة: ${size}`,
      `المنطقة: ${location}`,
      `العنوان: ${address}`,
      `وصف حالة الوحدة: ${condition}`,
      `ملاحظات: ${notes || "لا يوجد"}`
    ];

    const url = buildWhatsappUrl(lines.join("\n"));
    if (!url) return;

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

    if (data?.contact?.whatsappGreeting) {
      whatsappGreeting = data.contact.whatsappGreeting;
    }
    if (Array.isArray(data?.packages)) {
      renderPackages(data.packages);
    }
    if (data?.packagesNoteAr) {
      const note = document.getElementById("packages-note");
      if (note) note.textContent = data.packagesNoteAr;
    }
    if (data?.beforeAfter && !Array.isArray(data.beforeAfter)) {
      hydrateCompareSlider(data.beforeAfter);
    }
    syncWhatsappButtons();
  } catch {
    syncWhatsappButtons();
  }
}

applyPricesToStaticCards();
initCompareSlider();
bindPackageButtons();
bindBookingForm();
syncWhatsappButtons();
hydrateFromContent();
