/**
 * CalcPulse — Modern Calculator & Portal
 * Comprehensive application logic handling Authentication,
 * High-Precision Calculator Engine, History Tape, Keyboard Shortcuts,
 * and Theme Switching.
 */

(() => {
  'use strict';

  /* =========================================================
     1. STORAGE & STATE MANAGEMENT
     ========================================================= */
  const STORAGE_KEYS = {
    USERS: 'calcpulse_users',
    CURRENT_USER: 'calcpulse_current_user',
    THEME: 'calcpulse_theme',
    HISTORY_PREFIX: 'calcpulse_history_'
  };

  // Seed default demo user if not present
  const seedDefaultUser = () => {
    const existing = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!existing) {
      const defaultUsers = [
        {
          id: 'user_demo',
          name: 'Demo Explorer',
          email: 'demo@calc.com',
          password: 'password123',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
    }
  };
  seedDefaultUser();

  const getUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    } catch {
      return [];
    }
  };

  const saveUsers = (users) => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  };

  const getCurrentUser = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
    } catch {
      return null;
    }
  };

  const setCurrentUser = (user) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  };

  /* =========================================================
     2. AUDIO FEEDBACK (Tactile Click Effect via Web Audio API)
     ========================================================= */
  let audioCtx = null;
  const playClickSound = (freq = 600, duration = 0.02) => {
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      if (!audioCtx) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio autoplay restrictions or unsupported
    }
  };

  /* =========================================================
     3. TOAST NOTIFICATIONS
     ========================================================= */
  const toastContainer = document.getElementById('toastContainer');
  const showToast = (message, type = 'info', duration = 3000) => {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '⚠️';

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  /* =========================================================
     4. THEME SWITCHER
     ========================================================= */
  const initTheme = () => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  };

  const toggleTheme = () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, nextTheme);
    playClickSound(800, 0.03);
  };

  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });
  initTheme();

  /* =========================================================
     5. VIEW SWITCHING & AUTH CONTROLLER
     ========================================================= */
  const authSection = document.getElementById('authSection');
  const calculatorSection = document.getElementById('calculatorSection');

  // Auth Tabs
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginFormPanel = document.getElementById('loginFormPanel');
  const registerFormPanel = document.getElementById('registerFormPanel');

  // Forms & Inputs
  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginEmailError = document.getElementById('loginEmailError');
  const loginPasswordError = document.getElementById('loginPasswordError');
  const quickDemoBtn = document.getElementById('quickDemoBtn');

  const registerForm = document.getElementById('registerForm');
  const regName = document.getElementById('regName');
  const regEmail = document.getElementById('regEmail');
  const regPassword = document.getElementById('regPassword');
  const regConfirmPassword = document.getElementById('regConfirmPassword');
  const regNameError = document.getElementById('regNameError');
  const regEmailError = document.getElementById('regEmailError');
  const regPasswordError = document.getElementById('regPasswordError');
  const regConfirmPasswordError = document.getElementById('regConfirmPasswordError');

  // User Profile Displays in Calculator
  const userGreetingName = document.getElementById('userGreetingName');
  const userEmailTag = document.getElementById('userEmailTag');
  const userAvatarChar = document.getElementById('userAvatarChar');
  const logoutBtn = document.getElementById('logoutBtn');

  const switchView = (viewName) => {
    if (viewName === 'calculator') {
      authSection.classList.remove('active-view');
      authSection.style.display = 'none';
      calculatorSection.style.display = 'block';
      setTimeout(() => calculatorSection.classList.add('active-view'), 20);
      updateUserProfileDisplay();
      renderHistory();
    } else {
      calculatorSection.classList.remove('active-view');
      calculatorSection.style.display = 'none';
      authSection.style.display = 'block';
      setTimeout(() => authSection.classList.add('active-view'), 20);
    }
  };

  const updateUserProfileDisplay = () => {
    const user = getCurrentUser();
    if (user) {
      userGreetingName.textContent = user.name || 'Explorer';
      userEmailTag.textContent = user.email || '';
      userAvatarChar.textContent = (user.name || user.email || 'U')[0].toUpperCase();
    }
  };

  // Auth Tab Switch Handlers
  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabRegister.classList.remove('active');
    tabRegister.setAttribute('aria-selected', 'false');

    loginFormPanel.classList.add('active');
    registerFormPanel.classList.remove('active');
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabRegister.setAttribute('aria-selected', 'true');
    tabLogin.classList.remove('active');
    tabLogin.setAttribute('aria-selected', 'false');

    registerFormPanel.classList.add('active');
    loginFormPanel.classList.remove('active');
  });

  // Toggle Password Visibility
  document.querySelectorAll('.toggle-password-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const targetInput = document.getElementById(targetId);
      if (targetInput) {
        const isPassword = targetInput.type === 'password';
        targetInput.type = isPassword ? 'text' : 'password';
        btn.style.opacity = isPassword ? '1' : '0.6';
      }
    });
  });

  // Quick Demo Account Button
  quickDemoBtn.addEventListener('click', () => {
    loginEmail.value = 'demo@calc.com';
    loginPassword.value = 'password123';
    loginEmailError.textContent = '';
    loginPasswordError.textContent = '';
    showToast('Demo credentials filled!', 'info', 2000);
  });

  // Helper validation functions
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Login Form Submission
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginEmailError.textContent = '';
    loginPasswordError.textContent = '';

    const emailOrUser = loginEmail.value.trim();
    const password = loginPassword.value;

    let hasError = false;
    if (!emailOrUser) {
      loginEmailError.textContent = 'Please enter your email or username';
      loginEmail.classList.add('input-error');
      hasError = true;
    } else {
      loginEmail.classList.remove('input-error');
    }

    if (!password) {
      loginPasswordError.textContent = 'Please enter your password';
      loginPassword.classList.add('input-error');
      hasError = true;
    } else {
      loginPassword.classList.remove('input-error');
    }

    if (hasError) return;

    const users = getUsers();
    const foundUser = users.find(u => 
      (u.email.toLowerCase() === emailOrUser.toLowerCase() || u.name.toLowerCase() === emailOrUser.toLowerCase()) && 
      u.password === password
    );

    if (foundUser) {
      setCurrentUser(foundUser);
      showToast(`Welcome back, ${foundUser.name}!`, 'success');
      loginForm.reset();
      switchView('calculator');
    } else {
      loginPasswordError.textContent = 'Invalid email/username or password.';
      loginPassword.classList.add('input-error');
      showToast('Authentication failed. Check your credentials.', 'error');
    }
  });

  // Register Form Submission
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    regNameError.textContent = '';
    regEmailError.textContent = '';
    regPasswordError.textContent = '';
    regConfirmPasswordError.textContent = '';

    const name = regName.value.trim();
    const email = regEmail.value.trim();
    const password = regPassword.value;
    const confirmPassword = regConfirmPassword.value;

    let hasError = false;

    if (!name) {
      regNameError.textContent = 'Please enter your full name.';
      regName.classList.add('input-error');
      hasError = true;
    } else {
      regName.classList.remove('input-error');
    }

    if (!email) {
      regEmailError.textContent = 'Please enter an email address.';
      regEmail.classList.add('input-error');
      hasError = true;
    } else if (!validateEmail(email)) {
      regEmailError.textContent = 'Please enter a valid email format.';
      regEmail.classList.add('input-error');
      hasError = true;
    } else {
      regEmail.classList.remove('input-error');
    }

    if (!password) {
      regPasswordError.textContent = 'Please choose a password.';
      regPassword.classList.add('input-error');
      hasError = true;
    } else if (password.length < 6) {
      regPasswordError.textContent = 'Password must be at least 6 characters.';
      regPassword.classList.add('input-error');
      hasError = true;
    } else {
      regPassword.classList.remove('input-error');
    }

    if (password !== confirmPassword) {
      regConfirmPasswordError.textContent = 'Passwords do not match.';
      regConfirmPassword.classList.add('input-error');
      hasError = true;
    } else {
      regConfirmPassword.classList.remove('input-error');
    }

    if (hasError) return;

    const users = getUsers();
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      regEmailError.textContent = 'An account with this email already exists.';
      regEmail.classList.add('input-error');
      showToast('Account already exists! Try logging in.', 'error');
      return;
    }

    const newUser = {
      id: 'user_' + Date.now(),
      name,
      email,
      password,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    showToast(`Account created! Welcome, ${newUser.name}.`, 'success');
    registerForm.reset();
    switchView('calculator');
  });

  // Logout Handler
  logoutBtn.addEventListener('click', () => {
    setCurrentUser(null);
    showToast('Logged out successfully.', 'info');
    calculator.clearAll();
    switchView('auth');
  });

  /* =========================================================
     6. CALCULATOR ENGINE
     ========================================================= */
  class Calculator {
    constructor(displayElement, previewElement) {
      this.displayElement = displayElement;
      this.previewElement = previewElement;
      this.clearAll();
    }

    clearAll() {
      this.currentOperand = '0';
      this.previousOperand = '';
      this.operation = undefined;
      this.isResultShown = false;
      this.updateDisplay();
    }

    deleteLast() {
      if (this.isResultShown) {
        this.clearAll();
        return;
      }
      if (this.currentOperand.length === 1 || this.currentOperand === 'Error') {
        this.currentOperand = '0';
      } else {
        this.currentOperand = this.currentOperand.slice(0, -1);
      }
      this.updateDisplay();
    }

    appendNumber(number) {
      if (this.isResultShown) {
        this.currentOperand = number.toString();
        this.isResultShown = false;
        this.updateDisplay();
        return;
      }

      if (this.currentOperand === '0' && number !== '.') {
        this.currentOperand = number.toString();
      } else {
        // Prevent typing beyond reasonable limit
        if (this.currentOperand.length >= 16) return;
        this.currentOperand += number.toString();
      }
      this.updateDisplay();
    }

    appendDecimal() {
      if (this.isResultShown) {
        this.currentOperand = '0.';
        this.isResultShown = false;
        this.updateDisplay();
        return;
      }
      if (this.currentOperand.includes('.')) return;
      this.currentOperand += '.';
      this.updateDisplay();
    }

    chooseOperation(operation) {
      if (this.currentOperand === 'Error') return;

      if (this.currentOperand === '' && this.previousOperand !== '') {
        // Change operation if user clicks another operator consecutively
        this.operation = operation;
        this.updateDisplay();
        return;
      }

      if (this.previousOperand !== '') {
        this.compute();
      }

      this.operation = operation;
      this.previousOperand = this.currentOperand;
      this.currentOperand = '';
      this.isResultShown = false;
      this.updateDisplay();
    }

    applyPercentage() {
      if (this.currentOperand === 'Error') return;
      const current = parseFloat(this.currentOperand);
      if (isNaN(current)) return;

      let result;
      if (this.previousOperand && this.operation) {
        const prev = parseFloat(this.previousOperand);
        // Percentage relative to previous operand for +/- operations
        if (this.operation === '+' || this.operation === '−') {
          result = (prev * current) / 100;
        } else {
          result = current / 100;
        }
      } else {
        result = current / 100;
      }

      this.currentOperand = this.formatNumber(result);
      this.updateDisplay();
    }

    compute() {
      if (this.operation === undefined || this.previousOperand === '' || this.currentOperand === '') {
        return;
      }

      const prev = parseFloat(this.previousOperand);
      const current = parseFloat(this.currentOperand);

      if (isNaN(prev) || isNaN(current)) return;

      let computation;
      switch (this.operation) {
        case '+':
          computation = prev + current;
          break;
        case '−':
        case '-':
          computation = prev - current;
          break;
        case '×':
        case '*':
          computation = prev * current;
          break;
        case '÷':
        case '/':
          if (current === 0) {
            this.currentOperand = 'Error';
            this.previousOperand = '';
            this.operation = undefined;
            this.isResultShown = true;
            this.updateDisplay();
            showToast('Cannot divide by zero', 'error');
            return;
          }
          computation = prev / current;
          break;
        case '%':
          computation = (prev * current) / 100;
          break;
        default:
          return;
      }

      // Record to history
      const formattedResult = this.formatNumber(computation);
      const fullExpression = `${this.formatDisplayNumber(prev)} ${this.operation} ${this.formatDisplayNumber(current)}`;
      
      saveCalculationToHistory(fullExpression, formattedResult);

      this.currentOperand = formattedResult;
      this.previousOperand = '';
      this.operation = undefined;
      this.isResultShown = true;
      this.updateDisplay();
    }

    formatNumber(num) {
      if (typeof num === 'string') return num;
      // Handle floating point precision rounding (e.g. 0.1 + 0.2 = 0.3)
      const precisionRounded = parseFloat(num.toPrecision(12));
      return precisionRounded.toString();
    }

    formatDisplayNumber(num) {
      if (num === 'Error') return 'Error';
      const stringNumber = num.toString();
      const integerDigits = parseFloat(stringNumber.split('.')[0]);
      const decimalDigits = stringNumber.split('.')[1];
      let integerDisplay;
      
      if (isNaN(integerDigits)) {
        integerDisplay = '';
      } else {
        integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
      }

      if (decimalDigits != null) {
        return `${integerDisplay}.${decimalDigits}`;
      } else {
        return integerDisplay;
      }
    }

    updateDisplay() {
      if (this.currentOperand === 'Error') {
        this.displayElement.textContent = 'Error';
      } else if (this.currentOperand === '') {
        this.displayElement.textContent = '0';
      } else {
        this.displayElement.textContent = this.formatDisplayNumber(this.currentOperand);
      }

      if (this.operation != null && this.previousOperand !== '') {
        this.previewElement.textContent = `${this.formatDisplayNumber(this.previousOperand)} ${this.operation}`;
      } else {
        this.previewElement.textContent = '';
      }
    }

    injectExpression(expression, result) {
      this.previousOperand = '';
      this.operation = undefined;
      this.currentOperand = result.toString();
      this.isResultShown = true;
      this.previewElement.textContent = expression;
      this.displayElement.textContent = this.formatDisplayNumber(result);
    }
  }

  // Initialize Calculator instance
  const mainDisplay = document.getElementById('mainDisplay');
  const expressionPreview = document.getElementById('expressionPreview');
  const calculator = new Calculator(mainDisplay, expressionPreview);

  // Keypad Click Listeners
  document.querySelectorAll('.key-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      // Tactile sound effect
      playClickSound(550 + Math.random() * 50, 0.025);

      // Ripple Animation
      createRipple(e, button);

      const num = button.dataset.number;
      const op = button.dataset.operator;
      const action = button.dataset.action;

      if (num !== undefined) {
        calculator.appendNumber(num);
      } else if (op !== undefined) {
        if (op === '%') {
          calculator.applyPercentage();
        } else {
          calculator.chooseOperation(op);
        }
      } else if (action === 'decimal') {
        calculator.appendDecimal();
      } else if (action === 'all-clear') {
        calculator.clearAll();
      } else if (action === 'delete') {
        calculator.deleteLast();
      } else if (action === 'equals') {
        calculator.compute();
      }
    });
  });

  // Ripple visual effect function
  const createRipple = (event, element) => {
    const circle = document.createElement('span');
    const diameter = Math.max(element.clientWidth, element.clientHeight);
    const radius = diameter / 2;
    const rect = element.getBoundingClientRect();

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${(event.clientX || rect.left + radius) - rect.left - radius}px`;
    circle.style.top = `${(event.clientY || rect.top + radius) - rect.top - radius}px`;
    circle.classList.add('ripple');

    const ripple = element.getElementsByClassName('ripple')[0];
    if (ripple) ripple.remove();
    element.appendChild(circle);
  };

  /* =========================================================
     7. HISTORY TAPE MANAGEMENT
     ========================================================= */
  const historyList = document.getElementById('historyList');
  const emptyHistoryMsg = document.getElementById('emptyHistoryMsg');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const historyBadge = document.getElementById('historyBadge');
  const toggleHistoryBtn = document.getElementById('toggleHistoryBtn');
  const historySidebar = document.getElementById('historySidebar');

  const getUserHistoryKey = () => {
    const user = getCurrentUser();
    return user ? `${STORAGE_KEYS.HISTORY_PREFIX}${user.id}` : `${STORAGE_KEYS.HISTORY_PREFIX}guest`;
  };

  const getHistory = () => {
    try {
      return JSON.parse(localStorage.getItem(getUserHistoryKey())) || [];
    } catch {
      return [];
    }
  };

  const saveCalculationToHistory = (expression, result) => {
    const history = getHistory();
    const newItem = {
      id: 'calc_' + Date.now(),
      expression,
      result,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    history.unshift(newItem);
    if (history.length > 50) history.pop(); // Keep top 50
    localStorage.setItem(getUserHistoryKey(), JSON.stringify(history));
    renderHistory();
  };

  const renderHistory = () => {
    const history = getHistory();
    historyBadge.textContent = history.length;

    if (history.length === 0) {
      historyList.innerHTML = '';
      historyList.appendChild(emptyHistoryMsg);
      emptyHistoryMsg.style.display = 'flex';
      return;
    }

    emptyHistoryMsg.style.display = 'none';
    historyList.innerHTML = '';

    history.forEach(item => {
      const historyItemEl = document.createElement('div');
      historyItemEl.className = 'history-item';
      historyItemEl.title = 'Click to reload this calculation';
      historyItemEl.innerHTML = `
        <span class="history-time">${item.timestamp}</span>
        <div class="history-expr">${item.expression} =</div>
        <div class="history-res">${item.result}</div>
      `;

      historyItemEl.addEventListener('click', () => {
        calculator.injectExpression(item.expression, item.result);
        playClickSound(700, 0.03);
        showToast('Restored calculation to display', 'info', 1500);
      });

      historyList.appendChild(historyItemEl);
    });
  };

  clearHistoryBtn.addEventListener('click', () => {
    const history = getHistory();
    if (history.length === 0) return;
    localStorage.removeItem(getUserHistoryKey());
    renderHistory();
    showToast('Calculation history cleared.', 'info');
  });

  // Mobile History Drawer Toggle
  toggleHistoryBtn.addEventListener('click', () => {
    historySidebar.classList.toggle('mobile-visible');
    playClickSound(650, 0.02);
  });

  /* =========================================================
     8. COPY RESULT TO CLIPBOARD
     ========================================================= */
  const copyResultBtn = document.getElementById('copyResultBtn');
  copyResultBtn.addEventListener('click', () => {
    const textToCopy = mainDisplay.textContent;
    if (!textToCopy || textToCopy === 'Error') return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy)
        .then(() => showToast(`Copied ${textToCopy} to clipboard!`, 'success', 2000))
        .catch(() => fallbackCopy(textToCopy));
    } else {
      fallbackCopy(textToCopy);
    }
  });

  const fallbackCopy = (text) => {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast(`Copied ${text} to clipboard!`, 'success', 2000);
  };

  /* =========================================================
     9. KEYBOARD SHORTCUTS LISTENER
     ========================================================= */
  window.addEventListener('keydown', (e) => {
    // Only capture keyboard if on calculator screen and not typing into an input
    const isCalcActive = calculatorSection.classList.contains('active-view');
    const isInputElement = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
    if (!isCalcActive || isInputElement) return;

    if (e.key >= '0' && e.key <= '9') {
      highlightKey(`key${e.key}`);
      calculator.appendNumber(e.key);
      playClickSound(550, 0.02);
    } else if (e.key === '.') {
      highlightKey('keyDecimal');
      calculator.appendDecimal();
      playClickSound(550, 0.02);
    } else if (e.key === '+' || e.key === '-') {
      const op = e.key === '+' ? '+' : '−';
      highlightKey(e.key === '+' ? 'keyAdd' : 'keySubtract');
      calculator.chooseOperation(op);
      playClickSound(600, 0.02);
    } else if (e.key === '*') {
      highlightKey('keyMultiply');
      calculator.chooseOperation('×');
      playClickSound(600, 0.02);
    } else if (e.key === '/') {
      e.preventDefault(); // Prevent Firefox quick-find
      highlightKey('keyDivide');
      calculator.chooseOperation('÷');
      playClickSound(600, 0.02);
    } else if (e.key === '%') {
      highlightKey('keyPercent');
      calculator.applyPercentage();
      playClickSound(600, 0.02);
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      highlightKey('keyEquals');
      calculator.compute();
      playClickSound(700, 0.03);
    } else if (e.key === 'Backspace') {
      highlightKey('keyDEL');
      calculator.deleteLast();
      playClickSound(500, 0.02);
    } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
      highlightKey('keyAC');
      calculator.clearAll();
      playClickSound(450, 0.03);
    }
  });

  const highlightKey = (elementId) => {
    const btn = document.getElementById(elementId);
    if (btn) {
      btn.classList.add('key-active-sim');
      btn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        btn.style.transform = '';
        btn.classList.remove('key-active-sim');
      }, 120);
    }
  };

  /* =========================================================
     10. INITIALIZATION
     ========================================================= */
  const initApp = () => {
    const loggedInUser = getCurrentUser();
    if (loggedInUser) {
      switchView('calculator');
    } else {
      switchView('auth');
    }
  };

  initApp();

})();
