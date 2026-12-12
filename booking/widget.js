/* AL-DENT Online Booking Widget — Live StomX Partner API client */
(function (global) {
  "use strict";

  const API_URL = "https://functions.yandexcloud.net/d4elab3q8m3gm0up0ap8";
  const DURATION_MIN = 60;
  const HORIZON_DAYS = 45;
  const SLOTS_CLIENT_TTL_MS = 60000;
  const STORAGE_KEY = "aldent_booking_profile_v1";

  const COMMENT_CHIPS_BY_DOC = {
    tahir: ["Болит зуб", "Выпала пломба", "Повторный приём"],
    tutaev: ["Болит зуб", "Повторный приём"],
    kredin: ["Консультация", "Повторный приём"],
    gasanov: ["Отклеился брекет", "Натирает дуга", "Повторный приём"]
  };
  const getCommentChips = docId => COMMENT_CHIPS_BY_DOC[docId] || COMMENT_CHIPS_BY_DOC.tahir;

  const DOCTORS_BASE = [
    {
      id: "tahir",
      name: "Тахир Алан Мухаммедович",
      shortName: "Тахир А. М.",
      short: "АТ",
      bg: "linear-gradient(135deg,#1C59FF,#4D88FF)",
      photoFile: "doc-tahir.png",
      role: "Терапевт · лечение зубов, кариес, каналы, чистка",
      exp: "стаж 8 лет",
      sched: "Пн, Ср, Пт 13:00–21:00 · Сб, Вс 12:00–20:00"
    },
    {
      id: "tutaev",
      name: "Тутаев Ибрагим Мусаевич",
      shortName: "Тутаев И. М.",
      short: "ИТ",
      bg: "linear-gradient(135deg,#203354,#3B5B8C)",
      photoFile: "doc-tutaev.jpg",
      role: "Хирург, имплантолог · удаление зуба, имплантация",
      exp: "стаж 12 лет",
      sched: "Пн, Ср, Пт 12:00–21:00 · Сб, Вс 12:00–20:00"
    },
    {
      id: "kredin",
      name: "Кредин Артём Владимирович",
      shortName: "Кредин А. В.",
      short: "АК",
      bg: "linear-gradient(135deg,#2E4A7D,#5A7EC2)",
      photoFile: "doc-kredin.jpg",
      role: "Ортопед · коронки, протезы, виниры",
      exp: "стаж 8 лет",
      sched: "Пн, Ср, Пт 10:00–21:00"
    },
    {
      id: "gasanov",
      name: "Гасанов Гасан Исламович",
      shortName: "Гасанов Г. И.",
      short: "ГГ",
      bg: "linear-gradient(135deg,#1A4B8F,#3982D6)",
      photoFile: "doc-gasanov.jpg",
      role: "Ортодонт · брекеты, элайнеры, прикус",
      exp: "стаж 8 лет",
      sched: "Вт, Чт 10:00–21:00 · Сб, Вс 12:00–20:00"
    }
  ];

  const SERVICES = [
    {
      id: "pain", wide: true, combinedDocs: true,
      name: "Острая боль",
      bookingLabel: "Острая боль",
      desc: "Покажем ближайший свободный час среди терапевта и хирурга",
      price: "Срочно",
      docs: ["tahir", "tutaev"]
    },
    {
      id: "consult",
      name: "Консультация врача",
      bookingLabel: "Консультация",
      desc: "Осмотр и план лечения у любого специалиста",
      price: "Бесплатно",
      docs: ["tahir", "tutaev", "kredin", "gasanov"]
    },
    {
      id: "caries",
      name: "Лечение зубов",
      bookingLabel: "Лечение зубов",
      desc: "Кариес, пломбы, лечение каналов",
      price: "от 5 000 ₽",
      docs: ["tahir"]
    },
    {
      id: "hygiene",
      name: "Профессиональная гигиена",
      bookingLabel: "Профессиональная гигиена",
      desc: "Ультразвук, AirFlow, полировка",
      price: "6 000 ₽",
      docs: ["tahir"]
    },
    {
      id: "prosth",
      name: "Коронки и виниры",
      bookingLabel: "Ортопедия (коронки / виниры)",
      desc: "Несъёмное протезирование у врача-ортопеда",
      price: "от 20 000 ₽",
      docs: ["kredin"]
    },
    {
      id: "removable_prosth",
      name: "Съёмные протезы",
      bookingLabel: "Съёмные протезы",
      desc: "Изготовление, примерка и коррекция у ортопеда",
      price: "от 35 000 ₽",
      docs: ["kredin"]
    },
    {
      id: "extract",
      name: "Удаление зуба",
      bookingLabel: "Удаление зуба",
      desc: "Простое и сложное удаление",
      price: "от 5 000 ₽",
      docs: ["tutaev"]
    },
    {
      id: "implant",
      name: "Имплантация",
      bookingLabel: "Консультация по имплантации",
      desc: "Запись на первичную консультацию хирурга-имплантолога",
      tag: "Консультация · бесплатно",
      price: "от 30 000 ₽",
      docs: ["tutaev"]
    },
    {
      id: "ortho_monthly",
      doctorOnly: true,
      name: "Ежемесячное посещение на брекет-системе",
      bookingLabel: "Ежемесячное посещение на брекет-системе",
      desc: "Плановая активация и коррекция для пациентов на лечении",
      price: "от 6 000 ₽",
      docs: ["gasanov"]
    },
    {
      id: "ortho",
      name: "Брекеты и элайнеры",
      bookingLabel: "Консультация ортодонта",
      desc: "Запись на первичную консультацию ортодонта",
      tag: "Консультация · бесплатно",
      price: "от 140 000 ₽",
      docs: ["gasanov"]
    }
  ];

  const WD_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const WD_RU = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  const MON_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const MON_NOM = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];

  const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const mskNowDate = () => new Date(Date.now() + (180 + new Date().getTimezoneOffset()) * 60000);
  const toIso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const humanDate = iso => {
    const d = new Date(iso + "T00:00");
    return `${WD_RU[d.getDay()]}, ${d.getDate()} ${MON_GEN[d.getMonth()]}`;
  };
  const endHour = (time, duration = DURATION_MIN) => {
    const [h, m] = time.split(":").map(Number);
    const end = h * 60 + m + duration;
    return `${pad(Math.floor(end / 60))}:${pad(end % 60)}`;
  };
  const makeIdemKey = () => (global.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("ald-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10));

  function calBounds() {
    const today = mskNowDate();
    const minKey = today.getFullYear() * 12 + today.getMonth();
    const maxD = new Date(today.getFullYear(), today.getMonth(), today.getDate() + HORIZON_DAYS - 1);
    const maxKey = maxD.getFullYear() * 12 + maxD.getMonth();
    return { minKey, maxKey };
  }

  function detectTgWebApp() {
    const tg = global.Telegram && global.Telegram.WebApp;
    if (!tg) return null;
    // initData is non-empty when actually launched inside Telegram Mini App
    return (tg.initData && tg.initData.length > 0) ? tg : null;
  }

  function init(options) {
    const cfg = Object.assign({
      mode: "modal",             // "modal" | "inline"
      mountEl: null,
      imgBase: "img/",
      privacyUrl: "privacy/",
      apiUrl: API_URL
    }, options || {});

    const DOCTORS = DOCTORS_BASE.map(d => Object.assign({}, d, {
      photo: cfg.imgBase.replace(/\/?$/, "/") + d.photoFile
    }));

    const tg = detectTgWebApp();
    if (tg) {
      try {
        tg.ready();
        tg.expand();
        document.documentElement.classList.add("is-tg-webapp");
      } catch (_) {}
    }

    // На iOS 26.5+ Safari программный label.click() заблокирован Apple:
    // Taptic Engine срабатывает только когда палец напрямую касается прозрачного <label for="switch"> поверх кнопки.
    const isIosBrowser = !tg && /iP(hone|ad|od)/i.test(navigator.userAgent || "");
    const IOS_SW_ID = "ald-ios-haptic-sw";
    function ensureIosSwitchInput() {
      if (!isIosBrowser || !document.body) return false;
      if (!document.getElementById(IOS_SW_ID)) {
        const inp = document.createElement("input");
        inp.type = "checkbox";
        inp.id = IOS_SW_ID;
        inp.setAttribute("switch", "");
        inp.setAttribute("aria-hidden", "true");
        inp.tabIndex = -1;
        inp.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0.01;pointer-events:none;";
        document.body.appendChild(inp);
      }
      return true;
    }
    function attachIosHaptics(scope) {
      if (!ensureIosSwitchInput() || !scope) return;
      scope.querySelectorAll("button:not(:disabled), [data-open-booking]").forEach(el => {
        if (el.querySelector(".ab-ios-tap")) return;
        const pos = global.getComputedStyle ? global.getComputedStyle(el).position : "";
        if (!pos || pos === "static") el.classList.add("ab-ios-host");
        const lbl = document.createElement("label");
        lbl.htmlFor = IOS_SW_ID;
        lbl.className = "ab-ios-tap";
        lbl.setAttribute("aria-hidden", "true");
        el.appendChild(lbl);
      });
    }

    let lastTapHapticAt = 0;
    function haptic(type, fromTap) {
      const now = Date.now();
      if (fromTap) {
        if (now - lastTapHapticAt < 140) return;
        lastTapHapticAt = now;
      }
      const rawTg = global.Telegram && global.Telegram.WebApp;
      const tgHaptic = (tg && tg.HapticFeedback) || (rawTg && rawTg.platform && rawTg.platform !== "unknown" && rawTg.HapticFeedback);
      if (tgHaptic) {
        try {
          if (type === "success") {
            tgHaptic.notificationOccurred("success");
            setTimeout(() => { try { tgHaptic.impactOccurred("heavy"); } catch (_) {} }, 80);
            setTimeout(() => { try { tgHaptic.impactOccurred("heavy"); } catch (_) {} }, 150);
          } else if (type === "error") {
            tgHaptic.notificationOccurred("error");
            setTimeout(() => { try { tgHaptic.impactOccurred("heavy"); } catch (_) {} }, 70);
          } else if (type === "heavy" || type === "medium") {
            tgHaptic.impactOccurred("heavy");
            setTimeout(() => { try { tgHaptic.impactOccurred("heavy"); } catch (_) {} }, 35);
            setTimeout(() => { try { tgHaptic.impactOccurred("rigid"); } catch (_) {} }, 70);
          } else {
            tgHaptic.impactOccurred("heavy");
            setTimeout(() => { try { tgHaptic.impactOccurred("heavy"); } catch (_) {} }, 35);
          }
        } catch (_) {}
      }
      if (navigator && typeof navigator.vibrate === "function") {
        try {
          if (type === "success") navigator.vibrate([70, 50, 110]);
          else if (type === "error") navigator.vibrate([80, 45, 80]);
          else if (type === "heavy" || type === "medium") navigator.vibrate([85]);
          else if (type === "light") navigator.vibrate([60]);
          else navigator.vibrate([45]);
          return;
        } catch (_) {}
      }
    }

    function classifyTapHaptic(el) {
      if (!el || (el.closest && el.closest("#aldHtBox"))) return null;
      const btn = el.closest("button:not(:disabled), [data-open-booking], a.btn, .mobile-bar a, .header-call, .zapis-back, summary");
      if (!btn) return null;
      if (btn.classList.contains("ab-btn-cta") || btn.classList.contains("ab-btn-danger-solid")) return "medium";
      if (btn.classList.contains("ab-card") || btn.classList.contains("ab-time-btn") || btn.classList.contains("ab-quick-btn") || btn.hasAttribute("data-open-booking")) return "light";
      return "selection";
    }

    // На Android Chrome pointerup/touchend (а не click) является activation-triggering событием по спецификации HTML
    // и срабатывает до синхронной перерисовки DOM в click-обработчике.
    if (!isIosBrowser) {
      document.addEventListener("pointerup", e => {
        if (e.pointerType === "mouse") return;
        const kind = classifyTapHaptic(e.target);
        if (kind) haptic(kind, true);
      }, { capture: true, passive: true });
    }

    function mountHapticDiagnostics() {
      if (!/[?&]haptic_test=1(?:&|$)/.test(location.search || "") || !document.body) return;
      const box = document.createElement("div");
      box.id = "aldHtBox";
      box.style.cssText = "position:fixed;left:10px;right:10px;bottom:10px;z-index:99999;background:#111827;color:#fff;border-radius:14px;padding:12px;font:13px/1.35 system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.4);";
      const ua = navigator.userAgent || "";
      const mAnd = ua.match(/Android\s[\d.]+/i);
      const mChr = ua.match(/Chrome\/[\d.]+/i);
      const hasVib = typeof navigator.vibrate === "function";
      box.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">` +
          `<b>Haptic Test (${esc((mAnd && mAnd[0]) || "OS?")} · ${esc((mChr && mChr[0]) || "Browser?")})</b>` +
          `<button type="button" data-ht-close style="background:#374151;color:#fff;border:0;border-radius:8px;padding:4px 9px;">✕</button>` +
        `</div>` +
        `<div id="aldHtLog" style="font-size:12px;color:#93c5fd;margin-bottom:8px;">vibrate=${hasVib ? "fn" : "NO"} · tg=${tg ? "yes" : "no"}</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:6px;">` +
          `<button type="button" data-ht="60" style="padding:8px 10px;border-radius:8px;border:0;background:#2563eb;color:#fff;font-weight:600;">60 ms</button>` +
          `<button type="button" data-ht="200" style="padding:8px 10px;border-radius:8px;border:0;background:#2563eb;color:#fff;font-weight:600;">200 ms</button>` +
          `<button type="button" data-ht="1005" style="padding:8px 10px;border-radius:8px;border:0;background:#d97706;color:#fff;font-weight:600;">1005 ms</button>` +
          `<button type="button" data-ht="cut0" style="padding:8px 10px;border-radius:8px;border:0;background:#059669;color:#fff;font-weight:600;">1005→0 (60ms)</button>` +
          `<button type="button" data-ht="cut1" style="padding:8px 10px;border-radius:8px;border:0;background:#059669;color:#fff;font-weight:600;">1005→1 (60ms)</button>` +
        `</div>`;
      document.body.appendChild(box);
      const logEl = box.querySelector("#aldHtLog");
      box.addEventListener("click", e => {
        if (e.target.closest("[data-ht-close]")) { box.remove(); return; }
        const btn = e.target.closest("[data-ht]");
        if (!btn) return;
        e.stopPropagation();
        const mode = btn.getAttribute("data-ht");
        const act = navigator.userActivation ? `act=${navigator.userActivation.hasBeenActive}/${navigator.userActivation.isActive}` : "act=n/a";
        let res = "no-api";
        try {
          if (typeof navigator.vibrate === "function") {
            if (mode === "60") res = String(navigator.vibrate(60));
            else if (mode === "200") res = String(navigator.vibrate([200]));
            else if (mode === "1005") res = String(navigator.vibrate(1005));
            else if (mode === "cut0") {
              res = String(navigator.vibrate(1005));
              setTimeout(() => { try { navigator.vibrate(0); } catch (_) {} }, 60);
            } else if (mode === "cut1") {
              res = String(navigator.vibrate(1005));
              setTimeout(() => { try { navigator.vibrate([1]); } catch (_) {} }, 60);
            }
          }
        } catch (err) { res = "ERR:" + err.message; }
        logEl.textContent = `mode=${mode} → ret=${res} · ${act} · hidden=${document.hidden}`;
      });
    }
    mountHapticDiagnostics();

    // Создаём DOM-контейнер
    let $backdrop = null;
    let $root = null;
    let $main = null;

    if (cfg.mode === "modal") {
      $backdrop = document.createElement("div");
      $backdrop.className = "ald-backdrop";
      $backdrop.setAttribute("aria-hidden", "true");
      $backdrop.innerHTML = `
        <div class="ald-w is-modal ald-w-modal" role="dialog" aria-modal="true" aria-label="Онлайн-запись AL-DENT">
          <button type="button" class="ald-w-close" data-ab-close aria-label="Закрыть окно записи">×</button>
          <section class="ab-main" id="aldBookMain"></section>
        </div>
      `;
      document.body.appendChild($backdrop);
      $root = $backdrop.querySelector(".ald-w");
      $main = $backdrop.querySelector(".ab-main");
    } else {
      const host = cfg.mountEl || document.getElementById("aldBookMount") || document.body;
      host.innerHTML = `
        <div class="ald-w ald-w-modal" role="region" aria-label="Онлайн-запись AL-DENT">
          <section class="ab-main" id="aldBookMain"></section>
        </div>
      `;
      $root = host.querySelector(".ald-w");
      $main = host.querySelector(".ab-main");
    }

    let memProfile = null;
    const CYR_WORD_RE = /^[А-ЯЁа-яё]{2,}(?:-[А-ЯЁа-яё]{2,})*$/;
    const NON_CYR_FIO_RE = /[^А-ЯЁа-яё\s-]/g;

    function isCyrFioText(s) {
      const t = String(s || "").trim();
      return !!t && !/[^А-ЯЁа-яё\s-]/.test(t);
    }

    function normalizeCyrFio(s) {
      return String(s || "")
        .trim()
        .replace(/\s+/g, " ")
        .split(" ")
        .filter(Boolean)
        .map(w => w.split("-").map(p => p ? p[0].toUpperCase() + p.slice(1).toLowerCase() : "").join("-"))
        .join(" ");
    }

    function validateCyrFio(raw) {
      const s = String(raw || "").trim();
      if (!s) return { ok: false, err: "укажите фамилию, имя и отчество на русском" };
      if (/[^А-ЯЁа-яё\s-]/.test(s)) {
        return { ok: false, err: "укажите ФИО только русскими буквами (без латиницы и цифр)" };
      }
      const parts = s.replace(/\s+/g, " ").split(" ").filter(Boolean);
      if (parts.length < 3) {
        return { ok: false, err: "укажите полностью фамилию, имя и отчество (3 слова)" };
      }
      if (!parts.slice(0, 3).every(w => CYR_WORD_RE.test(w))) {
        return { ok: false, err: "проверьте ФИО: каждое слово должно состоять минимум из 2 русских букв" };
      }
      return { ok: true, value: normalizeCyrFio(parts.join(" ")) };
    }

    function loadSavedProfile() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && (p.fio || p.phone)) {
            const fioClean = isCyrFioText(p.fio) ? p.fio : "";
            return { fio: fioClean, phone: p.phone || "" };
          }
        }
      } catch (_) {}
      return memProfile;
    }
    function saveProfile(p) {
      const clean = { fio: p.fio || "", phone: p.phone || "" };
      memProfile = clean;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(clean)); } catch (_) {}
    }
    function clearSavedProfile() {
      memProfile = null;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }

    function tgPrefillFio() {
      if (!tg || !tg.initDataUnsafe || !tg.initDataUnsafe.user) return "";
      const u = tg.initDataUnsafe.user;
      if (u.last_name && u.first_name) {
        const cand = `${u.last_name} ${u.first_name}`.trim();
        return isCyrFioText(cand) ? cand : "";
      }
      return "";
    }

    function makeInitialForm() {
      const saved = loadSavedProfile();
      if (saved && (saved.fio || saved.phone)) {
        return {
          fio: saved.fio || "",
          phone: saved.phone || "",
          commentTags: [],
          comment: "",
          showCommentInput: false,
          forOther: false,
          consent: false,
          prefilled: true
        };
      }
      return {
        fio: tgPrefillFio(),
        phone: "",
        commentTags: [],
        comment: "",
        showCommentInput: false,
        forOther: false,
        consent: false,
        prefilled: false
      };
    }

    const nowM = mskNowDate();
    const state = {
      isOpen: cfg.mode === "inline",
      mode: "doctor",
      step: "pick",
      serviceId: null,
      doctorId: null,
      combinedMode: false,
      calFilterDoc: "all",
      calYear: nowM.getFullYear(),
      calMonth: nowM.getMonth(),
      allSlots: {},             // { docId: { iso: ["13:00", ...] } }
      slotsStatus: "idle",      // "idle" | "loading" | "ready" | "error"
      slotsFetchedAt: 0,
      slotsErr: "",
      selectedDate: null,
      selectedTime: null,
      slotConflictMsg: "",
      existingConflict: null,   // { appt_id, date, time, doctor_id, doctor_name, manage_token }
      rescheduledFromLabel: "",
      reschedulingFrom: null,
      confirmCancel: false,
      doneStatus: "booked",
      manageToken: "",
      bookingId: null,
      duration: DURATION_MIN,
      resume: false,
      idemKey: makeIdemKey(),
      busy: false,              // true while POST book / reschedule / cancel is in flight
      busyLabel: "",
      form: makeInitialForm(),
      badFields: {},
      err: ""
    };

    let slotsPromise = null;

    function fetchSlots(force) {
      const fresh = Boolean(force);
      if (!fresh && state.slotsStatus === "ready" && (Date.now() - state.slotsFetchedAt) < SLOTS_CLIENT_TTL_MS) {
        return Promise.resolve(state.allSlots);
      }
      if (!fresh && slotsPromise) return slotsPromise;

      state.slotsStatus = "loading";
      state.slotsErr = "";
      const url = cfg.apiUrl + (cfg.apiUrl.includes("?") ? "&" : "?") + "action=slots" + (fresh ? "&fresh=1" : "");
      slotsPromise = fetch(url, { method: "GET", headers: { "Accept": "application/json" } })
        .then(r => r.json().then(body => ({ ok: r.ok, body })))
        .then(({ ok, body }) => {
          if (!ok || !body || !body.ok || !body.slots) {
            throw new Error((body && body.message) || "Не удалось загрузить расписание");
          }
          state.allSlots = body.slots;
          state.slotsStatus = "ready";
          state.slotsFetchedAt = Date.now();
          state.slotsErr = "";
          if (state.step === "calendar" && !state.busy) {
            ensureValidCalendarDate(true);
            render();
          } else if (state.step === "pick" || state.step === "subpick") {
            render();
          }
          return state.allSlots;
        })
        .catch(err => {
          state.slotsStatus = "error";
          state.slotsErr = err && err.message ? err.message : "Не удалось загрузить расписание";
          if (state.step === "calendar" || state.step === "pick" || state.step === "subpick") {
            render();
          }
          return null;
        })
        .finally(() => {
          slotsPromise = null;
        });

      return slotsPromise;
    }

    function removeSlotLocally(docId, iso, time) {
      const m = state.allSlots[docId];
      if (!m || !m[iso]) return;
      m[iso] = m[iso].filter(t => t !== time);
      if (!m[iso].length) delete m[iso];
    }

    const getService = () => SERVICES.find(s => s.id === state.serviceId) || null;
    const getDoctor = (id) => DOCTORS.find(d => d.id === (id || state.doctorId)) || null;

    function activeCalDocIds() {
      const svc = getService();
      if (state.combinedMode && svc && svc.combinedDocs && !state.reschedulingFrom) {
        return state.calFilterDoc === "all" ? svc.docs : [state.calFilterDoc];
      }
      return state.doctorId ? [state.doctorId] : [];
    }

    function timesFor(id, date) {
      const times = state.allSlots[id]?.[date] || [];
      if (!state.reschedulingFrom || state.duration <= DURATION_MIN) return times;
      return times.filter(time => {
        for (let offset = DURATION_MIN; offset < state.duration; offset += DURATION_MIN) {
          if (!times.includes(endHour(time, offset))) return false;
        }
        return true;
      });
    }

    function findNearestAcross(docIds) {
      let best = null;
      docIds.forEach(docId => {
        const map = state.allSlots[docId] || {};
        const keys = Object.keys(map).sort();
        for (const k of keys) {
          const times = timesFor(docId, k);
          if (times.length) {
            const cand = { date: k, time: times[0], docId };
            if (!best || cand.date < best.date || (cand.date === best.date && cand.time < best.time)) {
              best = cand;
            }
            break;
          }
        }
      });
      return best;
    }

    function dayHasSlots(iso, docIds) {
      return docIds.some(id => timesFor(id, iso).length > 0);
    }

    function ensureValidCalendarDate(keepDate) {
      const ids = activeCalDocIds();
      const near = findNearestAcross(ids);
      if (!keepDate || !state.selectedDate || !dayHasSlots(state.selectedDate, ids)) {
        state.selectedDate = near ? near.date : null;
      }
      if (state.selectedDate) {
        const d = new Date(state.selectedDate + "T00:00");
        state.calYear = d.getFullYear();
        state.calMonth = d.getMonth();
      } else {
        const t = mskNowDate();
        state.calYear = t.getFullYear();
        state.calMonth = t.getMonth();
      }
    }

    function openCalendarStep(keepDate, forceRefresh) {
      state.step = "calendar";
      if (forceRefresh || state.slotsStatus === "idle" || state.slotsStatus === "error") {
        fetchSlots(Boolean(forceRefresh));
      }
      if (state.slotsStatus === "ready") {
        ensureValidCalendarDate(keepDate);
      }
      render();
    }

    function nearestBadgeForDoctor(docId) {
      if (state.slotsStatus === "loading" || state.slotsStatus === "idle") {
        return `<span class="ab-doc-near is-loading">Загружаем окна…</span>`;
      }
      if (state.slotsStatus === "error") {
        return "";
      }
      const map = state.allSlots[docId] || {};
      const keys = Object.keys(map).sort();
      const nowD = mskNowDate();
      const todayIso = toIso(nowD);
      const tom = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() + 1);
      const tomIso = toIso(tom);
      for (const k of keys) {
        if (map[k] && map[k].length) {
          const dayLbl = k === todayIso ? "сегодня" : (k === tomIso ? "завтра" : humanDate(k));
          return `<span class="ab-doc-near">● Ближайшее: ${esc(dayLbl)}, ${esc(map[k][0])}</span>`;
        }
      }
      return `<span class="ab-doc-near is-empty">Нет окон — уточним в Telegram</span>`;
    }

    function avatarHtml(d) {
      return `<span class="ab-doc-ava" style="background:${d.bg}"><img src="${esc(d.photo)}" alt="${esc(d.name)}" onerror="this.remove()"></span>`;
    }

    let navTimer = null;
    let isTransitioning = false;
    let prevStep = null;
    let animSlots = false;
    let animDoneCheck = false;
    let animErrShake = false;
    let animCommentReveal = false;
    let animCancelReveal = false;

    function tapThen(el, fn, delay) {
      if (isTransitioning || state.busy) return;
      isTransitioning = true;
      if (el) {
        if (el.classList.contains("ab-time-btn")) {
          $main.querySelectorAll(".ab-time-btn.is-sel").forEach(b => b.classList.remove("is-sel"));
        }
        el.classList.add("is-picked");
      }
      navTimer = setTimeout(() => {
        navTimer = null;
        isTransitioning = false;
        fn();
      }, delay || 210);
    }

    function resetWidget(preset) {
      if (navTimer) { clearTimeout(navTimer); navTimer = null; }
      isTransitioning = false;
      state.mode = (preset && preset.mode === "service") ? "service" : "doctor";
      state.step = "pick";
      state.serviceId = null;
      state.doctorId = null;
      state.combinedMode = false;
      state.calFilterDoc = "all";
      state.selectedDate = null;
      state.selectedTime = null;
      state.slotConflictMsg = "";
      state.existingConflict = null;
      state.rescheduledFromLabel = "";
      state.reschedulingFrom = null;
      state.confirmCancel = false;
      state.doneStatus = "booked";
      state.manageToken = "";
      state.bookingId = null;
      state.duration = DURATION_MIN;
      state.resume = false;
      state.idemKey = makeIdemKey();
      state.busy = false;
      state.busyLabel = "";
      state.form = makeInitialForm();
      state.badFields = {};
      state.err = "";

      const docId = preset && preset.doctor && DOCTORS.some(d => d.id === preset.doctor) ? preset.doctor : null;
      const svcId = preset && preset.service && SERVICES.some(s => s.id === preset.service) ? preset.service : null;

      if (docId && svcId) {
        state.doctorId = docId;
        state.serviceId = svcId;
        state.mode = "doctor";
        openCalendarStep(false, false);
        return;
      }
      if (docId) {
        state.doctorId = docId;
        state.mode = "doctor";
        state.step = "subpick";
        render();
        return;
      }
      if (svcId) {
        state.serviceId = svcId;
        state.mode = "service";
        const svc = getService();
        if (svc.combinedDocs) {
          state.combinedMode = true;
          openCalendarStep(false, false);
          return;
        }
        if (svc.docs.length === 1) {
          state.doctorId = svc.docs[0];
          openCalendarStep(false, false);
          return;
        }
        state.step = "subpick";
        render();
        return;
      }

      render();
    }

    function stepIndex() {
      if (state.step === "pick") return 1;
      if (state.step === "subpick") return 2;
      if (state.step === "calendar") return 3;
      if (state.step === "form") return 4;
      return 5;
    }

    function syncTgBackButton() {
      if (!tg || !tg.BackButton) return;
      try {
        if (state.step === "pick" || state.step === "done" || state.step === "uncertain") {
          tg.BackButton.hide();
        } else {
          tg.BackButton.show();
        }
      } catch (_) {}
    }

    function goBackStep() {
      if (state.busy || state.step === "uncertain" || isTransitioning) return;
      if (state.step === "calendar" && state.reschedulingFrom) {
        state.doctorId = state.reschedulingFrom.docId;
        state.selectedDate = state.reschedulingFrom.date;
        state.selectedTime = state.reschedulingFrom.time;
        state.reschedulingFrom = null;
        state.slotConflictMsg = "";
        state.step = "done";
        render();
        return;
      }
      if (state.step === "form") {
        syncFormFromDom();
        state.existingConflict = null;
        openCalendarStep(true, false);
        return;
      }
      if (state.step === "subpick") {
        state.step = "pick";
      } else if (state.step === "calendar") {
        const svc = getService();
        state.step = (state.combinedMode || (state.mode === "service" && svc && svc.docs.length === 1)) ? "pick" : "subpick";
      }
      render();
    }

    if (tg && tg.BackButton) {
      try { tg.BackButton.onClick(goBackStep); } catch (_) {}
    }

    function renderStepsBar() {
      const idx = stepIndex();
      return `<div class="ab-steps-bar">${[1, 2, 3, 4].map(n =>
        `<div class="ab-step-seg ${idx > n ? "is-done" : (idx === n ? "is-cur" : "")}"></div>`
      ).join("")}</div>`;
    }

    function renderCrumbs() {
      if (state.reschedulingFrom) return "";
      const svc = getService();
      const doc = getDoctor();
      const isCombined = state.combinedMode && svc && svc.combinedDocs && !state.reschedulingFrom;
      const items = [];
      if (doc && !isCombined) {
        items.push(`<button type="button" class="ab-crumb" data-jump="doctor">${esc(doc.shortName)} <span class="ab-edit-ic">✎</span></button>`);
      }
      if (svc) {
        items.push(`<button type="button" class="ab-crumb" data-jump="service">${esc(svc.name)} <span class="ab-edit-ic">✎</span></button>`);
      }
      return items.length ? `<div class="ab-crumbs">${items.join("")}</div>` : "";
    }

    function renderCalendar() {
      const svc = getService();
      const isCombined = state.combinedMode && svc && svc.combinedDocs && !state.reschedulingFrom;
      const docIds = activeCalDocIds();

      const headerBlock = `
        ${renderStepsBar()}
        ${renderCrumbs()}
        <div>
          <h2 class="ab-h">${state.reschedulingFrom ? "Перенос записи" : "Выберите время"}</h2>
          ${isCombined
            ? ""
            : `<div class="ab-doc-mini"><img src="${esc(getDoctor().photo)}" alt="${esc(getDoctor().name)}"><span class="ab-sub" style="margin:0">${esc(getDoctor().shortName)} · ${state.duration} мин</span></div>`}
        </div>
        ${state.reschedulingFrom ? `<div class="ab-resched-banner">🔁 Перенос с ${esc(humanDate(state.reschedulingFrom.date))}, ${esc(state.reschedulingFrom.time)}</div>` : ""}
        ${state.slotConflictMsg ? `<div class="ab-warn-banner">⚠️ ${esc(state.slotConflictMsg)}</div>` : ""}
      `;

      if (state.slotsStatus === "loading" || state.slotsStatus === "idle") {
        return `
          ${headerBlock}
          <div class="ab-loading-box">
            <div class="ab-spinner"></div>
            <div>Загружаем актуальное расписание врачей…</div>
          </div>
          <div class="ab-nav"><button type="button" class="ab-btn-back" id="abBack">Назад</button></div>
        `;
      }

      if (state.slotsStatus === "error") {
        return `
          ${headerBlock}
          <div class="ab-loading-box">
            <div>Не удалось загрузить расписание.<br>Проверьте соединение или напишите нам в Telegram.</div>
            <div class="ab-done-actions">
              <button type="button" class="ab-btn-manage" id="abRetrySlots">Обновить расписание</button>
              <a class="ab-btn-soft ab-btn-tg" href="https://t.me/+79013898799" target="_blank" rel="noopener">✈️ Telegram</a>
            </div>
          </div>
          <div class="ab-nav"><button type="button" class="ab-btn-back" id="abBack">Назад</button></div>
        `;
      }

      const first = new Date(state.calYear, state.calMonth, 1);
      const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
      const startPad = (first.getDay() + 6) % 7;
      const todayIso = toIso(mskNowDate());

      const rawCells = [];
      for (let i = 0; i < startPad; i++) rawCells.push(null);
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${state.calYear}-${pad(state.calMonth + 1)}-${pad(day)}`;
        rawCells.push({ day, iso, free: dayHasSlots(iso, docIds), sel: state.selectedDate === iso });
      }
      while (rawCells.length % 7 !== 0) rawCells.push(null);

      let cells = WD_SHORT.map(w => `<div class="ab-cal-wd">${w}</div>`).join("");
      for (let w = 0; w < rawCells.length; w += 7) {
        const week = rawCells.slice(w, w + 7);
        const lastDay = [...week].reverse().find(Boolean);
        if (lastDay && lastDay.iso < todayIso) continue;
        for (const c of week) {
          if (!c) {
            cells += `<div class="ab-cal-pad"></div>`;
          } else {
            cells += `<button type="button" class="ab-cal-day ${c.sel ? "is-sel" : ""}" data-pick-date="${c.iso}" ${c.free ? "" : "disabled"}>
              <span>${c.day}</span>${c.free ? '<span class="ab-dot"></span>' : ""}
            </button>`;
          }
        }
      }

      const near = findNearestAcross(docIds);
      const nearDoc = near ? getDoctor(near.docId) : null;
      const refreshSlots = animSlots;
      animSlots = false;

      let timesHtml = "";
      if (!state.selectedDate) {
        timesHtml = `<span style="color:var(--ab-mute);font-size:13px">На ближайшие 45 дней свободных окон нет — напишите нам в Telegram, подберём время.</span>`;
      } else if (isCombined) {
        let slotIdx = 0;
        const blocks = docIds.map(id => {
          const d = getDoctor(id);
          const list = timesFor(id, state.selectedDate);
          if (!list.length) return "";
          const shortSpec = d.role.split(/[·,]/)[0].trim();
          return `
            <div class="ab-times-group">
              <div class="ab-times-doc-lbl"><img src="${esc(d.photo)}" alt="${esc(d.name)}" style="width:24px;height:24px;border-radius:50%;object-fit:cover;object-position:center top;border:1px solid var(--ab-soft2)">${esc(d.shortName)} <span>· ${esc(shortSpec)}</span></div>
              <div class="ab-times-grid">
                ${list.map(t => {
                  const isSel = state.selectedTime === t && state.doctorId === id;
                  const dly = refreshSlots ? ` style="animation-delay:${Math.min(slotIdx++, 8) * 18}ms"` : "";
                  return `<button type="button" class="ab-time-btn ${isSel ? "is-sel" : ""}" data-pick-slot="${id}|${t}"${dly}>${t}</button>`;
                }).join("")}
              </div>
            </div>
          `;
        }).filter(Boolean).join("");
        timesHtml = blocks || `<span style="color:var(--ab-mute);font-size:13px">Нет свободных окон</span>`;
      } else {
        const id = docIds[0];
        const list = timesFor(id, state.selectedDate);
        timesHtml = list.length
          ? `<div class="ab-times-grid">${list.map((t, i) => {
              const dly = refreshSlots ? ` style="animation-delay:${Math.min(i, 8) * 18}ms"` : "";
              return `<button type="button" class="ab-time-btn ${state.selectedTime === t ? "is-sel" : ""}" data-pick-slot="${id}|${t}"${dly}>${t}</button>`;
            }).join("")}</div>`
          : `<span style="color:var(--ab-mute);font-size:13px">Нет свободных окон</span>`;
      }

      const { minKey, maxKey } = calBounds();
      const curKey = state.calYear * 12 + state.calMonth;

      return `
        ${headerBlock}
        ${isCombined ? `
          <div class="ab-doc-filter">
            <button type="button" class="ab-doc-chip ${state.calFilterDoc === "all" ? "is-on" : ""}" data-cal-filter="all">Любой врач</button>
            ${svc.docs.map(id => {
              const d = getDoctor(id);
              return `<button type="button" class="ab-doc-chip ${state.calFilterDoc === id ? "is-on" : ""}" data-cal-filter="${id}">${esc(d.name.split(" ")[0])}</button>`;
            }).join("")}
          </div>
        ` : ""}
        ${near ? `
          <div class="ab-quick-box ${isCombined ? "is-urgent" : ""}">
            <div>
              <b>Ближайшее: ${esc(humanDate(near.date))}, ${esc(near.time)}</b>
              ${isCombined ? `<span>${esc(nearDoc.shortName)}</span>` : ""}
            </div>
            <button type="button" class="ab-quick-btn" data-quick-slot="${near.docId}|${near.date}|${near.time}">Выбрать</button>
          </div>
        ` : ""}
        <div>
          <div class="ab-cal-head">
            <div class="ab-cal-month">${MON_NOM[state.calMonth]} ${state.calYear}</div>
            <div class="ab-cal-nav">
              <button type="button" data-cal-nav="-1" aria-label="Предыдущий месяц" ${curKey <= minKey ? "disabled" : ""}>‹</button>
              <button type="button" data-cal-nav="1" aria-label="Следующий месяц" ${curKey >= maxKey ? "disabled" : ""}>›</button>
            </div>
          </div>
          <div class="ab-cal-grid">${cells}</div>
        </div>
        <div class="${refreshSlots ? "is-slots-refresh" : ""}">
          <div class="ab-times-head">${state.selectedDate ? `${esc(humanDate(state.selectedDate))} · ${state.duration} мин` : "Свободное время"}</div>
          <div style="display:grid;gap:10px">${timesHtml}</div>
        </div>
        <div class="ab-waitlist-box">
          <span><b>Нет нужного времени?</b> Подберём окно</span>
          <a class="ab-waitlist-link" href="https://t.me/+79013898799" target="_blank" rel="noopener">✈️ Telegram</a>
        </div>
        <div class="ab-nav">
          <button type="button" class="ab-btn-back" id="abBack">Назад</button>
        </div>
      `;
    }

    function render() {
      try { renderInner(); } finally { attachIosHaptics($main); }
    }

    function renderInner() {
      syncTgBackButton();
      if (state.busy) {
        $main.innerHTML = `<div class="ab-loading-box" role="status"><div class="ab-spinner"></div>
          <div>${esc(state.busyLabel || "Записываем…")}</div></div>`;
        return;
      }
      if (state.step === "uncertain") {
        $main.innerHTML = `<div class="ab-done-box">
          <h2 class="ab-h">Нужно проверить запись</h2>
          <p role="alert" class="ab-sub">${esc(state.err)}</p>
          <a class="ab-btn-soft" href="tel:+79013898799">Позвонить в клинику</a>
          <a class="ab-btn-soft ab-btn-tg" href="https://t.me/+79013898799" target="_blank" rel="noopener">Написать в Telegram</a>
        </div>`;
        return;
      }
      const stepChanged = prevStep !== null && prevStep !== state.step;
      prevStep = state.step;
      if (stepChanged) {
        $main.classList.remove("is-entering");
        void $main.offsetWidth;
        $main.classList.add("is-entering");
      } else {
        $main.classList.remove("is-entering");
      }

      if (state.step === "pick") {
        const seg = `
          <div class="ab-seg" role="tablist">
            <button type="button" data-mode="doctor" class="${state.mode === "doctor" ? "is-on" : ""}">По врачу</button>
            <button type="button" data-mode="service" class="${state.mode === "service" ? "is-on" : ""}">По услуге</button>
          </div>
        `;
        if (state.mode === "doctor") {
          $main.innerHTML = `
            ${renderStepsBar()}
            <div>
              <h2 class="ab-h">Онлайн-запись</h2>
              <p class="ab-sub">Выберите врача — консультация у любого специалиста бесплатно.</p>
            </div>
            ${seg}
            <button type="button" class="ab-card is-wide" data-pick-pain-fast>
              <div class="ab-card-top">
                <b>Острая боль</b>
                <span class="ab-card-price">Срочно</span>
              </div>
              <small>Сразу покажем ближайший свободный час у терапевта или хирурга</small>
            </button>
            <div class="ab-doc-list">
              ${DOCTORS.map(d => `
                <button type="button" class="ab-card ab-doc-card" data-pick-doc-first="${d.id}">
                  ${avatarHtml(d)}
                  <span class="ab-doc-info">
                    <b>${esc(d.name)}${d.exp ? `<span class="ab-doc-exp">${esc(d.exp)}</span>` : ""}</b>
                    <span class="ab-doc-role">${esc(d.role)}</span>
                    <span class="ab-doc-sched">${esc(d.sched)}</span>
                    ${nearestBadgeForDoctor(d.id)}
                  </span>
                </button>
              `).join("")}
            </div>
            <div class="ab-clinic-foot">Москва, Шенкурский проезд, 6 · м. Алтуфьево · <a href="tel:+79013898799">+7 901 389-87-99</a></div>
          `;
        } else {
          $main.innerHTML = `
            ${renderStepsBar()}
            <div>
              <h2 class="ab-h">Онлайн-запись</h2>
              <p class="ab-sub">Выберите услугу, врача и удобное время. Консультация — бесплатно.</p>
            </div>
            ${seg}
            <div class="ab-grid-2">
              ${SERVICES.filter(s => !s.doctorOnly).map(s => `
                <button type="button" class="ab-card ${s.wide ? "is-wide" : ""}" data-pick-svc="${s.id}">
                  <div class="ab-card-top">
                    <b>${esc(s.name)}</b>
                    <span class="ab-card-price">${esc(s.price)}</span>
                  </div>
                  <small>${esc(s.desc)}</small>
                  ${s.tag ? `<span class="ab-card-tag">${esc(s.tag)}</span>` : ""}
                </button>
              `).join("")}
            </div>
            <div class="ab-clinic-foot">Москва, Шенкурский проезд, 6 · м. Алтуфьево · <a href="tel:+79013898799">+7 901 389-87-99</a></div>
          `;
        }
        return;
      }

      if (state.step === "subpick") {
        if (state.mode === "service") {
          const svc = getService();
          const docs = DOCTORS.filter(d => svc.docs.includes(d.id));
          $main.innerHTML = `
            ${renderStepsBar()}
            ${renderCrumbs()}
            <div>
              <h2 class="ab-h">К какому врачу?</h2>
              <p class="ab-sub">${esc(svc.bookingLabel)} · ${state.duration} мин</p>
            </div>
            <div class="ab-doc-list">
              ${docs.map(d => `
                <button type="button" class="ab-card ab-doc-card" data-pick-doc="${d.id}">
                  ${avatarHtml(d)}
                  <span class="ab-doc-info">
                    <b>${esc(d.name)}${d.exp ? `<span class="ab-doc-exp">${esc(d.exp)}</span>` : ""}</b>
                    <span class="ab-doc-role">${esc(d.role)}</span>
                    <span class="ab-doc-sched">${esc(d.sched)}</span>
                    ${nearestBadgeForDoctor(d.id)}
                  </span>
                </button>
              `).join("")}
            </div>
            <div class="ab-nav">
              <button type="button" class="ab-btn-back" id="abBack">Назад</button>
            </div>
          `;
        } else {
          const doc = getDoctor();
          const svcs = SERVICES.filter(s => s.docs.includes(doc.id));
          $main.innerHTML = `
            ${renderStepsBar()}
            ${renderCrumbs()}
            <div>
              <h2 class="ab-h">С чем вы хотите прийти?</h2>
              <p class="ab-sub">Врач: ${esc(doc.name)}</p>
            </div>
            <div class="${svcs.length % 2 === 1 ? "ab-doc-list" : "ab-grid-2"}">
              ${svcs.map(s => `
                <button type="button" class="ab-card ${s.combinedDocs ? "is-urgent" : ""}" data-pick-svc-for-doc="${s.id}">
                  <div class="ab-card-top">
                    <b>${esc(s.name)}</b>
                    <span class="ab-card-price">${esc(s.price)}</span>
                  </div>
                  <small>${esc(s.combinedDocs ? "Срочный приём при острой боли у выбранного врача" : s.desc)}</small>
                  ${s.tag ? `<span class="ab-card-tag">${esc(s.tag)}</span>` : ""}
                </button>
              `).join("")}
            </div>
            <div class="ab-nav">
              <button type="button" class="ab-btn-back" id="abBack">Назад</button>
            </div>
          `;
        }
        return;
      }

      if (state.step === "calendar") {
        $main.innerHTML = renderCalendar();
        return;
      }

      if (state.step === "form") {
        const svc = getService();
        const doc = getDoctor();
        const other = state.form.forOther;
        const moveMinutes = Number(state.existingConflict?.duration_min);
        const doShake = animErrShake;
        const doCommentReveal = animCommentReveal;
        animErrShake = false;
        animCommentReveal = false;
        $main.innerHTML = `
          ${renderStepsBar()}
          ${renderCrumbs()}
          <div>
            <h2 class="ab-h">Ваши данные</h2>
          </div>
          ${state.existingConflict ? "" : `<div class="ab-summary-box">
            <b>${esc(humanDate(state.selectedDate))}, ${esc(state.selectedTime)}–${esc(endHour(state.selectedTime, state.duration))} (${state.duration} мин)</b>
            <span>${esc(svc.bookingLabel)}${svc.tag ? " (бесплатно)" : ""} · ${esc(doc.name)}</span>
          </div>`}

          ${state.form.prefilled && !other ? `
            <div class="ab-saved-bar">
              <span>✓ Ваши данные подставлены из прошлой записи</span>
              <button type="button" class="ab-saved-clear" id="abClearSaved">Очистить</button>
            </div>
          ` : ""}

          <label class="ab-other-toggle">
            <input type="checkbox" id="abOther" ${other ? "checked" : ""}>
            <span>Записываю другого человека (ребёнка или родственника)</span>
          </label>

          <form class="ab-form-grid" id="abForm" novalidate>
            <label class="ab-fld">
              <span>${other ? "ФИО пациента (полностью, по-русски)" : "Фамилия, имя, отчество (по-русски)"}</span>
              <input id="abFio" type="text" name="name" autocomplete="${other ? "off" : "name"}" autocapitalize="words" enterkeyhint="next" class="${state.badFields.fio ? "bad" + (doShake ? " is-shake" : "") : ""}" value="${esc(state.form.fio)}" placeholder="${other ? "Например: Иванов Артём Сергеевич" : "Иванова Мария Сергеевна"}">
              <span class="ab-fld-hint" id="abFioHint">Только русскими буквами, обязательно с отчеством — так карточка в клинике оформится верно.</span>
            </label>
            <label class="ab-fld">
              <span>${other ? "Контактный телефон" : "Телефон"}</span>
              <input id="abPhone" type="tel" name="tel" inputmode="tel" autocomplete="tel" enterkeyhint="done" class="${state.badFields.phone ? "bad" + (doShake ? " is-shake" : "") : ""}" value="${esc(state.form.phone)}" placeholder="+7 (900) 000-00-00">
            </label>
            <div class="ab-fld">
              <span>Комментарий для врача (необязательно)</span>
              <div class="ab-comment-chips">
                ${getCommentChips(doc.id).map(chip => {
                  const isOn = state.form.commentTags.includes(chip);
                  return `<button type="button" class="ab-comment-chip ${isOn ? "is-on" : ""}" data-comment-chip="${esc(chip)}">${isOn ? "✓" : "+"} ${esc(chip)}</button>`;
                }).join("")}
                ${state.form.showCommentInput ? "" : `<button type="button" class="ab-comment-chip is-custom" id="abShowComment">✎ Написать свой комментарий</button>`}
              </div>
              ${state.form.showCommentInput ? `<textarea id="abComment" class="${doCommentReveal ? "is-reveal" : ""}" rows="2" placeholder="Например: беспокоит зуб при накусывании" style="margin-top:4px">${esc(state.form.comment)}</textarea>` : ""}
            </div>
            <input id="abHp" name="website" class="ab-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <label class="ab-chk ${doShake && !state.form.consent ? "is-shake" : ""}">
              <input type="checkbox" id="abConsent" ${state.form.consent ? "checked" : ""}>
              <span>Согласен на обработку персональных данных в соответствии с <a href="${esc(cfg.privacyUrl)}" target="_blank" rel="noopener">политикой конфиденциальности</a></span>
            </label>
            ${state.err ? `<p class="ab-err ${doShake ? "is-shake" : ""}" id="abErr" role="alert">${esc(state.err)}</p>` : ""}
          </form>

          ${state.existingConflict ? `
            <div class="ab-existing-box is-reveal" id="abExistingBox" role="alert">
              <div>
                У вас уже есть запись к врачу <b>${esc(doc.shortName)}</b> на <b>${esc(humanDate(state.existingConflict.date))}, ${esc(state.existingConflict.time)}</b>.
              </div>
              <div class="ab-existing-note">Перенести её на <b>${esc(humanDate(state.selectedDate))}, ${esc(state.selectedTime)}–${esc(endHour(state.selectedTime, moveMinutes))} (${moveMinutes} мин)</b>? Прежняя запись снимется автоматически.</div>
              <div class="ab-existing-btns">
                <button type="button" class="ab-btn-cta" id="abExistingMove" ${state.busy ? "disabled" : ""}>
                  ${state.busy && state.busyLabel ? `<span class="ab-spinner-sm"></span>${esc(state.busyLabel)}` : `🔁 Перенести на ${esc(humanDate(state.selectedDate))}, ${esc(state.selectedTime)}`}
                </button>
                <button type="button" class="ab-btn-back" id="abExistingKeep" ${state.busy ? "disabled" : ""}>Оставить обе записи (новая — 60 мин)</button>
              </div>
            </div>
          ` : `
            <div class="ab-nav">
              <button type="button" class="ab-btn-back" id="abBack" ${state.busy ? "disabled" : ""}>Выбрать другое время</button>
              <button type="button" class="ab-btn-cta" id="abSubmit" ${state.busy ? "disabled" : ""}>
                ${state.busy ? '<span class="ab-spinner-sm"></span>Записываем…' : "Записаться"}
              </button>
            </div>
          `}
        `;
        bindFormControls();
        return;
      }

      if (state.step === "done") {
        const svc = getService();
        const doc = getDoctor();
        const doDoneAnim = animDoneCheck;
        const doCancelReveal = animCancelReveal;
        animDoneCheck = false;
        animCancelReveal = false;
        if (state.doneStatus === "cancelled") {
          $main.innerHTML = `
            <div class="ab-done-box">
              <div class="ab-done-ico is-cancel">✕</div>
              <h2 class="ab-h">Запись отменена</h2>
              <p class="ab-sub">Время ${esc(humanDate(state.selectedDate))}, ${esc(state.selectedTime)} у врача ${esc(doc.shortName)} освобождено.<br>Если понадобится, вы всегда можете выбрать другой день.</p>
              <div class="ab-done-actions">
                <button type="button" class="ab-btn-cta" id="abReset">Записаться снова</button>
                ${tg ? `<button type="button" class="ab-btn-back" id="abTgClose">Закрыть</button>` : ""}
              </div>
            </div>
          `;
          return;
        }
        $main.innerHTML = `
          <div class="ab-done-box">
            <div class="ab-done-ico ${doDoneAnim ? "is-anim" : ""}" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="32" height="32" fill="none">
                <path class="ab-done-check" d="M8 16.5l5.5 5.5L24.5 11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h2 class="ab-h">${state.doneStatus === "rescheduled" ? "Запись перенесена" : "Вы записаны"}</h2>
            <div class="ab-summary-box" style="text-align:left">
              <b>${esc(humanDate(state.selectedDate))}, ${esc(state.selectedTime)}–${esc(endHour(state.selectedTime, state.duration))} (${state.duration} мин)</b>
              <span>${esc(svc.bookingLabel)} · ${esc(doc.name)}</span>
              ${state.doneStatus === "rescheduled" && state.rescheduledFromLabel ? `
                <span class="ab-existing-note">Прежняя запись на ${esc(state.rescheduledFromLabel)} автоматически снята</span>
              ` : ""}
              ${state.manageToken && !state.confirmCancel ? `
                <div class="ab-summary-fix">
                  <span>Ошиблись временем?</span>
                  <button type="button" class="ab-fix-link" id="abReschedule">Изменить</button>
                  <span>·</span>
                  <button type="button" class="ab-fix-link is-danger" id="abCancelAsk">Отменить</button>
                </div>
              ` : ""}
            </div>
            ${state.err ? `<p class="ab-err" role="alert">${esc(state.err)}</p>` : ""}
            ${state.confirmCancel ? `
              <div class="ab-cancel-confirm ${doCancelReveal ? "is-reveal" : ""}">
                <span>Отменить запись на <b>${esc(humanDate(state.selectedDate))}, ${esc(state.selectedTime)}</b>?</span>
                <div class="ab-cancel-btns">
                  <button type="button" class="ab-btn-danger-solid" id="abCancelYes" ${state.busy ? "disabled" : ""}>
                    ${state.busy ? '<span class="ab-spinner-sm"></span>Отменяем…' : "Да, отменить"}
                  </button>
                  <button type="button" class="ab-btn-manage" id="abCancelNo" ${state.busy ? "disabled" : ""}>Оставить запись</button>
                </div>
              </div>
            ` : ""}
            <p class="ab-sub">
              <b>Москва, Шенкурский проезд, 6</b> · м. Алтуфьево, 580 м<br>
              Вход со стороны проезда, белая вывеска «Стоматология».<br>
              Если планы изменятся позже — напишите нам в Telegram или позвоните <a href="tel:+79013898799">+7 901 389-87-99</a>.
            </p>
            <div class="ab-done-actions">
              <a class="ab-btn-soft ab-btn-tg" href="https://t.me/+79013898799" target="_blank" rel="noopener">✈️ Написать в Telegram</a>
              <a class="ab-btn-soft" href="https://yandex.ru/maps/org/al_dent/158937543021/" target="_blank" rel="noopener">📍 Яндекс Карты</a>
            </div>
            <div class="ab-done-actions">
              <button type="button" class="ab-btn-back" id="abReset">Записать ещё одного человека</button>
              ${tg ? `<button type="button" class="ab-btn-cta" id="abTgClose">Готово</button>` : ""}
            </div>
          </div>
        `;
      }
    }

    function syncFormFromDom() {
      const fFio = $main.querySelector("#abFio");
      if (!fFio) return;
      state.form.fio = fFio.value;
      const fPhone = $main.querySelector("#abPhone");
      if (fPhone) state.form.phone = fPhone.value;
      const fComment = $main.querySelector("#abComment");
      if (fComment) state.form.comment = fComment.value;
      const fConsent = $main.querySelector("#abConsent");
      if (fConsent) state.form.consent = fConsent.checked;
      const fOther = $main.querySelector("#abOther");
      if (fOther) state.form.forOther = fOther.checked;
    }

    function bindFormControls() {
      const vForm = $main.querySelector("#abForm");
      const fFio = $main.querySelector("#abFio");
      const fPhone = $main.querySelector("#abPhone");
      const fConsent = $main.querySelector("#abConsent");
      const fComment = $main.querySelector("#abComment");
      const fOther = $main.querySelector("#abOther");

      function maybeClearErr() {
        if (!state.badFields.fio && !state.badFields.phone && fConsent.checked) {
          state.err = "";
          const errEl = $main.querySelector("#abErr");
          if (errEl) errEl.remove();
        }
      }

      function formatPhone() {
        let d = fPhone.value.replace(/\D/g, "");
        if (d[0] === "8") d = "7" + d.slice(1);
        if (d && d[0] !== "7") d = "7" + d;
        d = d.slice(0, 11);
        let f = "+7";
        if (d.length > 1) f += " (" + d.slice(1, 4);
        if (d.length >= 4) f += ") " + d.slice(4, 7);
        if (d.length >= 7) f += "-" + d.slice(7, 9);
        if (d.length >= 9) f += "-" + d.slice(9, 11);
        fPhone.value = d ? f : "";
        if (state.existingConflict && fPhone.value !== state.form.phone) {
          state.form.phone = fPhone.value;
          state.existingConflict = null;
          render();
          return;
        }
        if (state.badFields.phone) {
          delete state.badFields.phone;
          fPhone.classList.remove("bad", "is-shake");
          maybeClearErr();
        }
      }

      if (vForm) {
        vForm.addEventListener("submit", e => {
          e.preventDefault();
          submitForm();
        });
      }

      const fFioHint = $main.querySelector("#abFioHint");
      fFio.addEventListener("input", () => {
        const prev = fFio.value;
        const cleaned = prev.replace(NON_CYR_FIO_RE, "");
        if (cleaned !== prev) {
          const pos = Math.max(0, (fFio.selectionStart || cleaned.length) - (prev.length - cleaned.length));
          fFio.value = cleaned;
          try { fFio.setSelectionRange(pos, pos); } catch (_) {}
          if (fFioHint) {
            fFioHint.textContent = "Переключите раскладку на русскую — ФИО вводится только кириллицей (с отчеством).";
            fFioHint.style.color = "#C62828";
          }
          haptic("warning");
        } else if (fFioHint && fFioHint.style.color) {
          fFioHint.textContent = "Только русскими буквами, обязательно с отчеством — так карточка в клинике оформится верно.";
          fFioHint.style.color = "";
        }
        if (state.existingConflict && fFio.value !== state.form.fio) {
          state.form.fio = fFio.value;
          state.existingConflict = null;
          const pos2 = fFio.selectionStart;
          render();
          const nf = $main.querySelector("#abFio");
          if (nf) { nf.focus(); try { nf.setSelectionRange(pos2, pos2); } catch (_) {} }
          return;
        }
        if (state.badFields.fio) {
          delete state.badFields.fio;
          fFio.classList.remove("bad", "is-shake");
          maybeClearErr();
        }
      });
      fFio.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          fPhone.focus();
        }
      });

      fPhone.addEventListener("input", formatPhone);
      fPhone.addEventListener("change", formatPhone);
      fPhone.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          fPhone.blur();
        }
      });

      fConsent.addEventListener("change", () => {
        state.form.consent = fConsent.checked;
        if (fConsent.checked) maybeClearErr();
      });

      if (fComment) {
        fComment.addEventListener("input", () => {
          state.form.comment = fComment.value;
        });
      }

      fOther.addEventListener("change", () => {
        syncFormFromDom();
        state.existingConflict = null;
        const saved = loadSavedProfile();
        if (state.form.forOther && saved && state.form.fio === saved.fio) {
          state.form.fio = "";
        } else if (!state.form.forOther && saved && !state.form.fio) {
          state.form.fio = saved.fio || "";
          state.form.prefilled = true;
        }
        render();
      });
    }

    function apiPost(action, body) {
      const url = cfg.apiUrl + (cfg.apiUrl.includes("?") ? "&" : "?") + "action=" + encodeURIComponent(action);
      return fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body)
      }).then(r => r.json().then(json => ({ status: r.status, body: json })));
    }

    function unknownResult(message) {
      state.busy = false;
      state.busyLabel = "";
      state.step = "uncertain";
      state.err = message || "Не получили подтверждение. Не повторяйте заявку. Уточните результат в клинике.";
      haptic("warning");
      render();
    }

    function confirmed(body, expectedId) {
      return body?.ok === true && /^[1-9][0-9]*$/.test(String(body.booking_id)) &&
        (!expectedId || String(body.booking_id) === String(expectedId));
    }

    function validDuration(minutes) {
      return Number.isInteger(minutes) && minutes >= 15 && minutes <= 360;
    }

    function submitForm(allowDuplicate) {
      if (state.busy || state.step !== "form") return;
      syncFormFromDom();
      const hp = $main.querySelector("#abHp");
      if (hp && hp.value) return;

      const errs = [];
      state.badFields = {};
      const fioCheck = validateCyrFio(state.form.fio);
      if (!fioCheck.ok) { errs.push(fioCheck.err); state.badFields.fio = true; }
      else { state.form.fio = fioCheck.value; }
      if (state.form.phone.replace(/\D/g, "").length !== 11) { errs.push("проверьте номер телефона"); state.badFields.phone = true; }
      if (!state.form.consent) errs.push("нужно согласие на обработку персональных данных");

      if (errs.length) {
        state.err = "Пожалуйста, " + errs.join(", ") + ".";
        animErrShake = true;
        haptic("error");
        render();
        const firstBad = $main.querySelector("input.bad");
        if (firstBad) firstBad.focus();
        return;
      }

      const svc = getService();
      const doc = getDoctor();
      const srcTag = tg ? "онлайн-запись из Telegram" : "онлайн-запись с сайта";
      const commentParts = [svc.bookingLabel, srcTag];
      if (state.form.forOther) commentParts.push("запись другого человека");
      const activeChips = getCommentChips(doc.id);
      const userNotes = [...state.form.commentTags.filter(t => activeChips.includes(t)), state.form.comment.trim()].filter(Boolean).join(", ");
      if (userNotes) commentParts.push(userNotes);

      if (allowDuplicate) state.idemKey = makeIdemKey();
      const payload = {
        doctor_id: doc.id,
        date: state.selectedDate,
        time: state.selectedTime,
        fio: state.form.fio,
        phone: "+" + state.form.phone.replace(/\D/g, ""),
        comment: commentParts.join(" · "),
        for_other_person: state.form.forOther,
        allow_duplicate: Boolean(allowDuplicate),
        source: tg ? "tg_webapp" : "website_widget",
        idempotency_key: state.idemKey
      };

      state.err = "";
      state.existingConflict = null;
      state.busy = true;
      render();

      apiPost("book", payload)
        .then(({ status, body }) => {
          state.busy = false;
          if (body?.error === "booking_uncertain") return unknownResult(body.message);
          if (!body || (status >= 500 && !body.error) || (body.ok && !confirmed(body))) return unknownResult();
          if (body && body.error === "existing_booking" && body.existing) {
            if (!validDuration(body.existing.duration_min) || !body.existing.manage_token) {
              state.err = "Для переноса этой записи свяжитесь с администратором.";
              render();
              return;
            }
            state.existingConflict = body.existing;
            state.err = "";
            haptic("warning");
            render();
            const box = $main.querySelector("#abExistingBox");
            if (box) try { box.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {}
            return;
          }
          if (body?.error === "slot_taken") {
            removeSlotLocally(doc.id, state.selectedDate, state.selectedTime);
            state.slotConflictMsg = (body && body.message) || `Время ${state.selectedTime} (${humanDate(state.selectedDate)}) только что заняли. Выберите другое окно — ваши данные сохранены.`;
            state.selectedTime = null;
            state.idemKey = makeIdemKey();
            haptic("error");
            openCalendarStep(true, true);
            return;
          }
          if (!body || !body.ok) {
            state.err = (body && body.message) || "Не удалось создать запись. Попробуйте ещё раз или напишите нам в Telegram.";
            animErrShake = true;
            haptic("error");
            render();
            return;
          }
          if (!state.form.forOther) {
            saveProfile({ fio: state.form.fio.trim(), phone: state.form.phone.trim() });
          }
          removeSlotLocally(doc.id, state.selectedDate, state.selectedTime);
          state.doctorId = payload.doctor_id;
          state.selectedDate = payload.date;
          state.selectedTime = payload.time;
          state.duration = DURATION_MIN;
          state.bookingId = body.booking_id;
          state.manageToken = body.manage_token || "";
          state.slotConflictMsg = "";
          state.existingConflict = null;
          state.rescheduledFromLabel = "";
          state.confirmCancel = false;
          state.doneStatus = "booked";
          state.step = "done";
          animDoneCheck = true;
          haptic("success");
          render();
          fetchSlots(true);
        })
        .catch(() => {
          unknownResult();
        });
    }

    function rescheduleExistingBooking() {
      const ex = state.existingConflict;
      if (!ex || !ex.manage_token || state.busy) return;
      const doc = getDoctor();
      state.busy = true;
      state.busyLabel = "Переносим…";
      state.err = "";
      render();

      apiPost("reschedule", {
        manage_token: ex.manage_token,
        doctor_id: doc.id,
        date: state.selectedDate,
        time: state.selectedTime
      })
        .then(({ status, body }) => {
          state.busy = false;
          state.busyLabel = "";
          if (body?.error === "booking_uncertain") return unknownResult(body.message);
          if (!body || (status >= 500 && !body.error)) return unknownResult();
          if (body?.error === "slot_taken") {
            removeSlotLocally(doc.id, state.selectedDate, state.selectedTime);
            state.slotConflictMsg = body.message || "Это время уже занято, выберите другое.";
            state.existingConflict = null;
            state.selectedTime = null;
            haptic("error");
            openCalendarStep(true, true);
            return;
          }
          if (!body || !body.ok) {
            state.err = (body && body.message) || "Не удалось перенести запись — попробуйте ещё раз или напишите нам в Telegram.";
            animErrShake = true;
            haptic("error");
            render();
            return;
          }
          if (!state.form.forOther) {
            saveProfile({ fio: state.form.fio.trim(), phone: state.form.phone.trim() });
          }
          removeSlotLocally(doc.id, state.selectedDate, state.selectedTime);
          if (!confirmed(body, ex.appt_id) || !validDuration(body.duration_min)) return unknownResult();
          state.duration = body.duration_min;
          state.bookingId = body.booking_id;
          state.manageToken = body.manage_token || ex.manage_token;
          state.rescheduledFromLabel = `${humanDate(ex.date)}, ${ex.time}`;
          state.existingConflict = null;
          state.reschedulingFrom = null;
          state.confirmCancel = false;
          state.doneStatus = "rescheduled";
          state.step = "done";
          animDoneCheck = true;
          haptic("success");
          render();
          fetchSlots(true);
        })
        .catch(() => {
          unknownResult();
        });
    }

    function performReschedule(docId, iso, time) {
      if (state.busy) return;
      state.busy = true;
      state.busyLabel = "Переносим запись…";
      state.slotConflictMsg = "";
      render();

      apiPost("reschedule", {
        manage_token: state.manageToken,
        doctor_id: docId,
        date: iso,
        time: time
      })
        .then(({ status, body }) => {
          state.busy = false;
          state.busyLabel = "";
          if (body?.error === "booking_uncertain") return unknownResult(body.message);
          if (!body || (status >= 500 && !body.error)) return unknownResult();
          if (body?.error === "slot_taken") {
            removeSlotLocally(docId, iso, time);
            state.slotConflictMsg = (body && body.message) || "Это время уже занято, выберите другое.";
            haptic("error");
            openCalendarStep(true, true);
            return;
          }
          if (!body || !body.ok) {
            state.slotConflictMsg = (body && body.message) || "Не удалось перенести запись — напишите нам в Telegram.";
            haptic("error");
            render();
            return;
          }
          if (!confirmed(body, state.bookingId) || !validDuration(body.duration_min)) return unknownResult();
          state.duration = body.duration_min;
          const prevLabel = state.reschedulingFrom ? `${humanDate(state.reschedulingFrom.date)}, ${state.reschedulingFrom.time}` : "";
          state.doctorId = docId;
          state.selectedDate = iso;
          state.selectedTime = time;
          if (body.manage_token) state.manageToken = body.manage_token;
          state.rescheduledFromLabel = prevLabel;
          state.reschedulingFrom = null;
          state.doneStatus = "rescheduled";
          state.step = "done";
          animDoneCheck = true;
          haptic("success");
          render();
          fetchSlots(true);
        })
        .catch(() => {
          unknownResult();
        });
    }

    function performCancel() {
      if (state.busy) return;
      state.busy = true;
      state.err = "";
      render();

      apiPost("cancel", { manage_token: state.manageToken })
        .then(({ body }) => {
          state.busy = false;
          if (!body || !body.ok) {
            state.err = (body && body.message) || "Не удалось отменить запись — напишите нам в Telegram.";
            haptic("error");
            render();
            return;
          }
          state.manageToken = "";
          state.confirmCancel = false;
          state.doneStatus = "cancelled";
          haptic("success");
          render();
          fetchSlots(true);
        })
        .catch(() => {
          state.busy = false;
          state.err = "Ошибка соединения при отмене. Попробуйте ещё раз.";
          haptic("error");
          render();
        });
    }

    $main.addEventListener("click", e => {
      if (isTransitioning || state.busy) return;
      const anyBtn = e.target.closest("button:not(:disabled)");
      if (anyBtn) {
        if (anyBtn.classList.contains("ab-btn-cta") || anyBtn.classList.contains("ab-btn-danger-solid")) {
          haptic("medium", true);
        } else if (anyBtn.classList.contains("ab-card") || anyBtn.classList.contains("ab-time-btn") || anyBtn.classList.contains("ab-quick-btn")) {
          haptic("light", true);
        } else {
          haptic("selection", true);
        }
      }

      if (e.target.closest("#abRetrySlots")) {
        fetchSlots(true);
        render();
        return;
      }

      if (e.target.closest("#abTgClose") && tg) {
        try { tg.close(); } catch (_) {}
        return;
      }

      const jump = e.target.closest("[data-jump]");
      if (jump) {
        if (state.step === "form") syncFormFromDom();
        state.existingConflict = null;
        const wasCombined = state.combinedMode;
        state.combinedMode = false;
        state.slotConflictMsg = "";
        state.reschedulingFrom = null;
        const target = jump.getAttribute("data-jump");
        if (target === "service") {
          if (state.mode === "doctor" && state.doctorId && !wasCombined) {
            state.step = "subpick";
          } else {
            state.mode = "service";
            state.step = "pick";
          }
        } else if (target === "doctor") {
          const svc = getService();
          if (state.mode === "service" && svc && svc.docs.length > 1) {
            state.step = "subpick";
          } else {
            state.mode = "doctor";
            state.step = "pick";
          }
        }
        render();
        return;
      }

      const modeBtn = e.target.closest("[data-mode]");
      if (modeBtn) {
        state.mode = modeBtn.getAttribute("data-mode");
        state.serviceId = null;
        state.doctorId = null;
        state.combinedMode = false;
        render();
        return;
      }

      const painFastEl = e.target.closest("[data-pick-pain-fast]");
      if (painFastEl) {
        tapThen(painFastEl, () => {
          state.serviceId = "pain";
          state.doctorId = null;
          state.combinedMode = true;
          state.calFilterDoc = "all";
          state.slotConflictMsg = "";
          openCalendarStep(false, false);
        }, 200);
        return;
      }

      const svcEl = e.target.closest("[data-pick-svc]");
      if (svcEl) {
        const pickedId = svcEl.getAttribute("data-pick-svc");
        tapThen(svcEl, () => {
          state.serviceId = pickedId;
          state.calFilterDoc = "all";
          state.slotConflictMsg = "";
          const svc = getService();
          if (svc.combinedDocs) {
            state.doctorId = null;
            state.combinedMode = true;
            openCalendarStep(false, false);
          } else if (svc.docs.length === 1) {
            state.doctorId = svc.docs[0];
            state.combinedMode = false;
            openCalendarStep(false, false);
          } else {
            state.combinedMode = false;
            state.step = "subpick";
            render();
          }
        }, 200);
        return;
      }

      const docFirst = e.target.closest("[data-pick-doc-first]");
      if (docFirst) {
        const pickedId = docFirst.getAttribute("data-pick-doc-first");
        tapThen(docFirst, () => {
          state.doctorId = pickedId;
          state.combinedMode = false;
          state.slotConflictMsg = "";
          state.step = "subpick";
          render();
        }, 200);
        return;
      }

      const docEl = e.target.closest("[data-pick-doc]");
      if (docEl) {
        const pickedId = docEl.getAttribute("data-pick-doc");
        tapThen(docEl, () => {
          state.doctorId = pickedId;
          state.combinedMode = false;
          state.slotConflictMsg = "";
          openCalendarStep(false, false);
        }, 200);
        return;
      }

      const svcForDoc = e.target.closest("[data-pick-svc-for-doc]");
      if (svcForDoc) {
        const pickedId = svcForDoc.getAttribute("data-pick-svc-for-doc");
        tapThen(svcForDoc, () => {
          state.serviceId = pickedId;
          state.combinedMode = false;
          state.slotConflictMsg = "";
          openCalendarStep(false, false);
        }, 200);
        return;
      }

      const filterBtn = e.target.closest("[data-cal-filter]");
      if (filterBtn) {
        state.calFilterDoc = filterBtn.getAttribute("data-cal-filter");
        animSlots = true;
        ensureValidCalendarDate(true);
        render();
        return;
      }

      const quick = e.target.closest("[data-quick-slot]");
      if (quick) {
        const [docId, iso, time] = quick.getAttribute("data-quick-slot").split("|");
        tapThen(quick, () => {
          if (state.reschedulingFrom) {
            performReschedule(docId, iso, time);
            return;
          }
          state.doctorId = docId;
          state.selectedDate = iso;
          state.selectedTime = time;
          state.idemKey = makeIdemKey();
          state.slotConflictMsg = "";
          state.step = "form";
          render();
        }, 220);
        return;
      }

      const nav = e.target.closest("[data-cal-nav]");
      if (nav && !nav.disabled) {
        const { minKey, maxKey } = calBounds();
        const d = new Date(state.calYear, state.calMonth + Number(nav.getAttribute("data-cal-nav")), 1);
        const nextKey = d.getFullYear() * 12 + d.getMonth();
        if (nextKey >= minKey && nextKey <= maxKey) {
          state.calYear = d.getFullYear();
          state.calMonth = d.getMonth();
          render();
        }
        return;
      }

      const chipBtn = e.target.closest("[data-comment-chip]");
      if (chipBtn) {
        syncFormFromDom();
        const chip = chipBtn.getAttribute("data-comment-chip");
        const idx = state.form.commentTags.indexOf(chip);
        if (idx >= 0) state.form.commentTags.splice(idx, 1);
        else state.form.commentTags.push(chip);
        render();
        return;
      }

      if (e.target.closest("#abShowComment")) {
        syncFormFromDom();
        state.form.showCommentInput = true;
        animCommentReveal = true;
        render();
        const fComment = $main.querySelector("#abComment");
        if (fComment) fComment.focus();
        return;
      }

      const dateEl = e.target.closest("[data-pick-date]");
      if (dateEl && !dateEl.disabled) {
        state.selectedDate = dateEl.getAttribute("data-pick-date");
        state.selectedTime = null;
        animSlots = true;
        render();
        return;
      }

      const slotEl = e.target.closest("[data-pick-slot]");
      if (slotEl) {
        const [docId, time] = slotEl.getAttribute("data-pick-slot").split("|");
        tapThen(slotEl, () => {
          if (state.reschedulingFrom) {
            performReschedule(docId, state.selectedDate, time);
            return;
          }
          state.doctorId = docId;
          state.selectedTime = time;
          state.idemKey = makeIdemKey();
          state.slotConflictMsg = "";
          state.step = "form";
          render();
        }, 230);
        return;
      }

      if (e.target.closest("#abBack")) { goBackStep(); return; }

      if (e.target.closest("#abReschedule")) {
        state.reschedulingFrom = { docId: state.doctorId, date: state.selectedDate, time: state.selectedTime };
        state.confirmCancel = false;
        state.err = "";
        openCalendarStep(false, true);
        return;
      }

      if (e.target.closest("#abCancelAsk")) {
        state.confirmCancel = true;
        state.err = "";
        animCancelReveal = true;
        render();
        return;
      }

      if (e.target.closest("#abCancelNo")) {
        state.confirmCancel = false;
        render();
        return;
      }

      if (e.target.closest("#abCancelYes")) {
        performCancel();
        return;
      }

      if (e.target.closest("#abClearSaved")) {
        clearSavedProfile();
        state.existingConflict = null;
        state.form = {
          fio: "",
          phone: "",
          commentTags: state.form.commentTags,
          comment: state.form.comment,
          showCommentInput: state.form.showCommentInput,
          forOther: false,
          consent: false,
          prefilled: false
        };
        render();
        return;
      }

      if (e.target.closest("#abExistingMove")) { rescheduleExistingBooking(); return; }
      if (e.target.closest("#abExistingKeep")) { submitForm(true); return; }
      if (e.target.closest("#abSubmit")) { submitForm(false); return; }
      if (e.target.closest("#abReset")) { resetWidget(); return; }
    });

    function open(preset) {
      if (cfg.mode === "modal" && $backdrop) {
        state.isOpen = true;
        $backdrop.classList.add("is-open");
        $backdrop.setAttribute("aria-hidden", "false");
        document.documentElement.style.overflow = "hidden";
      }
      // Повторное открытие не должно сбрасывать заявку в полёте или скрывать непрочитанный результат.
      if (state.busy || state.resume) {
        state.resume = false;
        render();
        return;
      }
      resetWidget(preset);
      fetchSlots(false);
    }

    function close() {
      if (cfg.mode !== "modal" || !$backdrop || !state.isOpen) return;
      state.resume = state.busy;
      state.isOpen = false;
      $backdrop.classList.remove("is-open");
      $backdrop.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";
      if (location.hash === "#zapis-online" || location.hash === "#zapis") {
        try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
      }
    }

    if (cfg.mode === "modal" && $backdrop) {
      $backdrop.addEventListener("click", e => {
        if (e.target === $backdrop || e.target.closest("[data-ab-close]")) {
          if (e.target.closest("[data-ab-close]")) haptic("selection", true);
          close();
        }
      });
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && state.isOpen) close();
      });
      document.addEventListener("click", e => {
        const trg = e.target.closest("[data-open-booking]");
        if (trg) {
          haptic("light", true);
          e.preventDefault();
          open({
            doctor: trg.getAttribute("data-booking-doctor") || null,
            service: trg.getAttribute("data-booking-service") || null
          });
          return;
        }
        const siteBtn = e.target.closest("a.btn, button.btn, .mobile-bar a, .header-call");
        if (siteBtn && !siteBtn.closest(".ald-w")) {
          haptic("light", true);
        }
      });

      function checkHashOpen() {
        if (location.hash === "#zapis-online" || location.hash === "#zapis") {
          const sp = new URLSearchParams(location.search);
          open({ doctor: sp.get("doctor"), service: sp.get("service") });
        }
      }
      checkHashOpen();
      attachIosHaptics(document);
      window.addEventListener("hashchange", checkHashOpen);
      const warmSlots = () => {
        if (state.slotsStatus === "idle") fetchSlots(false);
      };
      document.addEventListener("pointerenter", e => {
        if (e.target && e.target.closest && e.target.closest("[data-open-booking]")) warmSlots();
      }, true);
      document.addEventListener("touchstart", e => {
        if (e.target && e.target.closest && e.target.closest("[data-open-booking]")) warmSlots();
      }, { passive: true, capture: true });
      setTimeout(() => {
        if (!document.hidden) warmSlots();
      }, 1800);
    } else {
      const sp = new URLSearchParams(location.search);
      resetWidget({ doctor: sp.get("doctor"), service: sp.get("service") });
      fetchSlots(false);
    }

    const api = { open, close, refresh: () => fetchSlots(true) };
    global.AldentBooking = api;
    return api;
  }

  global.AldentBookingInit = init;
})(window);
