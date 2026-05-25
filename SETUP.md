# VeloRent — Ghid complet de conectare Supabase

Acest site folosește **Supabase** pentru autentificare, mașini și mesaje de contact. Parolele sunt stocate securizat de **Supabase Auth** (nu în clar în baza de date). Tabelul `profiles` păstrează nume, prenume, email și rol (`user` / `admin`).

---

## Ce ai în proiect

| Fișier | Rol |
|--------|-----|
| `index.html` | Structura paginii (header, hero, recenzii, mașini, despre, contact) |
| `style.css` | Design orange/galben/alb/negru + mod întunecat |
| `app.js` | Traduceri RO/EN/RU, login, mașini, admin |
| `config.js` | URL și cheia Supabase (tu le completezi) |
| `supabase-schema.sql` | Tabele + politici + date inițiale |

---

## Pasul 1 — Creează proiectul Supabase

1. Mergi la [https://supabase.com](https://supabase.com) și creează un cont (gratuit).
2. Click **New project**.
3. Alege un nume (ex: `velorent`), parolă pentru baza de date, regiune apropiată (ex: Frankfurt).
4. Așteaptă 1–2 minute până proiectul e gata.

---

## Pasul 2 — Rulează schema SQL

1. În dashboard: **SQL Editor** → **New query**.
2. Deschide fișierul `supabase-schema.sql` din acest proiect, copiază tot conținutul și lipește în editor.
3. Click **Run** (sau Ctrl+Enter).
4. Verifică la **Table Editor** că există tabelele: `profiles`, `cars`, `contact`.

---

## Pasul 3 — Obține cheile API

1. **Project Settings** (roată din stânga jos) → **API**.
2. Copiază:
   - **Project URL** (ex: `https://xxxxx.supabase.co`)
   - **anon public** key (cheia publică, sigură în frontend)

3. Deschide `config.js` și înlocuiește:

```javascript
const SUPABASE_URL = "https://xxxxx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
```

---

## Pasul 4 — Configurează autentificarea (Auth)

1. **Authentication** → **Providers** → asigură-te că **Email** este activat.
2. **Authentication** → **URL Configuration**:
   - Pentru test local: adaugă **Site URL**: `http://127.0.0.1:5500` (sau portul tău).
   - La **Redirect URLs** adaugă același URL dacă folosești confirmare email.

3. (Opțional) Dezactivează confirmarea email pentru test rapid:
   - **Authentication** → **Providers** → Email → dezactivează **Confirm email**.

---

## Pasul 5 — Creează conturile admin

Adminii sunt recunoscuți după email; la înregistrare primesc automat `role = admin`:

| Email | Parolă |
|-------|--------|
| `admin1@gmail.com` | `velo123` |
| `admin2@gmail.com` | `velo321` |

**Cum îi creezi:**

1. Deschide site-ul în browser (vezi Pasul 7).
2. Click **Autentificare** → tab **Înregistrare**.
3. Înregistrează `admin1@gmail.com` cu parola `velo123` (completează prenume/nume).
4. Repetă pentru `admin2@gmail.com` / `velo321`.

Alternativ din Supabase: **Authentication** → **Users** → **Add user** (cu aceleași emailuri și parole).

După login ca admin vei vedea butoanele **Adaugă / Editează / Șterge** la secțiunea mașini.

---

## Pasul 6 — Utilizatori normali

Orice alt email înregistrat primește `role = user`. La apăsarea **Rezervă** trebuie să fie logat; apare fereastra cu telefonul **077-787-777**.

---

## Pasul 7 — Rulează site-ul local

Site-ul e static (HTML + JS). Ai nevoie de un server local (browserul blochează uneori Supabase de pe `file://`).

### Varianta A — VS Code / Cursor Live Server

1. Instalează extensia **Live Server**.
2. Click dreapta pe `index.html` → **Open with Live Server**.

### Varianta B — Python

```bash
cd c:\Users\srvra\OneDrive\Documents\velorent-site
python -m http.server 8080
```

Deschide: `http://localhost:8080`

### Varianta C — Node

```bash
npx serve .
```

---

## Pasul 8 — Publicare (opțional)

Poți publica gratuit pe:

- **Netlify** — drag & drop folderul
- **Vercel** — import proiect
- **GitHub Pages**

După publicare, adaugă URL-ul live în Supabase → **Authentication** → **URL Configuration** (Site URL + Redirect URLs).

---

## Structura bazei de date

### `profiles` (utilizatori)

| Coloană | Tip | Descriere |
|---------|-----|-----------|
| id | UUID | Legat de `auth.users` |
| name | text | Prenume |
| surname | text | Nume |
| email | text | Email |
| role | text | `user` sau `admin` |

Parola este în **Supabase Auth**, nu în acest tabel.

### `cars`

| Coloană | Tip |
|---------|-----|
| category | economy / popular / electric / premium |
| name | nume mașină |
| image_url | URL poză |
| description | descriere scurtă |
| seats | număr locuri |
| transmission | manual / automatic |
| motor_volume | ex: 1.6L |
| bluetooth | boolean |
| ac | boolean |
| price | MDL/zi |
| stock | mașini rămase |

### `contact`

| Coloană | Tip |
|---------|-----|
| name | nume complet din formular |
| email | email |
| message | text mesaj |

Mesajele apar în **Table Editor** → `contact`.

---

## Funcționalități site

- **Header:** VeloRent, limbi RO/EN/RU, mod luminos/întunecat, login/logout
- **Sub hero:** linkuri către Acasă, Recenzii, Mașini, Despre, Contact
- **4 clase mașini** în grid, stoc inițial: economic 5, popular 3, electric 3, premium 2
- **Admin:** CRUD mașini (doar admin1/admin2 logați)
- **User:** buton Rezervă → modal telefon
- **Contact:** salvează în Supabase
- **Social:** Instagram, Facebook, TikTok (înlocuiește linkurile din `index.html` cu paginile tale)

---

## Depanare

| Problemă | Soluție |
|----------|---------|
| „Configurează config.js” | Completează URL și anon key în `config.js` |
| Login eșuează | Verifică email/parolă; dezactivează confirm email temporar |
| Mașinile nu se încarcă | Rulează `supabase-schema.sql`; verifică RLS policies |
| Admin fără butoane | Loghează-te cu admin1/admin2; verifică `profiles.role = admin` |
| Contact nu se salvează | Policy `contact_insert_all` trebuie să existe |
| CORS / file error | Folosește server local, nu deschide direct fișierul HTML |

---

## Securitate (important)

- Nu pune **service_role** key în `config.js` — doar **anon** key.
- `config.js` cu anon key e normal în frontend; RLS protejează datele.
- Schimbă parolele admin în producție.

---

## Linkuri utile

- [Documentație Supabase JS](https://supabase.com/docs/reference/javascript/introduction)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

După ce completezi `config.js` și rulezi SQL-ul, site-ul este complet funcțional cu baza de date.
