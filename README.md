🎯 What We're Building

A real-time tab manager that lives in Chrome's side panel that lets you:
🔍 Search through all open tabs by title or URL
🖱️ Click any tab to focus on it
❌ Close tabs directly from the panel
🔄 See tab list update LIVE as you open, update, or close tabs

🏗️ Architecture

┌─────────────────────────────────────────────────────────────┐
│                         Chrome Browser                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────┐    ┌──────────────────────────┐  │
│  │     Side Panel        │    │      Background          │  │
│  │                      │    │      Script               │  │
│  │  ┌────────────────┐  │    │                          │  │
│  │  │ Search Input   │  │    │  Just enables side       │  │
│  │  └────────────────┘  │    │  panel on icon click     │  │
│  │                      │    │                          │  │
│  │  ┌────────────────┐  │    └──────────────────────────┘  │
│  │  │ Tab 1: Google  │  │                                   │
│  │  │ Tab 2: GitHub  │  │    ┌──────────────────────────┐  │
│  │  │ Tab 3: YouTube │  │    │      Tabs API            │  │
│  │  └────────────────┘  │    │                          │  │
│  │                      │    │  • Read all tabs          │  │
│  │  Updates live via    │◄───│  • Listen to events       │  │
│  │  Tabs API events     │    │  • Activate/close tabs    │  │
│  └──────────────────────┘    └──────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘

📁 File Structure

tab-manager/
├── manifest.json
├── background.js
├── panel.html
├── panel.js
├── panel.css
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png