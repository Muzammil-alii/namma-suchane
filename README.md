# Namma Suchane (ನಮ್ಮ ಸೂಚನೆ)
Digital suggestion box for local governance. HTML/CSS/JS frontend + Supabase (PostgreSQL) database and auth.
Tables: profiles (users), categories, suggestions, admin_responses.

## Try it now
Open `index.html`. With no keys set it runs in demo mode (data in your browser).
Citizen: citizen@demo.com / citizen123, Admin: admin@demo.com / admin123.

## 1. Set up the database (Supabase, free)
1. Sign in at supabase.com > **New project**.
2. **SQL Editor > New query**, paste all of `schema.sql`, click **Run**.
3. **Project Settings > API**: copy the Project URL and the `anon` public key.
4. In `index.html`, fill `const CFG={url:"...",key:"..."}` near the top of the script.
5. (Easier testing) **Authentication > Providers > Email**: turn off "Confirm email".
6. Register on your site, then in the SQL Editor run: `update profiles set role='admin' where email='YOUR-EMAIL';`

## 2. Upload to GitHub
1. github.com > **+ > New repository** > name `namma-suchane` > Public > Create.
2. Install Git, open a terminal in this folder, then:
```
git init
git add .
git commit -m "Namma Suchane"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/namma-suchane.git
git push -u origin main
```
(Password prompt: use a Personal Access Token from GitHub > Settings > Developer settings.)

## 3. Host it
GitHub Pages: repo **Settings > Pages** > Deploy from a branch > `main` / `(root)` > Save. Live at `https://YOUR-USERNAME.github.io/namma-suchane/`.
Or Vercel: vercel.com > Import the GitHub repo > Deploy.

The anon key is safe to publish: Row Level Security in `schema.sql` decides who can read or change what.
Java/JDBC: Supabase is PostgreSQL, so a Java service can connect with the connection string from Project Settings > Database.
