# 🥗 NutriBot — AI Healthy Meal Planner (MERN + MySQL + Groq)

A full-stack AI-powered healthy eating chatbot. Users enter their age, weight, height, goal weight, and activity level — the app computes their calorie target using the Mifflin-St Jeor formula, then the AI builds personalized meal plans exclusively from your 60-meal MySQL database.

---

## 🏗️ Project Structure

```
meal-planner/
├── backend/
│   ├── server.js               ← Express entry point
│   ├── db.js                   ← MySQL connection pool (mysql2)
│   ├── schema.sql              ← Run once in phpMyAdmin to create DB + seed 60 meals
│   ├── .env.example            ← Copy to .env and fill in values
│   ├── middleware/
│   │   └── auth.js             ← JWT verification + user lookup from MySQL
│   └── routes/
│       ├── auth.js             ← Register / login
│       ├── user.js             ← Profile save + nutrition calculator
│       ├── meals.js            ← Meal CRUD (reads/writes MySQL meals table)
│       └── chat.js             ← Groq AI chat engine + chat_history table
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── context/AuthContext.js
        └── pages/
            ├── AuthPage.js + .css
            ├── ProfilePage.js + .css
            └── ChatPage.js + .css
```

---

## 🚀 Setup (Step by Step)

### 1. Get a FREE Groq API Key

1. Go to **https://console.groq.com** — sign up (free, no credit card)
2. Navigate to **API Keys** → Create a key
3. Copy your key — it starts with `gsk_...`
4. Free tier gives you **14,400 requests/day** — more than enough
5. Model used: **llama3-70b-8192** (powerful and fast)

---

### 2. Set Up the Database in phpMyAdmin

1. Open **http://localhost/phpmyadmin** in your browser
2. Click the **SQL** tab at the top
3. Open `backend/schema.sql`, copy the entire contents, paste it into the SQL box
4. Click **Go**

That's it — this single step creates the `nutribot` database, all 3 tables (`users`, `meals`, `chat_history`), and seeds all 60 meals automatically.

> **Tables created:**
> - `users` — stores accounts + profile (age, weight, height, goal, etc.)
> - `meals` — your 60 meal database with full nutrition info
> - `chat_history` — every user's conversation stored per-user

---

### 3. Backend Setup

```bash
cd backend

# Copy and edit the env file
cp .env.example .env
```

Edit `.env` with your values:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=          # leave blank if phpMyAdmin has no password
DB_NAME=nutribot

JWT_SECRET=any-long-random-string-here
GROQ_API_KEY=gsk_your_key_here
PORT=5000
```

```bash
# Install dependencies (uses mysql2, not mongoose)
npm install

# Start the server
npm run dev
```

You should see:
```
✅ MySQL connected (phpMyAdmin ready)
🚀 Server running on port 5000
```

---

### 4. Frontend Setup

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## 🗄️ Database Schema Overview

```sql
users (
  id, name, email, password,
  age, weight, height, gender,
  activity_level, goal_weight, goal_type,
  created_at, updated_at
)

meals (
  id, name, name_ar, category,
  calories, protein, carbs, fat, fiber,
  ingredients, preparation, tags, image_url,
  is_active, created_at
)

chat_history (
  id, user_id, role, content, created_at
)
```

All tables are visible and editable directly inside phpMyAdmin.

---

## 🤖 How the AI Works

1. **User fills profile** → age, weight, height, gender, activity level, goal weight
2. **Backend calculates** (Mifflin-St Jeor formula):
   - BMR — calories burned at complete rest
   - TDEE — actual daily burn with activity multiplier
   - Target calories — TDEE minus 500 (lose) or plus 300 (gain)
   - Estimated weeks to goal — at 0.5 kg/week pace
3. **AI receives per request:**
   - Full list of all active meals from the `meals` MySQL table
   - User's calorie target and profile
   - Last 10 messages from `chat_history` for conversation context
4. **AI outputs:**
   - Personalized daily or weekly meal plans
   - Meals chosen **only** from your database
   - Clear format: 🌅 BREAKFAST / 🌞 LUNCH / 🌙 DINNER / 📊 TOTAL
   - Smart 2-meal or 3-meal decision based on calorie target

---

## ➕ Adding or Editing Meals

**Option A — phpMyAdmin (easiest):**
Open phpMyAdmin → select `nutribot` database → click `meals` table → click **Insert** to add a row or **Edit** on any row.

**Option B — Via API:**
```bash
curl -X POST http://localhost:5000/api/meals \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Custom Meal",
    "category": "lunch",
    "calories": 400,
    "protein": 30,
    "carbs": 35,
    "fat": 12,
    "fiber": 5,
    "ingredients": ["chicken", "rice", "veggies"],
    "tags": ["high-protein"]
  }'
```

**Option C — Edit schema.sql:**
Add your meals to the `INSERT IGNORE INTO meals` block at the bottom of `schema.sql`, then re-run it in phpMyAdmin.

---

## 📱 Features

| Feature | Description |
|---|---|
| 🔐 Auth | JWT-based register / login |
| 📊 Profile | Age, weight, height, gender, activity level, goal |
| 🧮 Calculator | BMR + TDEE + target calories (Mifflin-St Jeor) |
| 🗄️ MySQL | All data stored in phpMyAdmin-managed MySQL database |
| 🤖 AI Chat | Groq Llama 3 70B — only picks from your 60 meals |
| 🍽️ Smart Meals | 2 or 3 meals per day decided by AI based on calories |
| 📅 Weekly Plans | Ask the bot for a full 7-day plan |
| 💬 History | Last 10 messages kept for AI context (stored in MySQL) |
| 🗑️ Clear Chat | Reset conversation anytime |
| 📱 Responsive | Works on mobile |

---

## 🆓 Free Tier Limits

| Service | Free Tier |
|---|---|
| **Groq** | 14,400 requests/day, 6,000 tokens/min |
| **MySQL / phpMyAdmin** | Local — completely free, no limits |
| **Vercel** (deploy frontend) | 100 GB bandwidth/month |
| **Railway** (deploy backend + MySQL) | $5 credit/month (covers small apps) |

---

## 🌐 Deployment (Optional)

**Frontend → Vercel:**
```bash
npm i -g vercel
cd frontend && vercel
```

**Backend + MySQL → Railway:**
1. Push project to GitHub
2. Go to railway.app → New Project → connect your repo
3. Add a **MySQL** plugin inside Railway (it gives you connection credentials)
4. Set environment variables in the Railway dashboard (same as your `.env`)
5. Deploy — Railway auto-detects Node and runs `npm start`

---

## 🔧 Customization Tips

- **Change AI model:** In `routes/chat.js` swap `'llama3-70b-8192'` for `'mixtral-8x7b-32768'` or `'gemma-7b-it'`
- **Add meal images:** The `image_url` column already exists in the `meals` table — just add URLs via phpMyAdmin
- **Arabic meal names:** The `name_ar` column is ready in the `meals` table — fill it in phpMyAdmin
- **View all chats:** Open phpMyAdmin → `chat_history` table to browse every user conversation
- **Manage users:** Open phpMyAdmin → `users` table to see/edit accounts and profiles
- **Add meal ratings:** Add a `ratings` table in phpMyAdmin and extend the API to collect feedback