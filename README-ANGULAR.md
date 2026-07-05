# Time Table Challenge - Angular Version

A Solo Leveling inspired 30 Days Challenge tracker built with **Angular Framework**. Track your daily habits with satisfying sound effects and visual feedback.

## ✨ Features

- **Modern Angular Architecture** - Clean, maintainable TypeScript code
- **Smart Sound System** - Plays sounds when you complete tasks
  - Loading sound when app starts
  - Completion sound each time you check a task  
  - Level-up celebration sound when all daily tasks are done
- **30-Day Challenge Tracker** - Build habits day by day
- **Progress Visualization** - Daily XP bar and category progress
- **Responsive Design** - Works on desktop and mobile
- **Persistent Storage** - Your progress is saved in localStorage

## 🎵 Sound System

The app now uses a cleaned-up Angular sound service:

- **Boot Sound** - Plays once when page finishes loading
- **Check Sound** - Plays when you click a task to mark it complete
- **Uncheck Sound** - Plays when you uncheck a task
- **Level Up Sound** - 2-chime celebration when all tasks done
- **Sound Toggle** - Mute/unmute with the speaker icon (🔊/🔇)

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup

1. **Navigate to project directory**
   ```bash
   cd "c:\XAMPP\htdocs\Time Table"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Add the audio file**
   - Place `sl-system.mp3` in the project root directory
   - This is the sound file that plays for all audio effects

4. **Start development server**
   ```bash
   npm start
   ```

5. **Open in browser**
   - Navigate to `http://localhost:4200`
   - Click "ACCEPT" to begin the challenge

## 🏗️ Project Structure

```
Time Table/
├── src/
│   ├── app.component.ts          # Main component (Angular)
│   ├── app.component.html        # Template with Angular directives
│   ├── app.component.css         # Component styles
│   ├── app.module.ts             # Angular module
│   ├── audio.service.ts          # Audio engine service
│   ├── challenge.service.ts      # Business logic service
│   ├── main.ts                   # Angular bootstrap
│   ├── index.html                # HTML entry point
│   └── style.css                 # Global styles
├── package.json                  # Dependencies
├── angular.json                  # Angular CLI config
├── tsconfig.json                 # TypeScript config
├── sl-system.mp3                 # Sound file (required)
└── README.md                     # This file
```

## 🎮 How to Use

1. **Accept the Quest** - Click "ACCEPT" to start
2. **Complete Tasks** - Click any task to check it off (sound plays!)
3. **Track Progress** - Watch your daily XP bar fill up
4. **Level Up** - Complete all tasks to see level-up animation
5. **Navigate Days** - Use arrow keys or click day pills to switch days
6. **Toggle Sound** - Click the speaker icon (🔊) to mute/unmute

## 🔧 Architecture

### Services

**AudioService** (`audio.service.ts`)
- Manages Web Audio API initialization
- Loads and decodes MP3 file
- Plays sound effects with volume and duration control

**ChallengeService** (`challenge.service.ts`)
- Manages challenge state and localStorage
- Handles task checking/unchecking
- Provides category and day statistics
- Integrates audio playback logic

### Component

**AppComponent** (`app.component.ts`)
- Manages UI state and user interactions
- Displays overlays (boot, quest, level-up)
- Renders task cards and progress bars
- Uses OnPush change detection for performance

## 🎨 Customization

### Change Tasks
Edit the `DEFAULT_CATEGORIES` in `challenge.service.ts` to add/modify daily tasks.

### Customize Sound
Replace `sl-system.mp3` with your own audio file. The app will:
- Play full sound on page load
- Play first 0.45s (bright ding) on task check
- Play first 0.25s quieter on task uncheck
- Play full sound twice with offset on level-up

### Modify Colors
Edit CSS variables in `style.css`:
```css
:root {
  --blue-neon: #00d4ff;
  --purple-neon: #7b2fff;
  --gold: #ffd700;
  /* ... more colors */
}
```

## 📱 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Requires Web Audio API support

## 🐛 Troubleshooting

**Sound not playing?**
- Check if `sl-system.mp3` exists in project root
- Ensure browser allows audio playback
- Try clicking unmute (🔇 → 🔊) button

**Progress not saving?**
- Check if localStorage is enabled in browser
- Try clearing browser cache
- Check browser console for errors

**App not loading?**
- Ensure Angular dev server is running (`npm start`)
- Check console for compilation errors
- Try hard-refresh (Ctrl+Shift+R)

## 📝 Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

## 📄 License

Personal project - Solo Leveling inspired challenge tracker

## 💡 Tips

- Press **Arrow Keys** (← →) to navigate between days
- All progress is saved automatically to localStorage
- You can reset any day using the reset button
- Edit task categories through the settings panel
- Try completing all tasks in one day to see the celebration!

---

**Good luck with your 30-day challenge!** 🚀⚔️
