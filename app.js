
(function () {
  "use strict";

  window.SUPABASE_URL = window.SUPABASE_URL || "YOUR_SUPABASE_PROJECT_URL";
  window.SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY || "YOUR_SUPABASE_ANON_KEY";
  window.ADMIN_EMAILS = window.ADMIN_EMAILS || ["admin1@gmail.com", "admin2@gmail.com"];
  window.ADMIN_PASSWORDS = window.ADMIN_PASSWORDS || {
    "admin1@gmail.com": "velo123",
    "admin2@gmail.com": "velo321",
  };

  let supabase = null;
  let currentUser = null;
  let currentProfile = null;
  let currentLang = "ro";
  let carsCache = [];
  const MAX_CARS = 10;
  const CATEGORIES = ["economy", "popular", "electric", "premium"];
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const DEFAULT_CARS = [
    {
      category: "economy",
      name: "Dacia Logan",
      image_url: "https://dacia.md/CountriesData/Moldova_MD/images/cars/2025/LoganLI1Ph2/ProductPlan/Overview/dacia-logan-li1-ph2-overview-002_ig_w600_h337.jpg",
      description: "Fiabilă și economică, ideală pentru oraș și drumuri zilnice.",
      seats: 5,
      transmission: "manual",
      motor_volume: "1.0L",
      bluetooth: true,
      ac: true,
      price: 550,
      stock: 5,
    },
    {
      category: "popular",
      name: "VW Golf",
      image_url: "https://images.unsplash.com/photo-1542362565-b07e5c7a41d4?w=600&q=80",
      description: "Compactă și confortabilă, perfectă pentru familie și călătorii.",
      seats: 5,
      transmission: "automatic",
      motor_volume: "1.4L",
      bluetooth: true,
      ac: true,
      price: 750,
      stock: 3,
    },
    {
      category: "electric",
      name: "Tesla Model 3",
      image_url: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80",
      description: "Zero emisii, autonomie mare și tehnologie de ultimă generație.",
      seats: 5,
      transmission: "automatic",
      motor_volume: "Electric",
      bluetooth: true,
      ac: true,
      price: 900,
      stock: 3,
    },
    {
      category: "premium",
      name: "BMW Seria 5",
      image_url: "https://images.unsplash.com/photo-1555215695-3004980adade?w=600&q=80",
      description: "Lux, performanță și confort premium pentru ocazii speciale.",
      seats: 5,
      transmission: "automatic",
      motor_volume: "2.0L",
      bluetooth: true,
      ac: true,
      price: 1200,
      stock: 2,
    },
  ];

  function isValidCarUuid(id) {
    return !!(id && UUID_RE.test(String(id)));
  }

  function getCarUuidInput(form) {
    if (!form) return null;
    return form.querySelector('input[name="car_uuid"]');
  }

  function getCarIdFromForm(form) {
    var el = getCarUuidInput(form);
    if (!el) return null;
    var raw = (el.value || "").trim();
    return isValidCarUuid(raw) ? raw : null;
  }

  function setCarFormUuid(form, uuid) {
    var el = getCarUuidInput(form);
    if (el) el.value = isValidCarUuid(uuid) ? uuid : "";
  }

  function setCarFormMode(form, mode) {
    if (form) form.setAttribute("data-mode", mode === "edit" ? "edit" : "add");
  }

  function carFormField(form, name) {
    if (!form) return null;
    return form.querySelector('[name="' + name + '"]');
  }

  function sanitizeCardDomIds() {
    document.querySelectorAll(".car-card").forEach(function (card) {
      var raw = card.getAttribute("data-car-id");
      if (raw && !isValidCarUuid(raw)) {
        card.removeAttribute("data-car-id");
      }
    });
    document.querySelectorAll(".js-edit, .js-delete").forEach(function (btn) {
      var raw = btn.getAttribute("data-car-id");
      if (raw && !isValidCarUuid(raw)) {
        btn.setAttribute("data-car-id", "");
      }
    });
  }

  function clearAllCarGrids(message) {
    CATEGORIES.forEach(function (cat) {
      var grid = document.getElementById("grid-" + cat);
      if (!grid) return;
      grid.innerHTML = message
        ? '<p class="cars-loading">' + message + "</p>"
        : "";
    });
  }

  const T = {
    ro: {
      logo: "VeloRent", login: "Autentificare", logout: "Deconectare", register: "Înregistrare",
      heroTitle: "Condu visul tău", heroSubtitle: "Mașini premium la prețuri accesibile în Moldova",
      navMain: "Acasă", navReviews: "Recenzii", navCars: "Mașini", navAbout: "Despre noi", navContact: "Contact",
      reviewsTitle: "Ce spun clienții noștri",
      review1: "Serviciu excelent! Mașina a fost curată și livrată la timp. Recomand VeloRent tuturor.",
      review2: "Am închiriat un Tesla electric — experiență fantastică. Preț corect și personal amabil.",
      review3: "Flotă variată, proces simplu de rezervare. Voi reveni cu siguranță pentru următoarea călătorie.",
      carsTitle: "Alege mașina potrivită", carsSubtitle: "Patru clase — de la economic la premium",
      carsLoading: "Se încarcă mașinile...", carsEmpty: "Nicio mașină în această clasă.",
      carsSynced: "Flota implicită a fost sincronizată cu baza de date.",
      aboutTitle: "Despre VeloRent",
      aboutP1: "VeloRent este compania ta de încredere pentru închirieri auto în Republica Moldova.",
      aboutP2: "Fondată în 2020, am deservit peste 5.000 de clienți. Suport 24/7.",
      statCars: "Mașini", statSupport: "Suport", statSatisfied: "Satisfacție",
      aboutPhone: "Pentru mai multe detalii, apelați la ",
      contactTitle: "Contactează-ne", contactSubtitle: "Lasă un mesaj — te contactăm cât mai curând",
      nameSurname: "Nume și prenume", email: "Email", message: "Mesajul tău", sendMessage: "Trimite mesajul",
      followUs: "Urmărește-ne pe rețelele sociale", rights: "Toate drepturile rezervate.",
      password: "Parolă", firstName: "Prenume", lastName: "Nume", loginBtn: "Intră în cont", registerBtn: "Creează cont",
      reserveTitle: "Contactează-ne telefonic!", reservePhone: "077-787-777",
      reserveHint: "Sună-ne pentru a finaliza rezervarea.", close: "Închide", reserve: "Rezervă",
      catEconomy: "Clasă economică", catPopular: "Clasă populară", catElectric: "Clasă electrică", catPremium: "Clasă premium",
      descEconomy: "Fiabilă și economică, ideală pentru oraș și drumuri zilnice.",
      descPopular: "Compactă și confortabilă, perfectă pentru familie și călătorii.",
      descElectric: "Zero emisii, autonomie mare și tehnologie de ultimă generație.",
      descPremium: "Lux, performanță și confort premium pentru ocazii speciale.",
      seatsLabel: "locuri", manual: "Manuală", automatic: "Automată", yes: "Da", no: "Nu",
      left: "rămase", perDay: "MDL/zi", greeting: "Bună",
      loginRequired: "Autentifică-te pentru a rezerva.", contactSuccess: "Mesaj trimis!",
      registerSuccess: "Cont creat cu succes!", wrongLogin: "Email sau parolă incorectă.",
      emailExists: "Email deja înregistrat.",
      confirmEmailHint: "Cont creat. Dacă e activată confirmarea email, verifică inbox-ul sau încearcă login direct.",
      adminDbSync: "Admin conectat — poți gestiona mașinile în baza de date.",
      dbConnecting: "Conectare la baza de date...",
      dbSaveFail: "Nu s-a putut conecta la Supabase. Verifică parola admin în Dashboard.",
      addCar: "+ Adaugă mașină", edit: "Editează", delete: "Șterge", save: "Salvează",
      carName: "Nume mașină", category: "Categorie", imageUrl: "URL imagine", shortDesc: "Descriere",
      seats: "Locuri", transmission: "Transmisie", motorVolume: "Volum motor", bluetooth: "Bluetooth", ac: "A/C",
      price: "Preț", stock: "Stoc", carSaved: "Mașină salvată.", carDeleted: "Mașină ștearsă.",
      carMaxReached: "Limită atinsă: maxim 10 mașini în baza de date.",
      carNotInDb: "Această mașină nu e în baza de date. Folosește „Adaugă mașină”.",
      carsDbCount: "Mașini în DB",
      apiRowLimitWarn: "Supabase returnează prea puține rânduri. Setări → API → Max Rows = 1000.",
    },
    en: {
      logo: "VeloRent", login: "Log in", logout: "Log out", register: "Sign up",
      heroTitle: "Drive your dream", heroSubtitle: "Premium cars at affordable prices in Moldova",
      navMain: "Home", navReviews: "Reviews", navCars: "Cars", navAbout: "About us", navContact: "Contact",
      reviewsTitle: "What our clients say",
      review1: "Excellent service! Clean car, on-time delivery. I recommend VeloRent.",
      review2: "Rented a Tesla — fantastic experience. Fair price and friendly staff.",
      review3: "Varied fleet, simple booking. I will return for my next trip.",
      carsTitle: "Choose the right car", carsSubtitle: "Four classes — economy to premium",
      carsLoading: "Loading cars...", carsEmpty: "No cars in this class.",
      carsSynced: "Default fleet synced to the database.",
      aboutTitle: "About VeloRent",
      aboutP1: "VeloRent is your trusted car rental company in Moldova.",
      aboutP2: "Since 2020, over 5,000 happy customers. 24/7 support.",
      statCars: "Cars", statSupport: "Support", statSatisfied: "Satisfaction",
      aboutPhone: "For more details, call ",
      contactTitle: "Contact us", contactSubtitle: "Leave a message — we reply ASAP",
      nameSurname: "Full name", email: "Email", message: "Your message", sendMessage: "Send message",
      followUs: "Follow us on social media", rights: "All rights reserved.",
      password: "Password", firstName: "First name", lastName: "Last name", loginBtn: "Log in", registerBtn: "Create account",
      reserveTitle: "Call us to book!", reservePhone: "077-787-777",
      reserveHint: "Call us to complete your reservation.", close: "Close", reserve: "Reserve",
      catEconomy: "Economy class", catPopular: "Popular class", catElectric: "Electric class", catPremium: "Premium class",
      descEconomy: "Reliable and economical, perfect for city and daily trips.",
      descPopular: "Compact and comfortable, ideal for family and travel.",
      descElectric: "Zero emissions, long range and cutting-edge technology.",
      descPremium: "Luxury, performance and premium comfort for special occasions.",
      seatsLabel: "seats", manual: "Manual", automatic: "Automatic", yes: "Yes", no: "No",
      left: "left", perDay: "MDL/day", greeting: "Hello",
      loginRequired: "Please log in to reserve.", contactSuccess: "Message sent!",
      registerSuccess: "Account created!", wrongLogin: "Wrong email or password.",
      emailExists: "Email already registered.",
      confirmEmailHint: "Account created. Check your email if confirmation is required, or try logging in.",
      adminDbSync: "Admin connected — you can manage cars in the database.",
      dbConnecting: "Connecting to database...",
      dbSaveFail: "Could not connect to Supabase. Check admin password in Dashboard.",
      addCar: "+ Add car", edit: "Edit", delete: "Delete", save: "Save",
      carName: "Car name", category: "Category", imageUrl: "Image URL", shortDesc: "Description",
      seats: "Seats", transmission: "Transmission", motorVolume: "Engine", bluetooth: "Bluetooth", ac: "A/C",
      price: "Price", stock: "Stock", carSaved: "Car saved.", carDeleted: "Car deleted.",
      carMaxReached: "Limit reached: max 10 cars in the database.",
      carNotInDb: "This car is not in the database. Use “Add car”.",
      carsDbCount: "Cars in DB",
      apiRowLimitWarn: "Supabase returns too few rows. Settings → API → Max Rows = 1000.",
    },
    ru: {
      logo: "VeloRent", login: "Вход", logout: "Выход", register: "Регистрация",
      heroTitle: "Води мечту", heroSubtitle: "Премиум авто по доступным ценам в Молдове",
      navMain: "Главная", navReviews: "Отзывы", navCars: "Авто", navAbout: "О нас", navContact: "Контакты",
      reviewsTitle: "Отзывы клиентов",
      review1: "Отличный сервис! Чистая машина, вовремя. Рекомендую VeloRent.",
      review2: "Арендовал Tesla — фантастика. Честная цена, вежливый персонал.",
      review3: "Разнообразный парк, простое бронирование. Вернусь снова.",
      carsTitle: "Выберите автомобиль", carsSubtitle: "Четыре класса — от эконом до премиум",
      carsLoading: "Загрузка автомобилей...", carsEmpty: "Нет авто в этом классе.",
      carsSynced: "Стандартный парк синхронизирован с базой.",
      aboutTitle: "О VeloRent",
      aboutP1: "VeloRent — надёжная аренда авто в Молдове.",
      aboutP2: "С 2020 года — более 5000 клиентов. Поддержка 24/7.",
      statCars: "Авто", statSupport: "Поддержка", statSatisfied: "Удовлетворённость",
      aboutPhone: "Подробнее по телефону ",
      contactTitle: "Свяжитесь с нами", contactSubtitle: "Оставьте сообщение — ответим скоро",
      nameSurname: "Имя и фамилия", email: "Email", message: "Сообщение", sendMessage: "Отправить",
      followUs: "Мы в соцсетях", rights: "Все права защищены.",
      password: "Пароль", firstName: "Имя", lastName: "Фамилия", loginBtn: "Войти", registerBtn: "Создать аккаунт",
      reserveTitle: "Позвоните нам!", reservePhone: "077-787-777",
      reserveHint: "Позвоните для завершения бронирования.", close: "Закрыть", reserve: "Забронировать",
      catEconomy: "Эконом класс", catPopular: "Популярный класс", catElectric: "Электро класс", catPremium: "Премиум класс",
      descEconomy: "Надёжная и экономичная, идеальна для города.",
      descPopular: "Компактная и комфортная, для семьи и поездок.",
      descElectric: "Нулевые выбросы, большой запас хода и технологии.",
      descPremium: "Роскошь, производительность и премиум-комфорт.",
      seatsLabel: "мест", manual: "Механика", automatic: "Автомат", yes: "Да", no: "Нет",
      left: "осталось", perDay: "MDL/день", greeting: "Привет",
      loginRequired: "Войдите для бронирования.", contactSuccess: "Сообщение отправлено!",
      registerSuccess: "Аккаунт создан!", wrongLogin: "Неверный email или пароль.",
      emailExists: "Email уже зарегистрирован.",
      confirmEmailHint: "Аккаунт создан. Проверьте email или войдите снова.",
      adminDbSync: "Админ подключён — управление авто в базе данных.",
      dbConnecting: "Подключение к базе...",
      dbSaveFail: "Ошибка Supabase. Проверьте пароль admin.",
      addCar: "+ Добавить авто", edit: "Изменить", delete: "Удалить", save: "Сохранить",
      carName: "Название", category: "Категория", imageUrl: "URL фото", shortDesc: "Описание",
      seats: "Мест", transmission: "Коробка", motorVolume: "Двигатель", bluetooth: "Bluetooth", ac: "A/C",
      price: "Цена", stock: "Наличие", carSaved: "Сохранено.", carDeleted: "Удалено.",
      carMaxReached: "Лимит: максимум 10 автомобилей в базе.",
      carNotInDb: "Этого авто нет в базе. Используйте «Добавить авто».",
      carsDbCount: "Авто в БД",
      apiRowLimitWarn: "Supabase возвращает мало строк. Settings → API → Max Rows = 1000.",
    },
  };

  function tr(key) {
    return (T[currentLang] && T[currentLang][key]) || T.ro[key] || key;
  }

  function $(id) { return document.getElementById(id); }

  function showToast(msg, type) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast " + (type || "success");
    el.classList.remove("hidden");
    setTimeout(function () { el.classList.add("hidden"); }, 3500);
  }

  function openModal(id) {
    var m = $(id);
    if (!m) return;
    m.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    var m = $(id);
    if (m) m.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function isAdmin() {
    if (!currentUser) return false;
    if (currentProfile && currentProfile.role === "admin") return true;
    var email = (currentProfile && currentProfile.email) || currentUser.email || "";
    return window.ADMIN_EMAILS.indexOf(email.toLowerCase()) >= 0;
  }

  function hasSupabaseSession() {
    return !!(supabase && currentUser && currentUser.id && String(currentUser.id).indexOf("local-") !== 0);
  }

  function updateDbStatus() {
    var el = $("dbStatus");
    if (!el) return;
    if (!currentUser || !isAdmin()) {
      el.classList.add("hidden");
      el.textContent = "";
      return;
    }
    el.classList.remove("hidden");
    if (!supabase) {
      el.textContent = "DB: offline";
      el.className = "db-status db-off";
      return;
    }
    if (hasSupabaseSession()) {
      el.textContent = "DB: conectat";
      el.className = "db-status db-on";
    } else {
      el.textContent = "DB: sincronizare…";
      el.className = "db-status db-warn";
    }
  }

  function ensureAdminButtons(actionsEl, carId) {
    var safeId = isValidCarUuid(carId) ? carId : "";
    var wrap = actionsEl.querySelector(".admin-car-btns");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "admin-car-btns";
      wrap.innerHTML =
        '<button type="button" class="btn btn-outline js-edit" data-car-id="' + safeId + '">' + tr("edit") + "</button>" +
        '<button type="button" class="btn btn-danger js-delete" data-car-id="' + safeId + '">' + tr("delete") + "</button>";
      actionsEl.appendChild(wrap);
    } else {
      wrap.querySelector(".js-edit").textContent = tr("edit");
      wrap.querySelector(".js-delete").textContent = tr("delete");
      wrap.querySelector(".js-edit").setAttribute("data-car-id", safeId);
      wrap.querySelector(".js-delete").setAttribute("data-car-id", safeId);
    }
    return wrap;
  }

  function updateCarCountUI() {
    var el = $("carDbCount");
    if (!el) return;
    if (!isAdmin() || !supabase) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");
    var n = carsCache.length;
    el.textContent = tr("carsDbCount") + ": " + n + " / " + MAX_CARS;
  }

  function updateCarActions() {
    var admin = isAdmin();
    var toolbar = $("adminToolbar");
    if (toolbar) toolbar.classList.toggle("hidden", !admin);
    updateCarCountUI();

    sanitizeCardDomIds();
    document.querySelectorAll(".car-card").forEach(function (card) {
      var actions = card.querySelector(".car-actions");
      if (!actions) return;
      var reserve = actions.querySelector(".js-reserve");
      var carId = card.getAttribute("data-car-id") || "";
      if (!isValidCarUuid(carId)) carId = "";
      if (card.getAttribute("data-static") === "true" && !carId) {
        return;
      }
      var adminBtns = ensureAdminButtons(actions, carId);

      if (admin) {
        if (reserve) reserve.classList.add("hidden");
        adminBtns.classList.remove("hidden");
      } else {
        if (reserve) reserve.classList.remove("hidden");
        adminBtns.classList.add("hidden");
      }
    });
  }

  function applyLang() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (T[currentLang] && T[currentLang][key]) el.textContent = tr(key);
    });
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === currentLang);
    });
    updateCarActions();
    updateDbStatus();
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme") || "light";
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("velorent-theme", next); } catch (e) {}
  }

  function setLang(lang) {
    if (!T[lang]) return;
    currentLang = lang;
    try { localStorage.setItem("velorent-lang", lang); } catch (e) {}
    applyLang();
  }

  function openLogin() {
    var err = $("authError");
    if (err) err.classList.add("hidden");
    openModal("authModal");
  }

  function getLocalUsers() {
    try { return JSON.parse(localStorage.getItem("velorent-users") || "[]"); } catch (e) { return []; }
  }

  function saveLocalUsers(users) {
    try { localStorage.setItem("velorent-users", JSON.stringify(users)); } catch (e) {}
  }

  function localLogin(email, password) {
    var e = email.trim().toLowerCase();
    var admins = window.ADMIN_PASSWORDS;
    if (admins[e] && admins[e] === password) {
      return { email: e, name: "Admin", surname: "", role: "admin" };
    }
    var users = getLocalUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === e && users[i].password === password) {
        return { email: e, name: users[i].name, surname: users[i].surname, role: users[i].role || "user" };
      }
    }
    return null;
  }

  function localRegister(name, surname, email, password) {
    var e = email.trim().toLowerCase();
    var users = getLocalUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === e) return { error: tr("emailExists") };
    }
    var role = window.ADMIN_EMAILS.indexOf(e) >= 0 ? "admin" : "user";
    users.push({ name: name, surname: surname, email: e, password: password, role: role });
    saveLocalUsers(users);
    return { user: { email: e, name: name, surname: surname, role: role } };
  }

  function updateAuthUI() {
    var loginBtn = $("loginBtn");
    var logoutBtn = $("logoutBtn");
    var greeting = $("userGreeting");
    if (!loginBtn) return;

    if (currentUser) {
      loginBtn.classList.add("hidden");
      if (logoutBtn) logoutBtn.classList.remove("hidden");
      if (greeting) {
        greeting.classList.remove("hidden");
        greeting.textContent = tr("greeting") + ", " + (currentProfile && currentProfile.name ? currentProfile.name : currentUser.email);
      }
    } else {
      loginBtn.classList.remove("hidden");
      if (logoutBtn) logoutBtn.classList.add("hidden");
      if (greeting) greeting.classList.add("hidden");
    }
    updateCarActions();
    updateDbStatus();
  }

  function restoreSession() {
    try {
      var raw = localStorage.getItem("velorent-session");
      if (!raw) return;
      var p = JSON.parse(raw);
      currentUser = { email: p.email, id: "local-" + p.email };
      currentProfile = p;
    } catch (e) {
      localStorage.removeItem("velorent-session");
    }
  }

  function finishLocalSession(profile) {
    currentUser = { email: profile.email, id: "local-" + profile.email };
    currentProfile = profile;
    try { localStorage.setItem("velorent-session", JSON.stringify(profile)); } catch (err) {}
    closeModal("authModal");
    updateAuthUI();
    showToast(tr("greeting") + ", " + (profile.name || profile.email) + "!");
  }

  function finishSupabaseSession(user, extraToast, opts) {
    opts = opts || {};
    currentUser = user;
    try { localStorage.removeItem("velorent-session"); } catch (err) {}
    if (!currentProfile) {
      currentProfile = {
        name: user.email ? user.email.split("@")[0] : "User",
        surname: "",
        email: (user.email || "").toLowerCase(),
        role: "user",
      };
    }
    return loadProfileFromDb(user).then(function () {
      var em = (user.email || "").toLowerCase();
      if (window.ADMIN_EMAILS.indexOf(em) >= 0) {
        currentProfile.role = "admin";
      }
      return upsertProfileToDb(user, currentProfile);
    }).then(function (up) {
      if (up && up.error) {
        console.warn("Profile upsert:", up.error.message);
      }
      if (!opts.silent) {
        closeModal("authModal");
        showToast(extraToast || tr("greeting") + "!");
      }
      updateAuthUI();
      if (isAdmin() && supabase) {
        bootstrapCars().catch(function (e) { console.warn(e); });
      }
    });
  }

  function getAdminEmail() {
    return ((currentProfile && currentProfile.email) || (currentUser && currentUser.email) || "").toLowerCase();
  }

  function getAdminPasswordFromConfig() {
    var em = getAdminEmail();
    if (window.ADMIN_PASSWORDS && window.ADMIN_PASSWORDS[em]) return window.ADMIN_PASSWORDS[em];
    try {
      var stored = sessionStorage.getItem("velorent-admin-pw-" + em);
      if (stored) return stored;
    } catch (e) {}
    return null;
  }

  function storeAdminPassword(email, password) {
    try {
      sessionStorage.setItem("velorent-admin-pw-" + email.toLowerCase(), password);
    } catch (e) {}
  }

  function ensureAdminProfile() {
    if (!supabase || !currentUser || !hasSupabaseSession()) {
      return Promise.reject(new Error(tr("dbSaveFail")));
    }
    var em = getAdminEmail();
    var row = {
      id: currentUser.id,
      name: (currentProfile && currentProfile.name) || "Admin",
      surname: (currentProfile && currentProfile.surname) || "",
      email: em,
      role: "admin",
    };
    return supabase
      .from("profiles")
      .upsert(row, { onConflict: "id" })
      .select()
      .single()
      .then(function (res) {
        if (res.error) throw res.error;
        currentProfile = res.data || row;
        return true;
      });
  }

  function prepareAdminForDbSave() {
    return ensureSupabaseAuthBeforeSave().then(function (ok) {
      if (!ok) throw new Error(tr("dbSaveFail"));
      return ensureAdminProfile();
    });
  }

  function syncAdminToSupabase(email, password, profile, opts) {
    if (!supabase) return Promise.reject(new Error("Supabase offline"));
    email = email.toLowerCase();
    profile = profile || { email: email, name: "Admin", surname: "", role: "admin" };

    return trySupabaseSignIn(email, password).then(function (signInRes) {
      if (signInRes.data && signInRes.data.user) {
        currentProfile = profile;
        return finishSupabaseSession(signInRes.data.user, tr("adminDbSync"), opts);
      }

      return trySupabaseSignUp(email, password, {
        name: profile.name || "Admin",
        surname: profile.surname || "",
        role: "admin",
      }).then(function (signUpRes) {
        if (signUpRes.data && signUpRes.data.session && signUpRes.data.user) {
          currentProfile = profile;
          return finishSupabaseSession(signUpRes.data.user, tr("adminDbSync"), opts);
        }
        if (signUpRes.data && signUpRes.data.user) {
          return trySupabaseSignIn(email, password).then(function (retry) {
            if (retry.data && retry.data.user) {
              currentProfile = profile;
              return finishSupabaseSession(retry.data.user, tr("adminDbSync"), opts);
            }
            throw retry.error || signUpRes.error || new Error(tr("dbSaveFail"));
          });
        }
        if (signUpRes.error && isAuthExistsError(signUpRes.error.message)) {
          return trySupabaseSignIn(email, password).then(function (retry2) {
            if (retry2.data && retry2.data.user) {
              currentProfile = profile;
              return finishSupabaseSession(retry2.data.user, tr("adminDbSync"), opts);
            }
            throw retry2.error || new Error(tr("dbSaveFail"));
          });
        }
        throw signInRes.error || signUpRes.error || new Error(tr("dbSaveFail"));
      });
    });
  }

  function ensureSupabaseAuthBeforeSave() {
    if (!supabase) {
      showToast("Supabase neconectat", "error");
      return Promise.resolve(false);
    }
    if (hasSupabaseSession()) return Promise.resolve(true);
    if (!isAdmin()) return Promise.resolve(false);

    var em = getAdminEmail();
    var pw = getAdminPasswordFromConfig();
    if (!em || !pw) {
      showToast(tr("dbSaveFail"), "error");
      openLogin();
      return Promise.resolve(false);
    }

    showToast(tr("dbConnecting"));
    return syncAdminToSupabase(em, pw, currentProfile, { silent: true })
      .then(function () { return hasSupabaseSession(); })
      .catch(function (err) {
        showToast((err && err.message) || tr("dbSaveFail"), "error");
        return false;
      });
  }

  function tryAutoSyncAdmin() {
    if (!supabase || hasSupabaseSession() || !isAdmin()) return Promise.resolve();
    var em = getAdminEmail();
    var pw = getAdminPasswordFromConfig();
    if (!em || !pw) return Promise.resolve();
    return syncAdminToSupabase(em, pw, currentProfile, { silent: true })
      .then(function () { updateDbStatus(); })
      .catch(function (err) {
        console.warn("Auto sync:", err && err.message);
      });
  }

  function upsertProfileToDb(user, profile) {
    if (!supabase || !user || !user.id) return Promise.resolve({ error: null });
    var em = (profile.email || user.email || "").toLowerCase();
    var role = profile.role || "user";
    if (window.ADMIN_EMAILS.indexOf(em) >= 0) role = "admin";
    return supabase.from("profiles").upsert({
      id: user.id,
      name: profile.name || "",
      surname: profile.surname || "",
      email: em,
      role: role,
    }, { onConflict: "id" });
  }

  function trySupabaseSignIn(email, password) {
    return supabase.auth.signInWithPassword({ email: email, password: password });
  }

  function trySupabaseSignUp(email, password, meta) {
    return supabase.auth.signUp({
      email: email,
      password: password,
      options: { data: meta || {} },
    });
  }

  function isAuthExistsError(msg) {
    if (!msg) return false;
    var m = msg.toLowerCase();
    return m.indexOf("already") >= 0 || m.indexOf("registered") >= 0 || m.indexOf("exists") >= 0;
  }

  function provisionSupabaseAccount(email, password, profile) {
    return syncAdminToSupabase(email, password, profile).catch(function (err) {
      showToast((err && err.message) || tr("dbSaveFail"), "error");
      throw err;
    });
  }

  function onLoginSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var email = form.elements.namedItem("email").value.trim();
    var password = form.elements.namedItem("password").value;
    var em = email.toLowerCase();
    var authError = $("authError");

    function showLoginError(msg) {
      authError.textContent = msg;
      authError.classList.remove("hidden");
    }

    function tryLocalFallback() {
      var local = localLogin(email, password);
      if (!local) {
        showLoginError(tr("wrongLogin"));
        return;
      }
      authError.classList.add("hidden");
      if (supabase && local.role === "admin") {
        currentProfile = local;
        storeAdminPassword(em, password);
        provisionSupabaseAccount(em, password, local).catch(function (err) {
          showLoginError((err && err.message) || tr("dbSaveFail"));
        });
        return;
      }
      finishLocalSession(local);
    }

    if (!supabase) {
      tryLocalFallback();
      return;
    }

    trySupabaseSignIn(em, password).then(function (res) {
      if (res.data && res.data.user) {
        authError.classList.add("hidden");
        if (window.ADMIN_EMAILS.indexOf(em) >= 0) storeAdminPassword(em, password);
        return finishSupabaseSession(res.data.user);
      }

      var local = localLogin(email, password);
      if (local) {
        authError.classList.add("hidden");
        if (local.role === "admin") {
          currentProfile = local;
          storeAdminPassword(em, password);
          return provisionSupabaseAccount(em, password, local).catch(function (err) {
            showLoginError((err && err.message) || tr("dbSaveFail"));
          });
        }
        finishLocalSession(local);
        return;
      }

      if (window.ADMIN_PASSWORDS[em] === password) {
        authError.classList.add("hidden");
        storeAdminPassword(em, password);
        return provisionSupabaseAccount(em, password, {
          email: em, name: "Admin", surname: "", role: "admin",
        });
      }

      showLoginError(res.error ? res.error.message : tr("wrongLogin"));
    }).catch(function () {
      tryLocalFallback();
    });
  }

  function onRegisterSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var name = form.elements.namedItem("name").value.trim();
    var surname = form.elements.namedItem("surname").value.trim();
    var email = form.elements.namedItem("email").value.trim();
    var password = form.elements.namedItem("password").value;
    var em = email.toLowerCase();
    var authError = $("authError");
    var role = window.ADMIN_EMAILS.indexOf(em) >= 0 ? "admin" : "user";
    var profile = { name: name, surname: surname, email: em, role: role };

    function finishRegisterLocal() {
      var result = localRegister(name, surname, email, password);
      if (result.error) {
        authError.textContent = result.error;
        authError.classList.remove("hidden");
        return;
      }
      authError.classList.add("hidden");
      finishLocalSession(result.user);
      showToast(tr("registerSuccess"));
    }

    if (!supabase) {
      finishRegisterLocal();
      return;
    }

    trySupabaseSignUp(em, password, { name: name, surname: surname, role: role })
      .then(function (res) {
        if (res.data && res.data.session && res.data.user) {
          authError.classList.add("hidden");
          currentProfile = profile;
          return finishSupabaseSession(res.data.user, tr("registerSuccess"));
        }

        if (res.data && res.data.user && !res.data.session) {
          return trySupabaseSignIn(em, password).then(function (signInRes) {
            if (signInRes.data && signInRes.data.user) {
              authError.classList.add("hidden");
              currentProfile = profile;
              return finishSupabaseSession(signInRes.data.user, tr("registerSuccess"));
            }
            if (role === "admin") {
              return syncAdminToSupabase(em, password, profile).catch(function () {
                showToast(tr("confirmEmailHint"), "error");
              });
            }
            localRegister(name, surname, email, password);
            authError.classList.add("hidden");
            finishLocalSession(profile);
            showToast(tr("confirmEmailHint"));
          });
        }

        if (res.error) {
          if (isAuthExistsError(res.error.message)) {
            return trySupabaseSignIn(em, password).then(function (signInRes) {
              if (signInRes.data && signInRes.data.user) {
                authError.classList.add("hidden");
                currentProfile = profile;
                return finishSupabaseSession(signInRes.data.user, tr("registerSuccess"));
              }
              if (role === "admin") {
                return syncAdminToSupabase(em, password, profile);
              }
              finishRegisterLocal();
            });
          }
          if (role === "admin") {
            return syncAdminToSupabase(em, password, profile).catch(function () {
              finishRegisterLocal();
            });
          }
          finishRegisterLocal();
          return;
        }

        finishRegisterLocal();
      })
      .catch(function () {
        finishRegisterLocal();
      });
  }

  function onContactSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var row = {
      name: form.elements.namedItem("name").value.trim(),
      email: form.elements.namedItem("email").value.trim(),
      message: form.elements.namedItem("message").value.trim(),
    };
    if (supabase) {
      supabase.from("contact").insert(row).then(function (res) {
        if (res.error) {
          showToast(res.error.message, "error");
          return;
        }
        form.reset();
        showToast(tr("contactSuccess"));
      });
      return;
    }
    showToast(tr("contactSuccess"));
    form.reset();
  }

  function getCardData(card) {
    var specs = card.querySelectorAll(".car-specs li");
    var priceEl = card.querySelector(".car-price");
    var stockEl = card.querySelector(".car-stock");
    var priceNum = priceEl ? parseInt(priceEl.textContent, 10) : 0;
    var stockNum = stockEl ? parseInt(stockEl.textContent, 10) : 0;
    var block = card.closest(".category-block");
    var rawId = card.getAttribute("data-car-id");
    return {
      id: isValidCarUuid(rawId) ? rawId : null,
      category: block ? block.getAttribute("data-category") : "economy",
      name: card.querySelector(".car-name") ? card.querySelector(".car-name").textContent : "",
      image_url: card.querySelector("img") ? card.querySelector("img").src : "",
      description: card.querySelector(".car-desc") ? card.querySelector(".car-desc").textContent : "",
      seats: specs[0] ? parseInt(specs[0].textContent, 10) : 5,
      transmission: specs[1] && specs[1].textContent.toLowerCase().indexOf("automat") >= 0 ? "automatic" : "manual",
      motor_volume: specs[2] ? specs[2].textContent.trim() : "",
      price: priceNum,
      stock: stockNum,
    };
  }

  function fillCarForm(form, d, forEdit) {
    setCarFormUuid(form, forEdit && isValidCarUuid(d.id) ? d.id : "");
    setCarFormMode(form, forEdit ? "edit" : "add");
    carFormField(form, "category").value = d.category;
    carFormField(form, "name").value = d.name;
    carFormField(form, "image_url").value = d.image_url;
    carFormField(form, "description").value = d.description;
    carFormField(form, "seats").value = d.seats;
    carFormField(form, "transmission").value = d.transmission;
    carFormField(form, "motor_volume").value = d.motor_volume || "";
    carFormField(form, "price").value = d.price;
    carFormField(form, "stock").value = d.stock;
    var bt = carFormField(form, "bluetooth");
    var acEl = carFormField(form, "ac");
    if (bt) bt.checked = d.bluetooth !== false;
    if (acEl) acEl.checked = d.ac !== false;
  }

  function resetCarFormForAdd(form) {
    if (!form) return;
    form.reset();
    setCarFormUuid(form, "");
    setCarFormMode(form, "add");
    var errEl = $("carFormError");
    if (errEl) errEl.classList.add("hidden");
  }

  function openCarModal(carId) {
    var form = $("carForm");
    if (!form) return;
    resetCarFormForAdd(form);

    if (carId && isValidCarUuid(carId)) {
      var d = carsCache.find(function (c) { return c.id === carId; });
      if (!d) {
        showToast(tr("carNotInDb"), "error");
        return;
      }
      $("carModalTitle").textContent = tr("edit");
      setCarFormMode(form, "edit");
      fillCarForm(form, d, true);
    } else {
      $("carModalTitle").textContent = tr("addCar");
    }
    openModal("carModal");
  }

  function buildCarCardHtml(d) {
    var transKey = d.transmission === "automatic" ? "automatic" : "manual";
    var bt = d.bluetooth !== false ? tr("yes") : tr("no");
    var acv = d.ac !== false ? tr("yes") : tr("no");
    return (
      '<article class="car-card" data-car-id="' + (isValidCarUuid(d.id) ? d.id : "") + '">' +
      '<img src="' + d.image_url + '" alt="' + d.name + '" />' +
      '<div class="car-card-body">' +
      '<h4 class="car-name">' + d.name + "</h4>" +
      '<p class="car-desc">' + d.description + "</p>" +
      '<ul class="car-specs"><li>' + d.seats + " " + tr("seatsLabel") + "</li>" +
      "<li>" + tr(transKey) + "</li><li>" + (d.motor_volume || "") + "</li>" +
      "<li>Bluetooth: " + bt + "</li><li>A/C: " + acv + "</li></ul>" +
      '<div class="car-footer"><span class="car-price">' + d.price + " " + tr("perDay") + '</span>' +
      '<span class="car-stock">' + d.stock + " " + tr("left") + "</span></div>" +
      '<div class="car-actions"><button type="button" class="btn btn-primary js-reserve hidden">' + tr("reserve") + "</button></div>" +
      "</div></article>"
    );
  }

  function fetchCarCount() {
    return supabase
      .from("cars")
      .select("id", { count: "exact", head: true })
      .then(function (res) {
        if (res.error) throw res.error;
        return res.count || 0;
      });
  }

  function resolveSaveMode(form, requestedId) {
    var mode = form && form.getAttribute("data-mode") === "edit";
    var carId = isValidCarUuid(requestedId) ? requestedId : null;
    if (!mode || !carId) {
      return { isUpdate: false, carId: null };
    }
    return { isUpdate: true, carId: carId };
  }

  function saveCarToDb(payload, id, form) {
    var errEl = $("carFormError");
    var safePayload = Object.assign({}, payload);
    delete safePayload.id;
    delete safePayload.car_uuid;
    var mode = resolveSaveMode(form, id);
    var carId = mode.carId;
    var isUpdate = mode.isUpdate;

    function doSave() {
      var req = isUpdate
        ? supabase.from("cars").update(safePayload).eq("id", carId).select().single()
        : supabase.from("cars").insert(safePayload).select().single();
      return req;
    }

    var chain = isUpdate
      ? Promise.resolve()
      : fetchCarCount().then(function (count) {
          if (count >= MAX_CARS) throw new Error(tr("carMaxReached"));
        });

    return chain.then(doSave).then(function (res) {
      if (res.error) {
        if (errEl) {
          errEl.textContent = res.error.message;
          errEl.classList.remove("hidden");
        }
        throw res.error;
      }
      if (errEl) errEl.classList.add("hidden");
      var form = $("carForm");
      if (form) resetCarFormForAdd(form);
      closeModal("carModal");
      showToast(tr("carSaved"));
      return loadCarsFromDb();
    });
  }

  function onCarFormSubmit(e) {
    e.preventDefault();
    if (!isAdmin()) return;
    var form = e.target;
    var mode = resolveSaveMode(form, getCarIdFromForm(form));
    var id = mode.carId;
    var payload = {
      category: carFormField(form, "category").value,
      name: carFormField(form, "name").value.trim(),
      image_url: carFormField(form, "image_url").value.trim(),
      description: carFormField(form, "description").value.trim(),
      seats: parseInt(carFormField(form, "seats").value, 10),
      transmission: carFormField(form, "transmission").value,
      motor_volume: carFormField(form, "motor_volume").value.trim(),
      bluetooth: carFormField(form, "bluetooth") ? carFormField(form, "bluetooth").checked : true,
      ac: carFormField(form, "ac") ? carFormField(form, "ac").checked : true,
      price: parseInt(carFormField(form, "price").value, 10),
      stock: parseInt(carFormField(form, "stock").value, 10),
    };

    if (!supabase) {
      showToast("Conectează Supabase în config.js", "error");
      return;
    }

    var saveBtn = form.querySelector('button[type="submit"]');
    if (saveBtn) saveBtn.disabled = true;

    prepareAdminForDbSave()
      .then(function () {
        return saveCarToDb(payload, id, form);
      })
      .catch(function (err) {
        var msg = (err && err.message) || tr("dbSaveFail");
        showToast(msg, "error");
        var errEl = $("carFormError");
        if (errEl) {
          errEl.textContent = msg;
          errEl.classList.remove("hidden");
        }
      })
      .finally(function () {
        if (saveBtn) saveBtn.disabled = false;
      });
  }

  function bindEvents() {
    document.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", function () {
        var modal = el.closest(".modal");
        if (modal) modal.classList.add("hidden");
        document.body.style.overflow = "";
      });
    });

    var logoutBtn = $("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        if (supabase) supabase.auth.signOut();
        try { localStorage.removeItem("velorent-session"); } catch (e) {}
        currentUser = null;
        currentProfile = null;
        updateAuthUI();
      });
    }

    document.querySelectorAll(".auth-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll(".auth-tab").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        var isLogin = tab.getAttribute("data-tab") === "login";
        $("loginForm").classList.toggle("hidden", !isLogin);
        $("registerForm").classList.toggle("hidden", isLogin);
      });
    });

    var loginForm = $("loginForm");
    var registerForm = $("registerForm");
    var contactForm = $("contactForm");
    if (loginForm) loginForm.addEventListener("submit", onLoginSubmit);
    if (registerForm) registerForm.addEventListener("submit", onRegisterSubmit);
    if (contactForm) contactForm.addEventListener("submit", onContactSubmit);

    var addCarBtn = $("addCarBtn");
    if (addCarBtn) {
      addCarBtn.addEventListener("click", function () {
        if (!isAdmin()) return;
        openCarModal(null);
      });
    }

    var carForm = $("carForm");
    if (carForm) carForm.addEventListener("submit", onCarFormSubmit);

    document.body.addEventListener("click", function (ev) {
      var reserveBtn = ev.target.closest(".js-reserve");
      if (reserveBtn) {
        ev.preventDefault();
        if (!currentUser) {
          showToast(tr("loginRequired"), "error");
          openLogin();
          return;
        }
        openModal("reserveModal");
        return;
      }

      var editBtn = ev.target.closest(".js-edit");
      if (editBtn && isAdmin()) {
        ev.preventDefault();
        var eid = editBtn.getAttribute("data-car-id") || "";
        if (!isValidCarUuid(eid)) {
          showToast(tr("carNotInDb"), "error");
          return;
        }
        openCarModal(eid);
        return;
      }

      var delBtn = ev.target.closest(".js-delete");
      if (delBtn && isAdmin()) {
        ev.preventDefault();
        var cid = delBtn.getAttribute("data-car-id");
        if (!confirm(tr("delete") + "?")) return;
        if (supabase && isValidCarUuid(cid)) {
          prepareAdminForDbSave()
            .then(function () {
              return supabase.from("cars").delete().eq("id", cid);
            })
            .then(function (res) {
              if (res.error) throw res.error;
              showToast(tr("carDeleted"));
              return loadCarsFromDb();
            })
            .catch(function (err) {
              showToast((err && err.message) || tr("dbSaveFail"), "error");
            });
        } else {
          var card = document.querySelector('.car-card[data-car-id="' + cid + '"]');
          if (card) card.remove();
          showToast(tr("carDeleted"));
        }
      }
    });
  }

  function normalizeSupabaseUrl(url) {
    if (!url) return "";
    return url.replace(/\/rest\/v1\/?$/i, "").replace(/\/$/, "");
  }

  function initSupabase() {
    var url = normalizeSupabaseUrl(window.SUPABASE_URL);
    var key = window.SUPABASE_ANON_KEY;
    if (!url || !key || url.indexOf("YOUR_SUPABASE") >= 0 || key.indexOf("YOUR_SUPABASE") >= 0) {
      return false;
    }
    if (!window.supabase || !window.supabase.createClient) {
      console.warn("Supabase JS library not loaded.");
      return false;
    }
    try {
      supabase = window.supabase.createClient(url, key);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  function loadProfileFromDb(user) {
    return supabase.from("profiles").select("name, surname, email, role").eq("id", user.id).single()
      .then(function (res) {
        var em = (user.email || "").toLowerCase();
        if (res.data) {
          currentProfile = res.data;
        } else {
          currentProfile = {
            name: user.email ? user.email.split("@")[0] : "User",
            surname: "",
            email: em,
            role: window.ADMIN_EMAILS.indexOf(em) >= 0 ? "admin" : "user",
          };
        }
      });
  }

  function initAuth() {
    return supabase.auth.getSession().then(function (res) {
      var session = res.data.session;
      if (session && session.user) {
        currentUser = session.user;
        return loadProfileFromDb(session.user);
      }
      return null;
    }).then(function () {
      supabase.auth.onAuthStateChange(function (_event, session) {
        if (session && session.user) {
          currentUser = session.user;
          loadProfileFromDb(session.user).then(updateAuthUI);
        } else {
          currentUser = null;
          currentProfile = null;
          updateAuthUI();
        }
      });
    });
  }

  function renderAllCars(cars) {
    if (!supabase) return;
    sanitizeCardDomIds();
    CATEGORIES.forEach(function (cat) {
      var grid = document.getElementById("grid-" + cat);
      if (!grid) return;
      var list = cars.filter(function (c) { return c.category === cat; });
      grid.innerHTML = list.length
        ? list.map(buildCarCardHtml).join("")
        : '<p class="cars-empty">' + tr("carsEmpty") + "</p>";
    });
    updateCarActions();
  }

  function syncDefaultCarsToDb() {
    if (!supabase || !isAdmin()) return Promise.resolve(false);
    return fetchCarCount().then(function (count) {
      if (count >= MAX_CARS) return false;
      return supabase
        .from("cars")
        .select("name")
        .then(function (res) {
          if (res.error) throw res.error;
          var existing = (res.data || []).map(function (c) {
            return (c.name || "").toLowerCase();
          });
          var missing = DEFAULT_CARS.filter(function (d) {
            return existing.indexOf(d.name.toLowerCase()) < 0;
          });
          if (!missing.length) return false;
          if (count + missing.length > MAX_CARS) {
            missing = missing.slice(0, MAX_CARS - count);
          }
          return prepareAdminForDbSave().then(function () {
            return supabase.from("cars").insert(missing).select();
          });
        })
        .then(function (insertRes) {
          if (insertRes && insertRes.data && insertRes.data.length) {
            showToast(tr("carsSynced"));
            return true;
          }
          return false;
        });
    }).catch(function (err) {
      console.warn("syncDefaultCars:", err && err.message);
      return false;
    });
  }

  function loadCarsFromDb() {
    if (!supabase) return Promise.resolve();
    return supabase
      .from("cars")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: true })
      .limit(MAX_CARS)
      .then(function (res) {
        if (res.error) {
          console.error(res.error);
          showToast(res.error.message, "error");
          return;
        }
        carsCache = res.data || [];
        if (typeof res.count === "number" && res.count > carsCache.length) {
          showToast(tr("apiRowLimitWarn"), "error");
        }
        renderAllCars(carsCache);
        updateCarCountUI();
      });
  }

  function bootstrapCars() {
    clearAllCarGrids(tr("carsLoading"));
    return loadCarsFromDb().then(function () {
      if (!isAdmin()) return;
      return syncDefaultCarsToDb().then(function (synced) {
        if (synced) return loadCarsFromDb();
      });
    });
  }

  function init() {
    var yearEl = $("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    try {
      var th = localStorage.getItem("velorent-theme");
      if (th) document.documentElement.setAttribute("data-theme", th);
    } catch (e) {}

    try {
      var lg = localStorage.getItem("velorent-lang");
      if (lg && T[lg]) currentLang = lg;
    } catch (e) {}

    clearAllCarGrids(tr("carsLoading"));
    applyLang();
    bindEvents();

    var hasDb = initSupabase();
    if (hasDb) {
      initAuth()
        .then(function () {
          if (!currentUser || !hasSupabaseSession()) restoreSession();
          return tryAutoSyncAdmin();
        })
        .then(function () {
          updateAuthUI();
          updateDbStatus();
          return bootstrapCars();
        })
        .catch(function (err) {
          console.error(err);
          restoreSession();
          return tryAutoSyncAdmin()
            .finally(function () {
              updateAuthUI();
              updateDbStatus();
            })
            .then(function () {
              return bootstrapCars();
            });
        });
    } else {
      restoreSession();
      updateAuthUI();
      updateDbStatus();
    }
  }

  window.VeloRent = {
    toggleTheme: toggleTheme,
    setLang: setLang,
    openLogin: openLogin,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
