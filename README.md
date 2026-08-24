# CalcPulse — Modern Calculator Web Application

A clean, modern, and responsive web application featuring user authentication (Sign In & Register), high-precision calculation engine, history tape, theme switcher (Dark/Light mode), and full keyboard support.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## ✨ Features

- **🔐 Authentication Portal**:
  - Sign In & Register tabs.
  - Quick demo credentials button (`demo@calc.com` / `password123`).
  - Client-side validation with show/hide password toggles.
  - Persistent login sessions using `localStorage`.

- **🧮 Precision Calculator Engine**:
  - Numbers `0–9`, operators `+`, `−`, `×`, `÷`, `%`, decimal `.`, `AC`, and `DEL`.
  - Floating-point accuracy handling (e.g., `0.1 + 0.2 = 0.3`).
  - Dual-line display showing previous operation preview and current input.
  - Divide-by-zero protection.

- **📜 Calculation History Tape**:
  - Records every calculation with timestamps.
  - Interactive history: click any past calculation to restore it back to the display.
  - Option to clear history at any time.

- **🎨 Design & Aesthetics**:
  - Modern glassmorphism UI with ambient background glows.
  - Dark Mode and Light Mode theme toggle.
  - Tactile audio feedback (Web Audio API).
  - Responsive design for mobile, tablet, and desktop screens.

- **⌨️ Keyboard Shortcuts**:
  - `0-9`: Digits
  - `+`, `-`, `*`, `/`, `%`: Operators
  - `Enter` or `=`: Calculate
  - `Backspace`: DEL
  - `Escape` or `c`: AC
  - `.`: Decimal

---

## 🚀 Quick Start

### Option 1: Open Directly in Browser
Simply double-click `index.html` to run in any modern web browser.

### Option 2: Run with Local Server (PowerShell)
```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1
```
Open **[http://localhost:5500/](http://localhost:5500/)** in your browser.

---

## 📁 Project Structure

```
├── index.html       # Semantic HTML layout (Auth + Calculator)
├── styles.css       # Design system, themes & animations
├── app.js           # Core logic, math engine, and storage
├── server.ps1       # Native Windows PowerShell local web server
└── README.md        # Documentation
```