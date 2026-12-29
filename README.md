# Namma Suchane (ನಮ್ಮ ಸೂಚನೆ)
Karnataka-wide digital suggestion box. HTML, CSS, JavaScript, Python (FastAPI), SQL (Supabase).

## 1. Database
1. supabase.com > New project.
2. SQL Editor > paste `database/schema.sql` > Run.
3. Authentication > Providers > Phone: enable. For free testing add a test number: `919999999999=123456` (log in with 9999999999, OTP 123456).
4. Copy the Project URL and anon key into `js/config.js` (never the service_role key).
5. Make yourself admin after first login: `update profiles set role='admin' where phone='919999999999';`

## 2. Run on your laptop
Terminal 1:

    cd backend
    pip install -r requirements.txt
    set SUPABASE_URL=https://YOUR-PROJECT.supabase.co
    set SUPABASE_ANON_KEY=YOUR-ANON-KEY
    uvicorn main:app --reload

(Mac/Linux: use `export` instead of `set`. PowerShell: `$env:SUPABASE_URL="..."`.)

Terminal 2, in the project folder: `python -m http.server 5500`, then open http://localhost:5500

## 3. Host the backend (Render)
1. Push the code to GitHub (step 4).
2. render.com > New > Web Service > pick the repo.
3. Root Directory `backend`; Build `pip install -r requirements.txt`; Start `uvicorn main:app --host 0.0.0.0 --port $PORT`.
4. Environment: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ORIGINS=https://muzammil-alii.github.io`.
5. Put the Render URL in `api` in `js/config.js`.

## 4. Push to GitHub
Clone your repo, delete the old `schema.sql`, copy these files into it, then:

    git add -A
    git commit -m "v3: phone OTP, languages, districts, location, Python API"
    git push origin main

## 5. Host the website
Repo Settings > Pages > Deploy from a branch > main / (root) > Save.
Live at https://muzammil-alii.github.io/namma-suchane/

## Real SMS
Test numbers are for demos only. Public use needs a paid SMS provider (e.g. Twilio, or MSG91 through a Supabase Send SMS hook) and DLT registration in India.
