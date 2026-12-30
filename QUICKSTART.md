## Project Baymax - Quick Start Guide

### 🚀 Initial Setup (One Time)

```bash
cd "New folder (11)"
npm install
```

### ⚙️ Configuration

1. **Get API Key**
   - Google Gemini: https://makersuite.google.com/app/apikey
   - OpenAI: https://platform.openai.com/api-keys

2. **Update .env file**
   ```
   VITE_WS_URL=http://localhost:3001
   LLM_API_KEY=your_key_here
   LLM_PROVIDER=google
   ```

### 🎯 Run the Application

**Option 1: Both services together (Recommended)**
```bash
npm run dev:all
```

**Option 2: Separate terminals**
```bash
# Terminal 1
npm run dev

# Terminal 2
npm run server
```

### ✅ Verify Setup

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Check browser console for errors
- Grant camera permission when prompted

### 📁 Key Files

- **Types**: `src/types/index.ts`
- **State Machine**: `src/store/careProtocol.ts`
- **Vision Hook**: `src/hooks/useVisionProvider.ts`
- **Backend Server**: `server/index.ts`
- **Main App**: `src/App.tsx`

### 🔧 Development Workflow

1. Edit `.tsx` files in `src/`
2. Vite automatically reloads (HMR)
3. Backend requires manual restart if modified
4. Check browser console for React errors
5. Check terminal for backend errors

### 📊 Testing the System

1. **Vision Processing**: Camera feed should appear on load
2. **Vitals**: Check right panel for real-time vital signs
3. **Emotions**: Different emotions should trigger alerts
4. **Chat**: Type message or click 🎤 to speak
5. **WebSocket**: Check browser DevTools Network tab

### 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Camera blocked | Browser permissions → allow camera |
| WebSocket failed | Ensure backend runs on port 3001 |
| Speech not working | Use Chrome/Chromium, check permissions |
| API errors | Verify API key, check rate limits |
| Build fails | Run `npm install` again |

### 📚 Architecture

```
User Input (Speech/Text)
    ↓
Frontend (React)
    ↓
WebSocket (Socket.io)
    ↓
Backend (Node.js/Express)
    ↓
LLM API (Gemini/OpenAI)
    ↓
AI Response
    ↓
Text-to-Speech
```

### 🎨 UI Components

- **VisionProvider**: Camera + scanning overlay
- **VitalsCard**: Health metrics display
- **BaymaxChat**: Conversation interface
- **VitalsChart**: Real-time trend charts
- **InterventionAlert**: Healthcare alerts
- **StatusBar**: System status

### 💡 Tips & Tricks

- **Faster builds**: Keep Vite running in separate terminal
- **Debug vitals**: Open browser console to see real-time data
- **Test emotions**: Different detected emotions trigger different interventions
- **WebGL**: TensorFlow.js uses GPU automatically
- **Mobile**: Project works on responsive screens

### 📞 Need Help?

1. Check README.md (detailed documentation)
2. Review browser console errors
3. Check backend logs in terminal
4. Verify .env configuration
5. Test with simple messages first

---

**Happy hacking! 🚀**
