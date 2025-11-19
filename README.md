# Win94 - Web OS Simulation

Win94 is a fully client-side, web-based operating system simulation inspired by Windows 95/98 era UX.  
Open `index.html` in a browser to boot into the OS.

## Features

- Boot screen with animated progress bar
- Teal-era desktop with:
  - Retro wallpaper
  - Desktop icons to launch apps
- Taskbar:
  - Start button with branded Start menu
  - Live clock
  - Task buttons for each open window (focus / minimize / restore)
- Window manager:
  - Click to focus (raises z-index and activates taskbar button)
  - Drag by title bar within desktop bounds
  - Minimize, maximize/restore, and close buttons
  - One main window instance per app (re-focus if already open)
- Core apps:
  - Explorer
    - Toolbar + address bar
    - Simple items that launch other apps on double-click
  - Notepad
    - Editable text area
    - Status bar showing "Ln / Col"
  - Paint
    - Color palette
    - Pixel-style drawing on a canvas
    - Clear button
  - Web Browser (sandboxed)
    - URL bar and "Go" button
    - Renders a safe, internal info page (no external navigation for security)
  - Settings
    - Wallpaper selector (teal, midnight, sunset, blue)
    - System sound toggle (visual only)
- Shutdown:
  - Start menu "Shut Down..." opens a confirmation dialog
  - Confirm resets to boot screen and clears windows

## Running

- No build tools required.
- Open in any modern browser:

```bash
cd win94
# On many systems:
python -m http.server 8080
# then open http://localhost:8080/
```

Or simply open `index.html` directly from disk (file://); using a local server is recommended.

## Code Overview

- [`index.html`](index.html)  
  - Defines boot screen, desktop, taskbar, start menu, shutdown overlay, and container for windows.
- [`styles.css`](styles.css)  
  - Retro 90s window chrome: gradients, beveled borders, taskbar, start menu, icons, app layouts.
- [`os.js`](os.js)  
  - Boot sequence logic
  - Clock
  - Window management (create/focus/drag/minimize/maximize/close)
  - Taskbar + Start menu behavior
  - Implementations for Explorer, Notepad, Paint, Browser, Settings
  - Wallpaper handling and shutdown flow

## Notes

- Everything runs entirely in the browser; there is no backend.
- The design aims to be faithful in spirit to Win9x while remaining lightweight and framework-free.
- This can serve as a base for adding more apps (e.g., Minesweeper, Solitaire, Command Prompt) by extending the `apps` map in `os.js`.