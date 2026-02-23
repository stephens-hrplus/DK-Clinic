# Quick Start: Deploy Secure AI Backend

## ⚡ Fast Track Deployment (10 minutes)

### Prerequisites
- Node.js installed
- Active Supabase project
- OpenAI API key

---

## Step-by-Step Commands

### 1. Install Supabase CLI
```powershell
npm install -g supabase
supabase login
```

### 2. Link Your Project
```powershell
# Get project ref from: https://supabase.com/dashboard/project/YOUR_PROJECT_REF
supabase link --project-ref YOUR_PROJECT_REF
```

### 3. Set OpenAI Secret (Server-Side)
```powershell
# IMPORTANT: This stores your key SECURELY on the server
supabase secrets set OPENAI_API_KEY=sk-proj-your-actual-key

# Optional model settings
supabase secrets set OPENAI_MODEL=gpt-4o
supabase secrets set OPENAI_MAX_TOKENS=4096
```

### 4. Deploy Edge Functions
```powershell
cd c:\Workspace\DKClinic

# Deploy both functions at once
supabase functions deploy openai-chat
supabase functions deploy generate-title

# Verify deployment
supabase functions list
```

### 5. Update .env (Remove Exposed Keys)
```powershell
# Open .env and REMOVE these lines:
# VITE_OPENAI_API_KEY=...
# VITE_OPENAI_MODEL=...
# VITE_OPENAI_MAX_TOKENS=...

# KEEP these lines:
# VITE_SUPABASE_URL=https://...supabase.co
# VITE_SUPABASE_ANON_KEY=...
# VITE_APP_MODE=production
# VITE_CHAT_ENABLED=true
```

### 6. Test It!
```powershell
npm run dev
```

Open http://localhost:5173 and try the chat!

---

## ✅ Verification

1. Open browser DevTools (F12) → Console tab
2. Send a chat message
3. Look for: `📤 Calling Edge Function: https://...supabase.co/functions/v1/openai-chat`
4. **SUCCESS!** No API key in browser code ✅

---

## 🐛 Quick Troubleshooting

**Chat not working?**
```powershell
# Check function logs
supabase functions logs openai-chat

# Common fixes:
supabase secrets set OPENAI_API_KEY=your_key  # Reset key
supabase functions deploy openai-chat         # Redeploy
```

**"Edge Functions not available"?**
- Check `VITE_SUPABASE_URL` in `.env`
- Make sure it's a real Supabase URL

---

## 📚 Full Documentation

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions.

---

## 🎉 What You Achieved

- ✅ API key moved from client to server
- ✅ 500KB smaller frontend bundle (optional: `npm uninstall openai`)
- ✅ Secure backend with Edge Functions
- ✅ Can add rate limiting/auth later
- ✅ Production-ready setup!
