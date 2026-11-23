# Star Rail Planner - Quick Start Guide

## 🚀 Project Overview

A Honkai: Star Rail themed time planning app built with React Native + Expo 50.

**Features:**
- 📅 Calendar (Day/Week/Month views)
- 📋 Timeline view with search/filter
- ⏰ Push notifications (4 Android channels)
- 🍅 Focus mode (Pomodoro, Deep Work, Custom)
- 🎨 17 Character themes with 7 Path colors
- 🏆 Achievement system (18 achievements)
- 📊 Statistics & progress tracking
- 💾 Local SQLite database + JSON backup
- 🔊 Audio system (music, SFX, haptics)
- ♿ Accessibility (reduce motion, high contrast, font scaling)

---

## 📦 Installation

```bash
# 1. Navigate to project
cd C:\Users\a0953\OneDrive\桌面\測試用\檔案\star-rail-planner

# 2. Install dependencies
npm install

# 3. (Optional) Download Star Rail Atlas assets
npm run download-assets

# 4. Start development server
npm start
# or
npx expo start
```

---

## 📱 Running on Device

### Android
```bash
# Development build
npm run android

# Preview APK (for testing)
npm run build:preview

# Production AAB (for Play Store)
npm run build:production
```

### iOS (macOS only)
```bash
npm run ios
```

### Web
```bash
npm run web
```

---

## 🎨 Asset Integration

### From GitHub (star-rail-atlas)
```bash
npm run download-assets
```
This downloads character portraits, light cones, path icons, relic icons, and UI elements.

### From Local Folder
Copy your materials from `C:\Users\a0953\OneDrive\桌面\測試用` to:
```
assets/
├── images/
│   ├── characters/     # 17 character portraits
│   ├── lightcones/     # 7 light cone arts
│   ├── paths/          # 7 path icons
│   ├── relics/         # 15 relic set icons
│   └── ui/             # UI decorative elements
├── sounds/
│   ├── ui/             # Button, toggle, success, error sounds
│   ├── notifications/  # Notification sounds (5 types)
│   └── music/          # Focus/break ambient music
└── fonts/
    ├── HarmonyOS_Sans_SC_Bold.ttf
    ├── HarmonyOS_Sans_SC_Medium.ttf
    ├── HarmonyOS_Sans_SC_Regular.ttf
    └── JetBrains_Mono_Regular.ttf
```

See each subdirectory's `README.md` for exact filenames needed.

---

## 🔧 Configuration

### Key Config Files
| File | Purpose |
|------|---------|
| `app.config.ts` | Expo/EAS config (app name, icons, permissions) |
| `eas.json` | Build profiles (development, preview, production) |
| `tailwind.config.js` | Star Rail theme (colors, fonts, animations) |
| `metro.config.js` | Path aliases, SVG support |
| `babel.config.js` | NativeWind, Reanimated, module resolver |

### Environment Variables
Create `.env` for API keys (if needed):
```env
EXPO_PUBLIC_API_URL=your-api-url
```

---

## 📁 Project Structure

```
star-rail-planner/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # 5 main tabs
│   ├── event/             # Event CRUD
│   ├── settings/          # 10 settings screens
│   ├── focus/             # Focus session
│   ├── achievements.tsx   # Achievements
│   └── statistics.tsx     # Statistics
├── src/
│   ├── components/
│   │   ├── ui/           # 13 base components
│   │   ├── calendar/     # 7 calendar components
│   │   └── providers/    # Theme, Notifications
│   ├── stores/           # Zustand (eventStore, uiStore)
│   ├── services/         # Database, Notifications, Audio
│   ├── utils/            # Date, Validation
│   ├── types/            # TypeScript types
│   ├── constants/        # Path colors, Characters, etc.
│   └── hooks/            # useCalendar
├── assets/               # Images, sounds, fonts
├── scripts/              # Asset downloader
└── config files          # See above
```

---

## 🧪 Testing Checklist

Before building for release:

- [ ] Fresh install on physical Android device
- [ ] All 5 tabs navigate correctly
- [ ] Event CRUD works end-to-end
- [ ] Recurring events generate correctly
- [ ] Notifications fire at correct times (test with 1-min reminders)
- [ ] Focus session audio plays
- [ ] Theme switching persists
- [ ] Character selection changes UI accents
- [ ] Data export/import roundtrip
- [ ] Landscape mode (tablet)
- [ ] Offline mode (SQLite local only)

---

## 🏗️ EAS Build

```bash
# Login to Expo
npx eas login

# Configure project (first time)
npx eas build:configure

# Build preview APK
npm run build:preview

# Build production AAB
npm run build:production

# Submit to Play Store
eas submit --platform android --profile production
```

---

## 📝 Notes

### Existing Materials
The user has materials at `C:\Users\a0953\OneDrive\桌面\測試用` - copy these to `assets/` following the structure above.

### GitHub Assets
The download script fetches from https://github.com/Nwflower/star-rail-atlas - verify file names match the README.md in each asset directory.

### Fonts
HarmonyOS Sans SC is recommended for authentic Star Rail feel. Download from Huawei Developer site.

### Sounds
Sound files need to be created/sourced separately. The app gracefully falls back to system sounds.

---

## 🐛 Troubleshooting

### Metro bundler issues
```bash
npx expo start -c  # Clear cache
```

### NativeWind not applying
- Check `babel.config.js` has `nativewind/babel` plugin
- Check `global.css` is imported in `app/_layout.tsx`
- Restart Metro with `-c` flag

### SQLite errors
- Ensure `expo-sqlite` plugin is in `app.config.ts`
- Check database migrations in `src/services/database.ts`

### Notifications not working
- Verify permissions in device settings
- Check `expo-notifications` plugin config
- Test with `npm run build:preview` (not Expo Go)

---

## 📄 License

This is a fan-made application. All Star Rail assets © HoYoverse.
App code: MIT License (or your preferred license).

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Open Pull Request

---

**Built with ❤️ for Trailblazers**  
「願此行，終抵群星。」