// ===== INITIALIZATION =====
const COMMON_PASSWORDS = ['password', '123456', 'password123', 'admin', 'letmein', '123123', 'qwerty', 'abc123', 'monkey', 'dragon'];

// DOM Elements
const passwordInput = document.getElementById('password-input');
const toggleBtn = document.getElementById('toggle-visibility');
const strengthBar = document.getElementById('strength-bar');
const strengthScore = document.getElementById('strength-score');
const strengthCategory = document.getElementById('strength-category');
const breachStatus = document.getElementById('breach-status');
const checkBreachBtn = document.getElementById('check-breach-btn');
const charCount = document.getElementById('char-count');
const entropyScore = document.getElementById('entropy-score');
const infoIcon = document.getElementById('info-icon');
const tooltip = document.getElementById('tooltip');
const themeBtn = document.getElementById('theme-btn');
const soundBtn = document.getElementById('sound-btn');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const generateBtn = document.getElementById('generate-btn');
const generateNewBtn = document.getElementById('generate-new-btn');
const exportBtn = document.getElementById('export-btn');
const copyBtn = document.getElementById('copy-btn');
const generatedPasswordInput = document.getElementById('generated-password');
const genLength = document.getElementById('gen-length');
const lengthDisplay = document.getElementById('length-display');
const genUppercase = document.getElementById('gen-uppercase');
const genLowercase = document.getElementById('gen-lowercase');
const genNumbers = document.getElementById('gen-numbers');
const genSpecial = document.getElementById('gen-special');
const smartTips = document.getElementById('smart-tips');
const historyList = document.getElementById('history-list');
const checkItems = {
    length: document.getElementById('check-length'),
    uppercase: document.getElementById('check-uppercase'),
    lowercase: document.getElementById('check-lowercase'),
    number: document.getElementById('check-number'),
    special: document.getElementById('check-special')
};
const patternItems = {
    sequential: document.getElementById('pattern-sequential'),
    repeated: document.getElementById('pattern-repeated'),
    common: document.getElementById('pattern-common')
};
const meters = {
    length: document.getElementById('length-meter'),
    complexity: document.getElementById('complexity-meter'),
    pattern: document.getElementById('pattern-meter')
};
const notificationSound = document.getElementById('notification-sound');

// State
let soundEnabled = true;
let currentTheme = localStorage.getItem('theme') || 'light';

// ===== THEME MANAGEMENT =====
function initTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon();
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon();
    playSound();
}

function updateThemeIcon() {
    themeBtn.textContent = currentTheme === 'light' ? '🌙' : '☀️';
}

// ===== SOUND MANAGEMENT =====
function toggleSound() {
    soundEnabled = !soundEnabled;
    soundBtn.classList.toggle('active');
    localStorage.setItem('soundEnabled', soundEnabled);
    playSound();
}

function playSound() {
    if (soundEnabled && notificationSound) {
        notificationSound.currentTime = 0;
        notificationSound.play().catch(() => {});
    }
}

// ===== ENTROPY CALCULATION =====
function calculateEntropy(password) {
    let charsetSize = 0;
    if (/[a-z]/.test(password)) charsetSize += 26;
    if (/[A-Z]/.test(password)) charsetSize += 26;
    if (/[0-9]/.test(password)) charsetSize += 10;
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) charsetSize += 32;

    const entropy = password.length * Math.log2(charsetSize || 1);
    return Math.round(entropy);
}

// ===== PATTERN DETECTION =====
function detectPatterns(password) {
    const patterns = {
        sequential: false,
        repeated: false,
        common: false
    };

    // Check for sequential characters
    for (let i = 0; i < password.length - 2; i++) {
        const char1 = password.charCodeAt(i);
        const char2 = password.charCodeAt(i + 1);
        const char3 = password.charCodeAt(i + 2);
        if (char2 === char1 + 1 && char3 === char2 + 1) {
            patterns.sequential = true;
            break;
        }
    }

    // Check for repeated characters
    for (let i = 0; i < password.length - 2; i++) {
        if (password[i] === password[i + 1] && password[i + 1] === password[i + 2]) {
            patterns.repeated = true;
            break;
        }
    }

    // Check for common passwords
    const lowerPassword = password.toLowerCase();
    if (COMMON_PASSWORDS.some(common => lowerPassword.includes(common))) {
        patterns.common = true;
    }

    return patterns;
}

// ===== STRENGTH CALCULATION =====
function calculateStrength(password) {
    let score = 0;

    if (password.length < 8) {
        score += 0;
    } else if (password.length <= 11) {
        score += 15;
    } else if (password.length <= 15) {
        score += 22;
    } else {
        score += 30;
    }

    if (/[A-Z]/.test(password)) score += 17.5;
    if (/[a-z]/.test(password)) score += 17.5;
    if (/[0-9]/.test(password)) score += 17.5;
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) score += 17.5;

    let category;
    if (score <= 25) category = "Weak";
    else if (score <= 50) category = "Medium";
    else if (score <= 75) category = "Strong";
    else category = "Very Strong";

    return { score: Math.round(score), category };
}

// ===== SMART TIPS GENERATION =====
function generateSmartTips(password, strength, patterns) {
    const tips = [];

    if (password.length < 12) {
        tips.push('💡 Try using at least 12 characters for better security');
    }
    if (!/ [A-Z]/.test(password)) {
        tips.push('💡 Add uppercase letters (A-Z) for more complexity');
    }
    if (!/ [a-z]/.test(password)) {
        tips.push('💡 Add lowercase letters (a-z) to strengthen the password');
    }
    if (!/[0-9]/.test(password)) {
        tips.push('💡 Include numbers (0-9) to improve strength');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        tips.push('💡 Use special characters (!@#$%^&*) for maximum security');
    }
    if (patterns.sequential) {
        tips.push('⚠️ Avoid sequential characters (like abc or 123)');
    }
    if (patterns.repeated) {
        tips.push('⚠️ Avoid repeating characters (like aaa or 111)');
    }
    if (patterns.common) {
        tips.push('⚠️ This password contains common words - make it more unique');
    }

    return tips.slice(0, 3);
}

// ===== UI UPDATE FUNCTIONS =====
function updateChecklist(password) {
    checkItems.length.classList.toggle('checked', password.length >= 8);
    checkItems.length.textContent = `${password.length >= 8 ? '☑' : '☐'} Min 8 chars`;

    checkItems.uppercase.classList.toggle('checked', /[A-Z]/.test(password));
    checkItems.uppercase.textContent = `${/[A-Z]/.test(password) ? '☑' : '☐'} Uppercase (A-Z)`;

    checkItems.lowercase.classList.toggle('checked', /[a-z]/.test(password));
    checkItems.lowercase.textContent = `${/[a-z]/.test(password) ? '☑' : '☐'} Lowercase (a-z)`;

    checkItems.number.classList.toggle('checked', /[0-9]/.test(password));
    checkItems.number.textContent = `${/[0-9]/.test(password) ? '☑' : '☐'} Numbers (0-9)`;

    checkItems.special.classList.toggle('checked', /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password));
    checkItems.special.textContent = `${/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password) ? '☑' : '☐'} Special (!@#$)`;
}

function updatePatterns(patterns) {
    patternItems.sequential.className = `pattern ${patterns.sequential ? 'error' : 'success'}`;
    patternItems.sequential.textContent = `${patterns.sequential ? '✗' : '✓'} ${patterns.sequential ? 'Has' : 'No'} sequential chars`;

    patternItems.repeated.className = `pattern ${patterns.repeated ? 'error' : 'success'}`;
    patternItems.repeated.textContent = `${patterns.repeated ? '✗' : '✓'} ${patterns.repeated ? 'Has' : 'No'} repeated chars`;

    patternItems.common.className = `pattern ${patterns.common ? 'error' : 'success'}`;
    patternItems.common.textContent = `${patterns.common ? '✗' : '✓'} ${patterns.common ? 'Uses' : 'Avoids'} common words`;
}

function updateSmartTips(tips) {
    smartTips.innerHTML = tips.length > 0
        ? tips.map(tip => `<p class="tip">${tip}</p>`).join('')
        : '<p class="tip-placeholder">✓ Password looks great!</p>';
}

function updateStrengthBar(score, category) {
    strengthBar.style.width = `${score}%`;
    strengthBar.className = `strength-bar-fill ${category.toLowerCase().replace(' ', '-')}`;
    strengthScore.textContent = `${score}/100`;
    strengthCategory.textContent = `(${category})`;
    strengthScore.style.color = getColorForCategory(category);
}

function getColorForCategory(category) {
    const colors = {
        'Weak': '#ef4444',
        'Medium': '#f59e0b',
        'Strong': '#06b6d4',
        'Very Strong': '#10b981'
    };
    return colors[category] || '#6366f1';
}

function updateMeters(password, patterns) {
    const lengthMeter = password.length / 16;
    const complexityMeter = (
        (/[A-Z]/.test(password) ? 0.25 : 0) +
        (/[a-z]/.test(password) ? 0.25 : 0) +
        (/[0-9]/.test(password) ? 0.25 : 0) +
        (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password) ? 0.25 : 0)
    );
    const patternMeter = (
        (!patterns.sequential ? 0.33 : 0) +
        (!patterns.repeated ? 0.33 : 0) +
        (!patterns.common ? 0.34 : 0)
    );

    meters.length.style.setProperty('--width', `${Math.min(lengthMeter * 100, 100)}%`);
    meters.complexity.style.setProperty('--width', `${complexityMeter * 100}%`);
    meters.pattern.style.setProperty('--width', `${patternMeter * 100}%`);
}

// ===== PASSWORD GENERATOR =====
function generatePassword() {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let chars = '';
    if (genUppercase.checked) chars += uppercase;
    if (genLowercase.checked) chars += lowercase;
    if (genNumbers.checked) chars += numbers;
    if (genSpecial.checked) chars += special;

    if (chars === '') {
        alert('Select at least one character type');
        return;
    }

    const length = parseInt(genLength.value);
    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    generatedPasswordInput.value = password;
    playSound();
}

// ===== COPY TO CLIPBOARD =====
function copyToClipboard() {
    if (generatedPasswordInput.value) {
        navigator.clipboard.writeText(generatedPasswordInput.value).then(() => {
            copyBtn.textContent = '✓';
            setTimeout(() => { copyBtn.textContent = '📋'; }, 1500);
            playSound();
        });
    }
}

// ===== PASSWORD HISTORY =====
function addToHistory(password, strength, breach) {
    let history = JSON.parse(localStorage.getItem('passwordHistory')) || [];
    history.unshift({
        password: password.substring(0, 10) + '...',
        strength: strength.category,
        breach: breach || 'Not checked',
        timestamp: new Date().toLocaleTimeString()
    });
    history = history.slice(0, 10);
    localStorage.setItem('passwordHistory', JSON.stringify(history));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const history = JSON.parse(localStorage.getItem('passwordHistory')) || [];
    historyList.innerHTML = history.length === 0
        ? '<p class="empty-message">No history yet. Check a password to see it here!</p>'
        : history.map(item => `
            <div class="history-item">
                <span>${item.password}</span>
                <span class="history-item-strength">${item.strength}</span>
                <span class="history-item-breach ${item.breach.toLowerCase()}">${item.breach}</span>
            </div>
        `).join('');
}

// ===== EXPORT REPORT =====
function exportReport() {
    const password = passwordInput.value;
    if (!password) {
        alert('Please enter a password first');
        return;
    }

    const strength = calculateStrength(password);
    const entropy = calculateEntropy(password);
    const patterns = detectPatterns(password);

    const report = `
PASSWORD STRENGTH ANALYZER REPORT
==================================
Generated: ${new Date().toLocaleString()}

PASSWORD ANALYSIS:
- Length: ${password.length} characters
- Strength Score: ${strength.score}/100 (${strength.category})
- Entropy: ${entropy} bits
- Character Complexity: ${
        [/[A-Z]/.test(password) ? 'Uppercase' : '',
         /[a-z]/.test(password) ? 'Lowercase' : '',
         /[0-9]/.test(password) ? 'Numbers' : '',
         /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password) ? 'Symbols' : '']
            .filter(x => x).join(', ')
    }

PATTERN ANALYSIS:
- Sequential Characters: ${patterns.sequential ? 'Detected' : 'None'}
- Repeated Characters: ${patterns.repeated ? 'Detected' : 'None'}
- Common Words: ${patterns.common ? 'Detected' : 'None'}

RECOMMENDATIONS:
${generateSmartTips(password, strength, patterns).map(tip => `- ${tip}`).join('\n')}

==================================
Note: This report contains sensitive information. Keep it secure.
    `;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `password-report-${Date.now()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    playSound();
}

// ===== BREACH CHECK =====
async function checkBreachWithRetry(password, attempt = 1) {
    checkBreachBtn.disabled = true;
    checkBreachBtn.classList.add('loading');
    breachStatus.textContent = attempt > 1 ? 'Still checking...' : 'Checking...';

    try {
        const response = await fetch('/api/check-breach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });

        const data = await response.json();

        if (data.status === "safe") {
            breachStatus.innerHTML = '<span class="status-text safe">✓ Safe - Not found in breaches</span>';
            addToHistory(password, calculateStrength(password), 'Safe');
            playSound();
        } else if (data.status === "compromised") {
            const count = data.occurrences.toLocaleString();
            breachStatus.innerHTML = `<span class="status-text compromised">⚠ Compromised - Found in ${count} breaches<br>Do not use this password. Choose a different one immediately.</span>`;
            addToHistory(password, calculateStrength(password), 'Compromised');
            playSound();
        } else if (data.error && data.retry && attempt < 3) {
            const delay = Math.pow(2, attempt) * 1000;
            setTimeout(() => checkBreachWithRetry(password, attempt + 1), delay);
            return;
        } else {
            breachStatus.innerHTML = `<span class="status-text error">✗ ${data.error || 'Service temporarily unavailable'}</span>`;
        }
    } catch (error) {
        if (attempt < 3) {
            const delay = Math.pow(2, attempt) * 1000;
            setTimeout(() => checkBreachWithRetry(password, attempt + 1), delay);
            return;
        } else {
            breachStatus.innerHTML = '<span class="status-text error">✗ Unable to connect. Check your internet connection.</span>';
        }
    } finally {
        if (attempt >= 3 || !breachStatus.textContent.includes('Checking')) {
            checkBreachBtn.disabled = false;
            checkBreachBtn.classList.remove('loading');
            checkBreachBtn.textContent = '🔍 Check Again';
        }
    }
}

// ===== EVENT LISTENERS =====
passwordInput.addEventListener('input', () => {
    const password = passwordInput.value;
    const strength = calculateStrength(password);
    const patterns = detectPatterns(password);
    const entropy = calculateEntropy(password);
    const tips = generateSmartTips(password, strength, patterns);

    charCount.textContent = password.length;
    entropyScore.textContent = entropy;
    updateChecklist(password);
    updatePatterns(patterns);
    updateStrengthBar(strength.score, strength.category);
    updateMeters(password, patterns);
    updateSmartTips(tips);

    checkBreachBtn.disabled = password.length === 0;
    breachStatus.textContent = 'Not checked yet';
});

toggleBtn.addEventListener('click', () => {
    passwordInput.type = passwordInput.type === 'password' ? 'text' : 'password';
    toggleBtn.textContent = passwordInput.type === 'password' ? '👁' : '👁‍🗨';
});

checkBreachBtn.addEventListener('click', () => {
    const password = passwordInput.value;
    if (!password) {
        breachStatus.innerHTML = '<span class="status-text error">✗ Please enter a password to check</span>';
        return;
    }
    checkBreachWithRetry(password, 1);
});

infoIcon.addEventListener('mouseenter', () => tooltip.classList.add('visible'));
infoIcon.addEventListener('mouseleave', () => tooltip.classList.remove('visible'));

themeBtn.addEventListener('click', toggleTheme);
soundBtn.addEventListener('click', toggleSound);
clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Clear all history?')) {
        localStorage.removeItem('passwordHistory');
        updateHistoryDisplay();
        playSound();
    }
});

generateNewBtn.addEventListener('click', generatePassword);
copyBtn.addEventListener('click', copyToClipboard);
exportBtn.addEventListener('click', exportReport);
generateBtn.addEventListener('click', generatePassword);

genLength.addEventListener('input', () => {
    lengthDisplay.textContent = genLength.value;
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'g') {
        e.preventDefault();
        generatePassword();
    }
    if (e.key === 'Enter' && document.activeElement === passwordInput) {
        if (!checkBreachBtn.disabled) checkBreachBtn.click();
    }
});

// ===== INITIALIZATION =====
initTheme();
soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
if (soundEnabled) soundBtn.classList.add('active');
updateHistoryDisplay();
