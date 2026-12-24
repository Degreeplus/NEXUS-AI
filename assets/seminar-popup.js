/*
 * NEXUS AI 3 Open House popup ("AI 2027: The Race to Scale", 8 Jan 2027).
 *
 * Shows the event poster when someone opens the homepage. The burgundy
 * button opens the HubSpot registration form in a second popup.
 *
 * Loaded by a one-line <script> in index.html (inside "bodyEnd").
 * Shown on every visit to the homepage, until the event ends.
 * To retire it, delete that <script> line from index.html.
 */
(function () {
  "use strict";

  // This script's own address, so the image loads from the same folder.
  // (The page's <base href> points to framer.app, so plain relative paths would break.)
  var scriptUrl =
    (document.currentScript && document.currentScript.src) || window.location.href;

  var CONFIG = {
    image: "open-house-ai2027.jpg", // file in the same folder as this script
    imageAlt:
      "ขอเชิญเข้าร่วมงานสัมมนาพิเศษ NEXUS AI: AI 2027 The Race to Scale วันศุกร์ที่ 8 มกราคม 2027 เวลา 14:30–17:30 น. ณ ห้อง CBS Cinema อาคารไชยยศสมบัติ 1 ชั้น 3 คณะพาณิชยศาสตร์และการบัญชี จุฬาฯ เข้าร่วมฟรี",
    buttonText: "ลงทะเบียนเข้าร่วมงานสัมมนา",
    formUrl: "https://cqt0u.share-na2.hsforms.com/2LwPunUlET-Wm5a7tPZuR1g",
    // Stop showing the popup after the event ends (Bangkok time).
    hideAfter: "2027-01-08T17:30:00+07:00",
    showDelayMs: 600,
  };

  if (Date.now() > Date.parse(CONFIG.hideAfter)) return;

  function track(event) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: event });
  }

  var CSS =
    ".nx-pop{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,10,14,.72);opacity:0;transition:opacity .2s ease;font-family:'IBM Plex Sans Thai','IBM Plex Sans Thai Placeholder',sans-serif}" +
    ".nx-pop.nx-open{opacity:1}" +
    ".nx-pop[hidden]{display:none}" +
    ".nx-card{position:relative;background:#111;border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5);transform:translateY(8px) scale(.98);transition:transform .2s ease}" +
    ".nx-open .nx-card{transform:none}" +
    ".nx-poster{display:flex;flex-direction:column;width:min(92vw,calc((100vh - 32px - 60px) * .8));width:min(92vw,calc((100dvh - 32px - 60px) * .8))}" +
    ".nx-poster img{display:block;width:100%;height:auto;aspect-ratio:4/5;background:#1b1414}" +
    ".nx-cta{display:block;width:100%;min-height:60px;margin:0;padding:12px 16px;border:0;border-radius:0;background:#800020;color:#fff;font-family:inherit;font-size:18px;font-weight:600;line-height:1.3;cursor:pointer;transition:background .15s ease}" +
    ".nx-cta:hover{background:#9a1030}" +
    ".nx-cta:focus-visible{outline:3px solid #fff;outline-offset:-6px}" +
    ".nx-close{position:absolute;top:10px;right:10px;z-index:2;width:38px;height:38px;display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;transition:background .15s ease}" +
    ".nx-close:hover{background:rgba(0,0,0,.8)}" +
    ".nx-close:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    ".nx-close svg{width:18px;height:18px}" +
    ".nx-form{width:min(94vw,640px);height:min(88vh,860px);height:min(88dvh,860px);background:#fff}" +
    ".nx-form .nx-close{background:rgba(0,0,0,.08);color:#222}" +
    ".nx-form .nx-close:hover{background:rgba(0,0,0,.16)}" +
    ".nx-form iframe{display:block;width:100%;height:100%;border:0;background:#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='16' fill='none' stroke='%23800020' stroke-width='4' stroke-dasharray='70 30'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 20 20' to='360 20 20' dur='.9s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/svg%3E\") center/40px no-repeat}" +
    "@media (max-width:480px){.nx-cta{font-size:16px;min-height:54px}.nx-close{width:34px;height:34px;top:8px;right:8px}}" +
    "@media (prefers-reduced-motion:reduce){.nx-pop,.nx-card{transition:none}}";

  var CLOSE_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';

  var lastFocus = null;
  var openModal = null;

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }

  function lockScroll(lock) {
    document.documentElement.style.overflow = lock ? "hidden" : "";
  }

  function show(modal) {
    if (openModal && openModal !== modal) hide(openModal, true);
    modal.hidden = false;
    // Force a reflow so the fade-in transition runs.
    void modal.offsetWidth;
    modal.classList.add("nx-open");
    openModal = modal;
    lockScroll(true);
    var close = modal.querySelector(".nx-close");
    if (close) close.focus({ preventScroll: true });
  }

  function hide(modal, keepLock) {
    modal.classList.remove("nx-open");
    modal.hidden = true;
    if (openModal === modal) openModal = null;
    if (!keepLock) {
      lockScroll(false);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  }

  function trapFocus(modal, e) {
    var items = modal.querySelectorAll("button, [href], iframe, [tabindex]:not([tabindex='-1'])");
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function build() {
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    var poster = el(
      '<div class="nx-pop" role="dialog" aria-modal="true" aria-label="งานสัมมนา NEXUS AI: AI 2027 The Race to Scale" hidden>' +
        '<div class="nx-card nx-poster">' +
        '<button type="button" class="nx-close" aria-label="ปิด">' + CLOSE_ICON + "</button>" +
        '<img alt="" width="1280" height="1600" decoding="async">' +
        '<button type="button" class="nx-cta"></button>' +
        "</div></div>"
    );
    var img = poster.querySelector("img");
    img.src = new URL(CONFIG.image, scriptUrl).href;
    img.alt = CONFIG.imageAlt;
    poster.querySelector(".nx-cta").textContent = CONFIG.buttonText;

    var form = el(
      '<div class="nx-pop" role="dialog" aria-modal="true" aria-label="ลงทะเบียนเข้าร่วมงานสัมมนา" hidden>' +
        '<div class="nx-card nx-form">' +
        '<button type="button" class="nx-close" aria-label="ปิด">' + CLOSE_ICON + "</button>" +
        '<iframe title="แบบฟอร์มลงทะเบียนเข้าร่วมงานสัมมนา"></iframe>' +
        "</div></div>"
    );
    var iframe = form.querySelector("iframe");

    document.body.appendChild(poster);
    document.body.appendChild(form);

    [poster, form].forEach(function (modal) {
      modal.querySelector(".nx-close").addEventListener("click", function () {
        hide(modal);
        track(modal === form ? "seminar_form_close" : "seminar_popup_close");
      });
      // Click on the dark backdrop (outside the card) closes the popup.
      modal.addEventListener("click", function (e) {
        if (e.target === modal) {
          hide(modal);
          track(modal === form ? "seminar_form_close" : "seminar_popup_close");
        }
      });
    });

    poster.querySelector(".nx-cta").addEventListener("click", function () {
      // Load the form only when someone asks for it.
      if (!iframe.getAttribute("src")) iframe.src = CONFIG.formUrl;
      track("seminar_popup_register_click");
      show(form);
    });

    document.addEventListener("keydown", function (e) {
      if (!openModal) return;
      if (e.key === "Escape") {
        hide(openModal);
      } else if (e.key === "Tab") {
        trapFocus(openModal, e);
      }
    });

    lastFocus = document.activeElement;
    show(poster);
    track("seminar_popup_view");
  }

  function start() {
    setTimeout(build, CONFIG.showDelayMs);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
