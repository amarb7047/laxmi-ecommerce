# 🚀 Laxmi Ecommerce — Vercel Deployment Guide
# 🚀 लक्ष्मी एकॉमर्स — Vercel पर डिप्लॉय करने की गाइड

---

## ⚡ Quick Summary / संक्षिप्त सारांश

| Item / विवरण | Value / मान |
|---|---|
| Platform / प्लेटफॉर्म | **Vercel** (Free / मुफ्त) |
| Project / प्रोजेक्ट | Laxmi Ecommerce (Next.js 16) |
| Admin Email / एडमिन ईमेल | `amarbiswas887@gmail.com` |
| Admin Password / एडमिन पासवर्ड | `Sumi@1998` |
| Custom Domain / कस्टम डोमेन | `hdhdshahsa.in` |

---

## 📋 Step 1: GitHub पर कोड अपलोड करें (Push Code to GitHub)

### English:
You need to upload your project code to GitHub first. Vercel will read your code from GitHub and deploy it automatically.

### हिंदी:
सबसे पहले अपना प्रोजेक्ट कोड GitHub पर अपलोड करना होगा। Vercel GitHub से कोड पढ़ेगा और अपने आप डिप्लॉय करेगा।

### Steps / कदम:

```bash
# 1. GitHub पर जाएं और नया रिपोजिटरी बनाएं
# Go to https://github.com/new
# Repository name: laxmi-ecommerce
# Keep it PRIVATE (recommended) / PRIVATE रखें (सुझावित)

# 2. अपने प्रोजेक्ट फोल्डर में जाएं
cd /home/z/my-project

# 3. Git initialize करें (अगर पहले से नहीं है)
git init

# 4. सभी फाइलें add करें
git add .

# 5. पहला commit करें
git commit -m "Initial commit - Laxmi Ecommerce"

# 6. GitHub से कनेक्ट करें (अपना username डालें)
git remote add origin https://github.com/YOUR-USERNAME/laxmi-ecommerce.git

# 7. कोड push करें
git branch -M main
git push -u origin main
```

### ⚠️ Important: `.gitignore` फाइल बनाएं / Create `.gitignore`

```gitignore
node_modules/
.next/
.env
*.db
*.db-journal
bun.lock
dev.log
server.log
```

**यह ज़रूरी है!** `.env` और database फाइलें GitHub पर नहीं जानी चाहिए।
**This is critical!** `.env` and database files should NOT go to GitHub.

---

## 📋 Step 2: Vercel पर Account बनाएं और Project Import करें

### English:
1. Go to [https://vercel.com/signup](https://vercel.com/signup)
2. Sign up with your **GitHub account** (easiest way)
3. After login, click **"Add New..." → "Project"**
4. You will see your GitHub repositories
5. Find **"laxmi-ecommerce"** and click **"Import"**

### हिंदी:
1. [https://vercel.com/signup](https://vercel.com/signup) पर जाएं
2. अपने **GitHub account** से Sign Up करें (सबसे आसान तरीका)
3. Login के बाद **"Add New..." → "Project"** पर क्लिक करें
4. आपकी GitHub repositories दिखेंगी
5. **"laxmi-ecommerce"** ढूंढें और **"Import"** पर क्लिक करें

---

## 📋 Step 3: Environment Variables सेट करें (Set Environment Variables)

### English:
Before clicking "Deploy", you MUST set the environment variables. These are secret keys your app needs to work.

### हिंदी:
"Deploy" पर क्लिक करने से पहले, आपको Environment Variables सेट करना ज़रूरी है। ये गुप्त कुंजियाँ हैं जो आपके ऐप को चलने के लिए चाहिए।

### On the Import page, find "Environment Variables" section:

| Variable Name / नाम | Value / मान | Explanation / विवरण |
|---|---|---|
| `DATABASE_URL` | (see Step 4 below) | Database connection / डेटाबेस कनेक्शन |
| `JWT_SECRET` | `laxmi-ecommerce-jwt-secret-2024` | Token encryption / टोकन एन्क्रिप्शन |
| `NEXTAUTH_SECRET` | `laxmi-nextauth-secret-2024` | Auth encryption / ऑथ एन्क्रिप्शन |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | App URL / ऐप URL |
| `CLOUDINARY_CLOUD_NAME` | (your cloud name) | Cloudinary config / क्लाउडिनरी कॉन्फिग |
| `CLOUDINARY_API_KEY` | (your API key) | Cloudinary key / क्लाउडिनरी की |
| `CLOUDINARY_API_SECRET` | (your API secret) | Cloudinary secret / क्लाउडिनरी सीक्रेट |

> 💡 **Tip / सुझाव:** एक-एक करके हर Variable add करें। Name डालें → Value डालें → "Add" पर क्लिक करें।

---

## 📋 Step 4: Database Setup — ⚠️ सबसे ज़रूरी स्टेप!

### English — The Problem:
Your project uses **SQLite** (file-based database). SQLite stores data in a `.db` file on the server's filesystem. **Vercel is serverless** — it has NO persistent filesystem. Every time a function runs, it gets a fresh filesystem. Your database file will be LOST on every deployment.

### हिंदी — समस्या:
आपका प्रोजेक्ट **SQLite** (फाइल-आधारित डेटाबेस) यूज़ करता है। SQLite डेटा एक `.db` फाइल में स्टोर करता है। **Vercel serverless है** — इसका कोई permanent filesystem नहीं है। हर बार जब function चलता है, नया filesystem मिलता है। आपकी database फाइल हर deployment पर **मिट जाएगी**।

### ✅ Solution: Use Turso (libSQL) — SQLite-Compatible Cloud Database

**Turso** is the BEST option because:
- It is **SQLite-compatible** (आपका Prisma code बस थोड़ा बदलना होगा)
- **Free tier**: 9GB storage, 1 billion reads/month — बहुत ज़्यादा है!
- Made for serverless / edge deployments
- यह **SQLite जैसा ही** है, बस cloud पर चलता है

#### Step 4a: Turso Account बनाएं (Create Turso Account)

```bash
# 1. Turso CLI install करें
curl -sSfL https://get.tur.so/install.sh | bash

# 2. Login करें
turso auth login

# 3. नया database बनाएं
turso db create laxmi-ecommerce

# 4. Database URL पाएं
turso db show laxmi-ecommerce --url

# 5. Auth token बनाएं
turso db tokens create laxmi-ecommerce
```

Your `DATABASE_URL` will look like:
```
libsql://laxmi-ecommerce-YOUR-ORG.turso.io?authToken=YOUR-TOKEN
```

#### Step 4b: Prisma Schema अपडेट करें (Update Prisma Schema)

Change your `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

> ✅ **Good news / अच्छी बात:** चूंकि Turso libSQL (SQLite-compatible) है, आपको `provider` बदलने की ज़रूरत नहीं! बस `DATABASE_URL` बदलना है।

> ⚠️ **Important:** Prisma + Turso के लिए `@prisma/adapter-libsql` और `@libsql/client` packages install करने होंगे:

```bash
npm install @prisma/adapter-libsql @libsql/client
```

Then update `src/lib/db.ts`:

```typescript
import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import { createClient } from '@libsql/client'

const libsql = createClient({
  url: process.env.DATABASE_URL!,
  authToken: process.env.DATABASE_AUTH_TOKEN!,
})

const adapter = new PrismaLibSQL(libsql)

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
```

And add this extra env var on Vercel:

| Variable Name | Value |
|---|---|
| `DATABASE_AUTH_TOKEN` | (the token from `turso db tokens create`) |

#### Step 4c: Database में Tables बनाएं (Create Tables)

```bash
# Prisma migrate चलाएं
npx prisma migrate dev --name init

# या push करें
npx prisma db push

# Seed data डालें (admin user + products)
npx prisma db seed
```

---

### 🔄 Alternative Databases (वैकल्पिक डेटाबेस)

अगर Turso नहीं चाहते तो ये options भी हैं:

| Database | Provider | Free Tier | Prisma Provider | Migration Effort |
|---|---|---|---|---|
| **Turso (libSQL)** | turso.tech | 9GB storage | `sqlite` | ⭐ Easiest — सबसे आसान |
| **PostgreSQL** | supabase.com | 500MB + 2 projects | `postgresql` | Medium — बीच का |
| **PostgreSQL** | neon.tech | 10GB storage | `postgresql` | Medium — बीच का |
| **MySQL** | planetcale.com | 1GB storage | `mysql` | Medium — बीच का |

> 💡 **हमारी सलाह / Our recommendation:** Turso यूज़ करें — सबसे कम changes चाहिए!

---

## 📋 Step 5: Deploy! / डिप्लॉय करें!

### English:
1. After setting all environment variables, click **"Deploy"**
2. Wait 2-5 minutes for the build to complete
3. You will see a green **"Congratulations!"** screen
4. Click on the deployment URL to see your live site!

### हिंदी:
1. सारी Environment Variables सेट करने के बाद, **"Deploy"** पर क्लिक करें
2. Build पूरा होने तक 2-5 मिनट इंतज़ार करें
3. हरा **"Congratulations!"** स्क्रीन दिखेगी
4. Deployment URL पर क्लिक करके अपनी live site देखें!

### 🔧 Build Settings (Usually Auto-Detected):

| Setting | Value |
|---|---|
| Framework Preset | **Next.js** (auto-detected) |
| Build Command | `next build` |
| Output Directory | `.next` |
| Install Command | `npm install` |

> ⚠️ **Note:** Remove `output: "standalone"` from `next.config.ts` before deploying to Vercel. Vercel handles the output format itself. Standalone mode is for Docker/VPS deployments.

---

## 📋 Step 6: Custom Domain Setup — `hdhdshahsa.in`

### English:
After your site is live on Vercel (e.g., `laxmi-ecommerce.vercel.app`), you can connect your custom domain.

### हिंदी:
जब आपकी site Vercel पर live हो जाए (जैसे `laxmi-ecommerce.vercel.app`), तो आप अपना custom domain कनेक्ट कर सकते हैं।

### Steps / कदम:

#### 6a. Vercel पर Domain Add करें (Add Domain on Vercel)

1. Vercel Dashboard → Your Project → **Settings** → **Domains**
2. Type: `hdhdshahsa.in` → Click **"Add"**
3. Also add: `www.hdhdshahsa.in` → Click **"Add"**
4. Vercel will show you DNS records to configure

#### 6b. DNS Records सेट करें (Set DNS Records)

अपने Domain Registrar (जहाँ से domain खरीदा, e.g., GoDaddy/Namecheap) के DNS settings में जाएं:

**For `hdhdshahsa.in` (Root Domain / मुख्य डोमेन):**

| Type | Name | Value |
|---|---|---|
| **A** | `@` | `76.76.21.21` |

**For `www.hdhdshahsa.in` (Subdomain / सबडोमेन):**

| Type | Name | Value |
|---|---|---|
| **CNAME** | `www` | `cname.vercel-dns.com` |

#### 6c. SSL Certificate / SSL प्रमाणपत्र

- Vercel **automatically** provides free SSL certificate
- कुछ भी करने की ज़रूरत नहीं!
- आपकी site `https://hdhdshahsa.in` पर चलेगी
- 5-10 मिनट में SSL activate हो जाता है

#### 6d. Verify / जांचें

```bash
# DNS propagate होने के बाद चेक करें
# Check after DNS propagation (can take up to 48 hours, usually 5-30 minutes)

# Open in browser:
https://hdhdshahsa.in
```

---

## 📋 Step 7: Admin Panel Access / एडमिन पैनल एक्सेस

### English:
Your admin panel is available at:

| URL | Purpose |
|---|---|
| `https://hdhdshahsa.in/admin/login` | Admin Login Page |
| `https://hdhdshahsa.in/admin` | Admin Dashboard |

**Admin Login Credentials / एडमिन लॉगिन:**

```
Email:    amarbiswas887@gmail.com
Password: Sumi@1998
```

> 🔒 **IMPORTANT / ज़रूरी:** After first login, please change the admin password immediately! / पहले login के बाद, तुरंत admin password बदल दें!

> ⚠️ **Note:** The admin user will be created when you run `prisma db seed`. If you skipped seeding, you need to create the admin user manually through the registration page and then update the role in the database.

---

## 📋 Step 8: Future Updates / भविष्य के अपडेट

### English:
Whenever you push new code to GitHub, Vercel will **automatically** redeploy your site. No manual work needed!

### हिंदी:
जब भी आप GitHub पर नया कोड push करेंगे, Vercel **अपने आप** आपकी site फिर से deploy करेगा। कोई manual काम नहीं!

```bash
# Code update करें
git add .
git commit -m "Updated products"
git push

# Vercel automatically deploy करेगा! 🎉
# Vercel will automatically deploy! 🎉
```

---

## 🆘 Troubleshooting / समस्या समाधान

### Build Failure / Build फेल होना

| Problem / समस्या | Solution / समाधान |
|---|---|
| `prisma generate` error | Add `"postinstall": "prisma generate"` in `package.json` scripts |
| TypeScript errors | Already handled by `ignoreBuildErrors: true` in next.config.ts |
| Module not found | Run `npm install` locally, then push package.json |
| Database connection error | Check DATABASE_URL env var on Vercel |
| 500 Internal Server Error | Check Vercel Function Logs (Deployments → Click → Logs) |

### How to check Vercel logs / Vercel logs कैसे देखें:

1. Vercel Dashboard → Your Project
2. Click on the latest **Deployment**
3. Click **"Function Logs"** or **"Runtime Logs"**
4. Error messages will appear here / Error messages यहाँ दिखेंगे

### Add postinstall script for Prisma:

In `package.json`, add this to scripts:

```json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

This ensures Prisma Client is generated during Vercel build.

---

## 📊 Vercel Free Tier Limits / वर्सेल फ्री टायर की सीमाएँ

| Resource | Free Limit | Is it enough? / काफ़ी है? |
|---|---|---|
| Bandwidth | 100 GB/month | ✅ Yes — बहुत काफ़ी |
| Serverless Function Executions | Unlimited | ✅ Yes |
| Build Time | 6000 minutes/month | ✅ Yes |
| Concurrent Builds | 1 | ✅ Enough for small team |
| Serverless Function Duration | 10 seconds | ⚠️ Might need optimization |
| Image Optimization | 1000 images/month | ⚠️ Use Cloudinary instead |

> 💡 For a small-medium e-commerce store, the free tier is MORE than enough!
> 💡 एक छोटे-मध्यम एकॉमर्स स्टोर के लिए, फ्री टायर काफ़ी से काफ़ी है!

---

## ✅ Deployment Checklist / डिप्लॉयमेंट चेकलिस्ट

- [ ] GitHub repository created / GitHub रिपोजिटरी बनाई
- [ ] Code pushed to GitHub / कोड GitHub पर push किया
- [ ] `.gitignore` includes `.env`, `node_modules`, `*.db` / `.gitignore` में सब शामिल
- [ ] Vercel account created with GitHub / Vercel account GitHub से बनाया
- [ ] Project imported on Vercel / Vercel पर project import किया
- [ ] Turso database created / Turso database बनाई
- [ ] All environment variables set / सारी Environment Variables सेट की
- [ ] `output: "standalone"` removed from next.config.ts / हटाया
- [ ] `postinstall` script added in package.json / जोड़ा
- [ ] Deployed successfully / सफलतापूर्वक डिप्लॉय किया
- [ ] Custom domain `hdhdshahsa.in` connected / Custom domain कनेक्ट किया
- [ ] DNS records configured / DNS records सेट किए
- [ ] Admin login works / Admin login काम कर रहा है
- [ ] Products visible / Products दिख रहे हैं
- [ ] Cart & checkout working / Cart और checkout काम कर रहे हैं
- [ ] Admin password changed / Admin password बदला

---

**Made with ❤️ for Laxmi Ecommerce**
