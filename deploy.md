# AI Fashion Studio — Deployment Guide

This guide walks you through deploying AI Fashion Studio using either **Spaceship.com** or **Namecheap**. It is written for complete beginners — no prior hosting experience required.

**Which hosting type do you need?**

| | Shared Hosting (Static Frontend Only) | VPS (Full App — Recommended) |
|---|---|---|
| What it runs | Just the website UI — no AI generation, no database | Everything: website, AI generation, database |
| Cost | Cheaper (~$2–5/month) | More (~$5–15/month) |
| Difficulty | Easier | More steps, but this guide covers them all |
| Limitations | You need a separate backend/API hosted elsewhere | None — fully self-contained |

If you want the full app with AI generation and admin features, choose **VPS**. If you only need the static frontend and will host the API elsewhere, choose **Shared Hosting**.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Option A: Deploy with Spaceship.com (VPS — Full App)](#2-option-a-deploy-with-spaceshipcom-vps--full-app)
3. [Option B: Deploy with Spaceship.com (Shared Hosting — Static Frontend)](#3-option-b-deploy-with-spaceshipcom-shared-hosting--static-frontend)
4. [Option C: Deploy with Namecheap (VPS — Full App)](#4-option-c-deploy-with-namecheap-vps--full-app)
5. [Option D: Deploy with Namecheap (Shared Hosting — Static Frontend)](#5-option-d-deploy-with-namecheap-shared-hosting--static-frontend)
6. [Updating Your App](#6-updating-your-app)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Prerequisites

Before you start with any hosting provider, make sure you have the following ready.

### What the App Needs to Run

| Requirement | Version | Why |
|---|---|---|
| Node.js | 18 or newer | Runs the server and build tools |
| PostgreSQL | 14 or newer | Stores styles and generation records |
| npm | Comes with Node.js | Installs packages |
| A Supabase account (free) | — | Provides user authentication; you need your project URL and anon key |
| A Gemini API Key (optional) | — | Powers the AI image generation; can also use Replit AI Integration |

### Environment Variables

There are two types of environment variables: **build-time** (needed when running `npm run build`) and **runtime** (needed when running the server).

#### Build-Time Variables (set BEFORE running `npm run build`)

These get embedded into the frontend JavaScript during the build:

| Variable | Required? | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Your Supabase project URL (e.g. `https://abc123.supabase.co`). Find it in your Supabase dashboard → Settings → API. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes | Your Supabase anon/public key. Find it in your Supabase dashboard → Settings → API → `anon` `public` key. |

#### Runtime Variables (set before starting the server)

| Variable | Required? | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string, e.g. `postgresql://user:password@localhost:5432/aifashion` |
| `GEMINI_API_KEY` | Optional | Google Gemini API key for AI generation (can also be set via the admin panel after launch) |
| `PORT` | Optional | Defaults to `5000` in production |

**Where to get Supabase credentials**: This app uses Supabase for user authentication. You need a free Supabase account at [supabase.com](https://supabase.com). Create a project, then find your URL and anon key in **Settings → API**.

### How to Build the App

On your local machine (or on the server), set the Supabase build-time variables first, then build:

```bash
# Set build-time variables (replace with your actual Supabase values)
export VITE_SUPABASE_URL=https://your-project-id.supabase.co
export VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIs...your-anon-key

# Install packages and build
npm install
npm run build
```

After building, the entire app runs with one command:

```bash
node server.js
```

This single command serves both the API and the website on port 5000.

### Files You Need to Upload

Upload the **entire project folder** to your server. The most important files and folders are:

- `server.js` — the backend server
- `dist/` — the built frontend (created by `npm run build`)
- `package.json` and `package-lock.json` — dependency lists
- `node_modules/` — or run `npm install` on the server instead of uploading this
- `public/uploads/` — user-uploaded images (create this folder if it doesn't exist)

---

## 2. Option A: Deploy with Spaceship.com (VPS — Full App)

### Step 1: Create a Spaceship Account

1. Go to [spaceship.com](https://www.spaceship.com)
2. Click **Sign Up** in the top right
3. Enter your email and create a password
4. Verify your email by clicking the link they send you

### Step 2: Buy a Domain

1. On the Spaceship dashboard, use the **search bar** to find a domain name (e.g. `myfashionstudio.com`)
2. Pick one you like and click **Add to Cart**
3. Go to your cart and complete the purchase
4. Your new domain will appear in your Spaceship dashboard under **Domains**

### Step 3: Get a VPS (Virtual Private Server)

AI Fashion Studio is a Node.js app with a database — it needs a VPS, not basic shared hosting.

1. In your Spaceship dashboard, look for **Hosting** or **VPS** in the menu
2. Choose a VPS plan (the smallest plan with at least **1 GB RAM** and **1 CPU** is enough to start)
3. Select **Ubuntu 22.04** (or the newest Ubuntu available) as your operating system
4. Complete the purchase
5. You will receive an **IP address**, a **username** (usually `root`), and a **password** by email

### Step 4: Connect to Your Server

On your computer, open a terminal (Command Prompt on Windows, Terminal on Mac/Linux):

```bash
ssh root@YOUR_SERVER_IP
```

Replace `YOUR_SERVER_IP` with the IP address from Step 3. Type `yes` when asked about the fingerprint, then enter your password.

### Step 5: Install Node.js

Run these commands one by one on your server:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs
```

Verify it worked:

```bash
node --version
npm --version
```

You should see version numbers (e.g. `v20.x.x`).

### Step 6: Install PostgreSQL

```bash
sudo apt-get install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

Now create a database and user:

```bash
sudo -u postgres psql
```

Inside the PostgreSQL prompt, type:

```sql
CREATE USER fashionapp WITH PASSWORD 'choose_a_strong_password_here';
CREATE DATABASE aifashion OWNER fashionapp;
GRANT ALL PRIVILEGES ON DATABASE aifashion TO fashionapp;
\q
```

Replace `choose_a_strong_password_here` with an actual strong password.

### Step 7: Upload Your Code

On your **local computer** (not the server), run:

```bash
scp -r /path/to/your/project root@YOUR_SERVER_IP:/var/www/aifashion
```

Replace `/path/to/your/project` with the actual folder path on your computer.

Alternatively, you can use Git:

```bash
# On your server:
cd /var/www
git clone YOUR_REPO_URL aifashion
```

### Step 8: Set Up Environment Variables

Create an environment file before building (the build needs Supabase variables):

```bash
nano /var/www/aifashion/.env
```

Add these lines (replace with your actual values):

```
DATABASE_URL=postgresql://fashionapp:choose_a_strong_password_here@localhost:5432/aifashion
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
```

Save the file: press `Ctrl+X`, then `Y`, then `Enter`.

### Step 9: Install Dependencies and Build

The `VITE_*` variables must be set before building (they get embedded into the frontend):

```bash
cd /var/www/aifashion
export $(cat .env | xargs)
npm install
npm run build
```

Quick test that the server starts:

```bash
node server.js
```

You should see `Server running on port 5000 (production)`. Press `Ctrl+C` to stop it.

### Step 10: Keep the App Running with PM2

PM2 keeps your app running even after you close the terminal or if the server restarts.

```bash
sudo npm install -g pm2
cd /var/www/aifashion
pm2 start server.js --name "aifashion"
pm2 save
pm2 startup
```

**Note about environment variables**: PM2 needs your env vars loaded before starting. The easiest way is to create a PM2 ecosystem file:

```bash
nano /var/www/aifashion/ecosystem.config.cjs
```

Paste:

```js
module.exports = {
  apps: [{
    name: "aifashion",
    script: "server.js",
    cwd: "/var/www/aifashion",
    env: {
      DATABASE_URL: "postgresql://fashionapp:choose_a_strong_password_here@localhost:5432/aifashion",
      PORT: "5000",
      GEMINI_API_KEY: "your_gemini_api_key_here",
      VITE_SUPABASE_URL: "https://your-project-id.supabase.co",
      VITE_SUPABASE_PUBLISHABLE_KEY: "your-supabase-anon-key"
    }
  }]
};
```

Then start with:

```bash
pm2 delete aifashion   # Remove the previous instance
pm2 start ecosystem.config.cjs
pm2 save
```

The `pm2 startup` command prints a command — **copy and run it** to make PM2 start on server boot.

Verify it's running:

```bash
pm2 status
```

You should see `aifashion` with status `online`.

### Step 11: Set Up a Reverse Proxy with Nginx

Nginx sits in front of your app to handle web traffic and SSL.

```bash
sudo apt-get install -y nginx
```

Create a config file:

```bash
sudo nano /etc/nginx/sites-available/aifashion
```

Paste this (replace `yourdomain.com` with your actual domain):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Save and exit (`Ctrl+X`, `Y`, `Enter`).

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/aifashion /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

### Step 12: Point Your Domain to the Server

1. Go back to your **Spaceship dashboard**
2. Click on your domain name
3. Find **DNS Settings** or **Nameservers**
4. Add an **A Record**:
   - **Host/Name**: `@` (this means the main domain)
   - **Value/Points to**: Your server IP address
   - **TTL**: 3600 (or leave default)
5. Add another **A Record** for `www`:
   - **Host/Name**: `www`
   - **Value/Points to**: Your server IP address
6. Save the changes

It can take 5–30 minutes (sometimes up to 48 hours) for DNS changes to take effect.

### Step 13: Set Up SSL (HTTPS)

SSL makes your site secure with the padlock icon. Let's Encrypt gives you free SSL:

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Follow the prompts:
- Enter your email address
- Agree to the terms
- Choose whether to redirect HTTP to HTTPS (choose **Yes** — recommended)

Certbot will automatically update your Nginx config. SSL certificates renew automatically.

Test renewal:

```bash
sudo certbot renew --dry-run
```

### You're Live!

Open your browser and go to `https://yourdomain.com`. You should see AI Fashion Studio running.

---

## 3. Option B: Deploy with Spaceship.com (Shared Hosting — Static Frontend)

**Important**: Shared hosting does **not** support Node.js or PostgreSQL. This option deploys only the static frontend. AI generation, the admin panel, and database features will **not work** unless you host the backend API separately (e.g., on a VPS, Railway, Render, or another backend service) and configure the frontend to point to it.

### What You Get

- The website UI will load and look correct
- Navigation between pages will work
- But: no AI generation, no style loading from database, no admin dashboard functionality
- To make these work, you need the API running somewhere else **and** modify the frontend code to point API calls to that external URL (the app currently uses relative `/api/` paths that expect the API on the same domain)

### Step 1: Create a Spaceship Account and Buy a Domain

Follow Steps 1–2 from Option A above.

### Step 2: Get Shared Hosting

1. In your Spaceship dashboard, look for **Web Hosting** (not VPS)
2. Choose any shared hosting plan
3. Complete the purchase
4. You'll get access to a **File Manager** or **cPanel** in your hosting dashboard

### Step 3: Build the Static Frontend

On your local computer, set the Supabase build-time variables and build:

```bash
# Set required build-time variables (replace with your Supabase values)
export VITE_SUPABASE_URL=https://your-project-id.supabase.co
export VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key

# Install and build
npm install
npm run build
```

This creates a `dist/` folder containing all the static files (HTML, CSS, JavaScript, images).

**Note**: The static frontend will show the UI and Supabase authentication will work, but API calls (AI generation, style loading, admin features) will fail unless the backend is hosted on the same domain. For a fully working static-only deployment, you would need to modify `src/lib/ai-generate.ts` and other API call locations to point to your external API server's URL.

### Step 4: Configure SPA Routing

Single-page apps need a special rule so that all URLs load the same `index.html` file. Create a file called `.htaccess` inside your `dist/` folder:

```bash
nano dist/.htaccess
```

Paste this:

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

Save the file.

### Step 5: Upload Files

1. Log in to your Spaceship hosting dashboard
2. Open the **File Manager**
3. Navigate to the `public_html` folder (this is your website's root directory)
4. Delete any existing files in `public_html`
5. Upload **all files from your `dist/` folder** into `public_html`, including the `.htaccess` file
   - The `index.html` should be directly inside `public_html` (not in a subfolder)
   - The `assets/` folder should be inside `public_html`

### Step 6: Point Your Domain

1. In your Spaceship dashboard, go to your domain's DNS settings
2. Make sure the domain's **A Record** points to your shared hosting's IP address
   - Spaceship usually configures this automatically when hosting and domain are on the same account
3. If not, add an A Record with `@` pointing to the IP shown in your hosting dashboard

### Step 7: Enable SSL

1. In your hosting dashboard, look for **SSL/TLS** or **Security**
2. Enable the free SSL certificate (most shared hosts include this)
3. If available, turn on **Force HTTPS** to redirect all traffic to the secure version

### Your Static Frontend is Live!

Visit `https://yourdomain.com`. The website UI will load. Remember: AI features and admin tools require the backend API to be hosted separately.

---

## 4. Option C: Deploy with Namecheap (VPS — Full App)

> This is the recommended Namecheap option for the full app with AI generation and database.

### Step 1: Create a Namecheap Account

1. Go to [namecheap.com](https://www.namecheap.com)
2. Click **Sign Up** in the top right
3. Fill in your details and create your account
4. Verify your email

### Step 2: Buy a Domain

1. On the Namecheap homepage, type your desired domain name in the search bar
2. Click **Search**
3. Pick a domain and click **Add to Cart**
4. Click the cart icon and complete checkout

### Step 3: Get a VPS

Namecheap offers VPS hosting that works perfectly for Node.js apps.

1. Go to [namecheap.com/hosting/vps](https://www.namecheap.com/hosting/vps/)
2. Choose the **Pulsar** plan (cheapest, 2 GB RAM — plenty for this app) or any plan with at least 1 GB RAM
3. Select **Ubuntu 22.04** as your operating system
4. Complete the purchase
5. Go to your **Dashboard** → **Hosting List** to find your server's **IP address** and **root password**

### Step 4: Connect to Your Server

Open a terminal on your computer:

```bash
ssh root@YOUR_SERVER_IP
```

Enter your password when prompted.

### Step 5: Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs
```

Check it works:

```bash
node --version
```

### Step 6: Install PostgreSQL

```bash
sudo apt-get install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

Create the database:

```bash
sudo -u postgres psql
```

```sql
CREATE USER fashionapp WITH PASSWORD 'choose_a_strong_password_here';
CREATE DATABASE aifashion OWNER fashionapp;
GRANT ALL PRIVILEGES ON DATABASE aifashion TO fashionapp;
\q
```

### Step 7: Upload Your Code

From your local computer:

```bash
scp -r /path/to/your/project root@YOUR_SERVER_IP:/var/www/aifashion
```

Or use Git on the server:

```bash
cd /var/www
git clone YOUR_REPO_URL aifashion
```

### Step 8: Set Up Environment Variables

Create an environment file before building (the build needs Supabase variables):

```bash
nano /var/www/aifashion/.env
```

Add (replace with your actual values):

```
DATABASE_URL=postgresql://fashionapp:choose_a_strong_password_here@localhost:5432/aifashion
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
```

Save: `Ctrl+X`, `Y`, `Enter`.

### Step 9: Install Dependencies and Build

The `VITE_*` variables must be set before building (they get embedded into the frontend):

```bash
cd /var/www/aifashion
export $(cat .env | xargs)
npm install
npm run build
```

### Step 10: Keep the App Running with PM2

```bash
sudo npm install -g pm2
cd /var/www/aifashion
pm2 start server.js --name "aifashion"
pm2 save
pm2 startup
```

**Note**: PM2 needs your env vars loaded. Create an ecosystem file (see Option A, Step 10 above for the full template), or export them in your shell before starting:

```bash
export $(cat .env | xargs)
pm2 start server.js --name "aifashion"
pm2 save
```

Run the command that `pm2 startup` outputs. Then verify:

```bash
pm2 status
```

### Step 11: Set Up Nginx

```bash
sudo apt-get install -y nginx
sudo nano /etc/nginx/sites-available/aifashion
```

Paste (replace `yourdomain.com`):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable it:

```bash
sudo ln -s /etc/nginx/sites-available/aifashion /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

### Step 12: Point Your Domain to the Server

1. Log in to **Namecheap** and go to **Domain List**
2. Click **Manage** next to your domain
3. Go to the **Advanced DNS** tab
4. Delete any existing A Records or CNAME Records for `@` and `www`
5. Add a new **A Record**:
   - **Host**: `@`
   - **Value**: Your server IP address
   - **TTL**: Automatic
6. Add another **A Record**:
   - **Host**: `www`
   - **Value**: Your server IP address
   - **TTL**: Automatic
7. Make sure **Nameservers** is set to **Namecheap BasicDNS** (this is the default)
8. Save all changes

Wait 5–30 minutes for DNS to propagate.

### Step 13: Set Up SSL with Let's Encrypt

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

- Enter your email
- Agree to the terms
- Choose to redirect HTTP to HTTPS (recommended)

Test auto-renewal:

```bash
sudo certbot renew --dry-run
```

### You're Live!

Visit `https://yourdomain.com` to see your app running.

---

## 5. Option D: Deploy with Namecheap (Shared Hosting — Static Frontend)

**Important**: Shared hosting (like Namecheap's Stellar plans) does **not** support Node.js or PostgreSQL. This option deploys only the static frontend. AI generation, the admin panel, and database features will **not work** unless you host the backend API separately and configure the frontend to point to it.

### What You Get

- The website UI will load and look correct
- Navigation between pages will work
- But: no AI generation, no style loading from database, no admin dashboard functionality
- To make these work, you need the API running somewhere else **and** modify the frontend code to point API calls to that external URL (the app currently uses relative `/api/` paths that expect the API on the same domain)

### Step 1: Create a Namecheap Account and Buy a Domain

Follow Steps 1–2 from Option C above.

### Step 2: Get Shared Hosting

1. Go to [namecheap.com/hosting/shared](https://www.namecheap.com/hosting/shared/)
2. Choose the **Stellar** plan (cheapest, works fine for a static site)
3. Complete the purchase
4. You'll get access to **cPanel** from your Namecheap dashboard → **Hosting List** → **Go to cPanel**

### Step 3: Build the Static Frontend

On your local computer, set the Supabase build-time variables and build:

```bash
# Set required build-time variables (replace with your Supabase values)
export VITE_SUPABASE_URL=https://your-project-id.supabase.co
export VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key

# Install and build
npm install
npm run build
```

This creates a `dist/` folder containing all the static files.

**Note**: The static frontend will show the UI and Supabase authentication will work, but API calls (AI generation, style loading, admin features) will fail unless the backend is hosted on the same domain. For a fully working static-only deployment, you would need to modify `src/lib/ai-generate.ts` and other API call locations to point to your external API server's URL.

### Step 4: Configure SPA Routing

Create a `.htaccess` file inside your `dist/` folder:

```bash
nano dist/.htaccess
```

Paste:

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

Save the file.

### Step 5: Upload Files via cPanel

1. Log in to **cPanel** (from Namecheap dashboard → Hosting List → Go to cPanel)
2. Open **File Manager**
3. Navigate to `public_html`
4. Delete any existing files in `public_html` (like the default `index.html`)
5. Click **Upload** and upload all files from your `dist/` folder:
   - `index.html`
   - `assets/` folder (with all JS, CSS, and image files)
   - `.htaccess` file (you may need to enable "Show Hidden Files" in File Manager settings to see it)
6. Make sure `index.html` is directly inside `public_html`, not in a subfolder

Alternatively, you can use FTP. Your FTP details are in cPanel under **FTP Accounts**.

### Step 6: Point Your Domain

If you bought both hosting and domain from Namecheap, it should be configured automatically. If not:

1. Go to **Domain List** → **Manage** → **Advanced DNS**
2. Add an **A Record**: Host `@`, Value = your hosting IP (found in cPanel → right sidebar)
3. Add an **A Record**: Host `www`, Value = same IP
4. Make sure Nameservers is set to **Namecheap BasicDNS**

### Step 7: Enable SSL

1. In cPanel, find **SSL/TLS** or **Let's Encrypt SSL**
2. Click to install/enable a free SSL certificate for your domain
3. Namecheap Stellar plans include **free AutoSSL** — it may activate automatically within a few hours
4. To force HTTPS, check that your `.htaccess` includes (add before the rewrite rules if not):

```apache
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

### Your Static Frontend is Live!

Visit `https://yourdomain.com`. The website UI will load. AI features require the backend API hosted separately.

---

## 6. Updating Your App

When you make changes to your app and want to update the live version:

### Step 1: Build Locally (Optional)

If you built on your local machine:

```bash
npm run build
```

### Step 2: Upload the Changes

Using SCP:

```bash
scp -r /path/to/your/project root@YOUR_SERVER_IP:/var/www/aifashion
```

Or using Git on the server:

```bash
cd /var/www/aifashion
git pull origin main
```

### Step 3: Install Any New Dependencies

```bash
cd /var/www/aifashion
npm install
```

### Step 4: Rebuild the Frontend

```bash
npm run build
```

### Step 5: Restart the App

```bash
pm2 restart aifashion
```

That's it! Your changes are now live. Verify by visiting your domain in the browser.

---

## 7. Troubleshooting

### "502 Bad Gateway" in the Browser

This means Nginx is running but can't reach your app.

1. Check if the app is running:
   ```bash
   pm2 status
   ```
2. If it shows `errored` or `stopped`:
   ```bash
   pm2 logs aifashion --lines 50
   ```
   Read the error messages — they usually tell you exactly what's wrong.
3. Restart the app:
   ```bash
   pm2 restart aifashion
   ```
4. Check that the app is on port 5000:
   ```bash
   curl http://localhost:5000
   ```
   If you see HTML, the app is running. If not, check the logs.

### "Database Connection Failed" or "ECONNREFUSED on port 5432"

1. Check if PostgreSQL is running:
   ```bash
   sudo systemctl status postgresql
   ```
2. If it's not running, start it:
   ```bash
   sudo systemctl start postgresql
   ```
3. Verify your DATABASE_URL is correct. Test the connection:
   ```bash
   psql postgresql://fashionapp:your_password@localhost:5432/aifashion
   ```
   If this fails, your username, password, or database name is wrong. Recreate them (see Step 6 in either guide).

### App Won't Start / "Cannot find module" Errors

1. Make sure you ran `npm install`:
   ```bash
   cd /var/www/aifashion
   npm install
   ```
2. Make sure Node.js is version 18+:
   ```bash
   node --version
   ```
3. If you see `dist/ not found` errors, run the build:
   ```bash
   npm run build
   ```

### Domain Not Resolving / "This site can't be reached"

1. DNS changes can take up to 48 hours to propagate. Wait and try again.
2. Check that your A Records are correct in your domain provider's DNS settings.
3. Verify with a DNS lookup:
   ```bash
   nslookup yourdomain.com
   ```
   The IP should match your server's IP.
4. Make sure Nginx is running:
   ```bash
   sudo systemctl status nginx
   ```

### SSL Certificate Errors

1. Make sure your domain is already pointing to your server (DNS must be working first).
2. Re-run certbot:
   ```bash
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```
3. If certbot fails, check that port 80 is open:
   ```bash
   sudo ufw allow 80
   sudo ufw allow 443
   ```

### "Permission Denied" Errors

If you see permission errors when running commands:

```bash
sudo chown -R $USER:$USER /var/www/aifashion
```

### App Runs But AI Generation Doesn't Work

1. Log in to the admin panel at `yourdomain.com/admin/login`
2. Go to **AI Settings**
3. Make sure a Gemini API key is configured
4. Click **Test Connection** to verify it works
5. If you set the key via environment variable, restart the app:
   ```bash
   pm2 restart aifashion
   ```

### Uploads Not Working

Make sure the uploads directory exists and is writable:

```bash
mkdir -p /var/www/aifashion/public/uploads
chmod 755 /var/www/aifashion/public/uploads
```

---

## Quick Reference

| What | Command |
|---|---|
| Start the app | `pm2 start ecosystem.config.cjs` |
| Stop the app | `pm2 stop aifashion` |
| Restart the app | `pm2 restart aifashion` |
| View logs | `pm2 logs aifashion` |
| Check status | `pm2 status` |
| Rebuild frontend | `npm run build` |
| Restart Nginx | `sudo systemctl restart nginx` |
| Renew SSL | `sudo certbot renew` |
| Check PostgreSQL | `sudo systemctl status postgresql` |
