/* VeloRent — tot codul într-un singur fișier, funcționează și fără server */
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
  const CATEGORIES = ["economy", "popular", "electric", "premium"];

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
    var wrap = actionsEl.querySelector(".admin-car-btns");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "admin-car-btns";
      wrap.innerHTML =
        '<button type="button" class="btn btn-outline js-edit" data-car-id="' + carId + '">' + tr("edit") + "</button>" +
        '<button type="button" class="btn btn-danger js-delete" data-car-id="' + carId + '">' + tr("delete") + "</button>";
      actionsEl.appendChild(wrap);
    } else {
      wrap.querySelector(".js-edit").textContent = tr("edit");
      wrap.querySelector(".js-delete").textContent = tr("delete");
    }
    return wrap;
  }

  function updateCarActions() {
    var admin = isAdmin();
    var toolbar = $("adminToolbar");
    if (toolbar) toolbar.classList.toggle("hidden", !admin);

    document.querySelectorAll(".car-card").forEach(function (card) {
      var actions = card.querySelector(".car-actions");
      if (!actions) return;
      var reserve = actions.querySelector(".js-reserve");
      var carId = card.getAttribute("data-car-id") || "";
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
      if (up && up.error) console.warn("Profile upsert:", up.error.message);
      if (!opts.silent) {
        closeModal("authModal");
        showToast(extraToast || tr("greeting") + "!");
      }
      updateAuthUI();
    });
  }

  function getAdminEmail() {
    return ((currentProfile && currentProfile.email) || (currentUser && currentUser.email) || "").toLowerCase();
  }

  function getAdminPasswordFromConfig() {
    var em = getAdminEmail();
    return window.ADMIN_PASSWORDS && window.ADMIN_PASSWORDS[em] ? window.ADMIN_PASSWORDS[em] : null;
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
    return syncAdminToSupabase(em, pw, currentProfile, { silent: true }).catch(function () {});
  }

  function upsertProfileToDb(user, profile) {
    if (!supabase || !user || !user.id) return Promise.resolve();
    return supabase.from("profiles").upsert({
      id: user.id,
      name: profile.name || "",
      surname: profile.surname || "",
      email: (profile.email || user.email || "").toLowerCase(),
      role: profile.role || "user",
    });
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
        return finishSupabaseSession(res.data.user);
      }

      var local = localLogin(email, password);
      if (local) {
        authError.classList.add("hidden");
        if (local.role === "admin") {
          currentProfile = local;
          return provisionSupabaseAccount(em, password, local).catch(function (err) {
            showLoginError((err && err.message) || tr("dbSaveFail"));
          });
        }
        finishLocalSession(local);
        return;
      }

      if (window.ADMIN_PASSWORDS[em] === password) {
        authError.classList.add("hidden");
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
    return {
      id: card.getAttribute("data-car-id"),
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

  function openCarModal(carId) {
    var form = $("carForm");
    if (!form) return;
    form.reset();
    $("carFormError").classList.add("hidden");
    $("carModalTitle").textContent = carId ? tr("edit") : tr("addCar");

    if (carId) {
      var d = carsCache.find(function (c) { return c.id === carId; });
      if (!d) {
        var card = document.querySelector('.car-card[data-car-id="' + carId + '"]');
        if (card) d = getCardData(card);
      }
      if (!d) return;
      form.elements.namedItem("id").value = d.id;
      form.elements.namedItem("category").value = d.category;
      form.elements.namedItem("name").value = d.name;
      form.elements.namedItem("image_url").value = d.image_url;
      form.elements.namedItem("description").value = d.description;
      form.elements.namedItem("seats").value = d.seats;
      form.elements.namedItem("transmission").value = d.transmission;
      form.elements.namedItem("motor_volume").value = d.motor_volume;
      form.elements.namedItem("price").value = d.price;
      form.elements.namedItem("stock").value = d.stock;
      if (form.elements.namedItem("bluetooth")) form.elements.namedItem("bluetooth").checked = d.bluetooth !== false;
      if (form.elements.namedItem("ac")) form.elements.namedItem("ac").checked = d.ac !== false;
    }
    openModal("carModal");
  }

  function buildCarCardHtml(d) {
    var transKey = d.transmission === "automatic" ? "automatic" : "manual";
    var bt = d.bluetooth !== false ? tr("yes") : tr("no");
    var acv = d.ac !== false ? tr("yes") : tr("no");
    return (
      '<article class="car-card" data-car-id="' + d.id + '">' +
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

  function onCarFormSubmit(e) {
    e.preventDefault();
    if (!isAdmin()) return;
    var form = e.target;
    var id = form.elements.namedItem("id").value;
    var payload = {
      category: form.elements.namedItem("category").value,
      name: form.elements.namedItem("name").value.trim(),
      image_url: form.elements.namedItem("image_url").value.trim(),
      description: form.elements.namedItem("description").value.trim(),
      seats: parseInt(form.elements.namedItem("seats").value, 10),
      transmission: form.elements.namedItem("transmission").value,
      motor_volume: form.elements.namedItem("motor_volume").value.trim(),
      bluetooth: form.elements.namedItem("bluetooth") ? form.elements.namedItem("bluetooth").checked : true,
      ac: form.elements.namedItem("ac") ? form.elements.namedItem("ac").checked : true,
      price: parseInt(form.elements.namedItem("price").value, 10),
      stock: parseInt(form.elements.namedItem("stock").value, 10),
    };

    if (!supabase) {
      showToast("Conectează Supabase în config.js", "error");
      return;
    }

    function saveCarToDb() {
      var errEl = $("carFormError");
      var req;
      if (id) {
        req = supabase.from("cars").update(payload).eq("id", id).select().single();
      } else {
        req = supabase.from("cars").insert(payload).select().single();
      }

      req.then(function (res) {
        if (res.error) {
          if (errEl) {
            errEl.textContent = res.error.message;
            errEl.classList.remove("hidden");
          }
          showToast(res.error.message, "error");
          return;
        }
        if (errEl) errEl.classList.add("hidden");
        closeModal("carModal");
        showToast(tr("carSaved"));
        loadCarsFromDb();
      });
    }

    ensureSupabaseAuthBeforeSave().then(function (ok) {
      if (!ok) return;
      saveCarToDb();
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
        openCarModal(editBtn.getAttribute("data-car-id"));
        return;
      }

      var delBtn = ev.target.closest(".js-delete");
      if (delBtn && isAdmin()) {
        ev.preventDefault();
        var cid = delBtn.getAttribute("data-car-id");
        if (!confirm(tr("delete") + "?")) return;
        if (supabase && cid && cid.length > 10) {
          ensureSupabaseAuthBeforeSave().then(function (ok) {
            if (!ok) return;
            supabase.from("cars").delete().eq("id", cid).then(function (res) {
              if (res.error) {
                showToast(res.error.message, "error");
                return;
              }
              showToast(tr("carDeleted"));
              loadCarsFromDb();
            });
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
    CATEGORIES.forEach(function (cat) {
      var grid = document.getElementById("grid-" + cat);
      if (!grid) return;
      var list = cars.filter(function (c) { return c.category === cat; });
      if (!list.length) return;
      grid.innerHTML = list.map(buildCarCardHtml).join("");
    });
    updateCarActions();
  }

  function loadCarsFromDb() {
    if (!supabase) return Promise.resolve();
    return supabase.from("cars").select("*").order("category").then(function (res) {
      if (res.error) {
        console.error(res.error);
        showToast(res.error.message, "error");
        return;
      }
      if (res.data && res.data.length) {
        carsCache = res.data;
        renderAllCars(carsCache);
      }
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

    applyLang();
    bindEvents();

    var hasDb = initSupabase();
    if (hasDb) {
      initAuth().then(function () {
        if (!currentUser || !hasSupabaseSession()) restoreSession();
        return tryAutoSyncAdmin();
      }).then(function () {
        updateAuthUI();
        updateDbStatus();
        return loadCarsFromDb();
      }).catch(function (err) {
        console.error(err);
        restoreSession();
        tryAutoSyncAdmin().finally(function () {
          updateAuthUI();
          updateDbStatus();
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
