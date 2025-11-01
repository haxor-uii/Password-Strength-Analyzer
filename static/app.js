// DOM Element References
const passwordInput = document.getElementById('password-input');
const toggleBtn = document.getElementById('toggle-visibility');
const strengthBar = document.getElementById('strength-bar');
const strengthScore = document.getElementById('strength-score');
const strengthCategory = document.getElementById('strength-category');
const breachStatus = document.getElementById('breach-status');
const checkBreachBtn = document.getElementById('check-breach-btn');
const checkLength = document.getElementById('check-length');
const checkUppercase = document.getElementById('check-uppercase');
const checkLowercase = document.getElementById('check-lowercase');
const checkNumber = document.getElementById('check-number');
const checkSpecial = document.getElementById('check-special');
const infoIcon = document.getElementById('info-icon');
const tooltip = document.getElementById('tooltip');

// Function: Calculate password strength
function calculateStrength(password) {
    let score = 0;

    // Check length
    if (password.length < 8) {
        score += 0;
    } else if (password.length >= 8 && password.length <= 11) {
        score += 15;
    } else if (password.length >= 12 && password.length <= 15) {
        score += 22;
    } else if (password.length >= 16) {
        score += 30;
    }

    // Check uppercase
    if (/[A-Z]/.test(password)) {
        score += 17.5;
    }

    // Check lowercase
    if (/[a-z]/.test(password)) {
        score += 17.5;
    }

    // Check numbers
    if (/[0-9]/.test(password)) {
        score += 17.5;
    }

    // Check special characters
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        score += 17.5;
    }

    // Determine category
    let category;
    if (score >= 0 && score <= 25) {
        category = "Weak";
    } else if (score >= 26 && score <= 50) {
        category = "Medium";
    } else if (score >= 51 && score <= 75) {
        category = "Strong";
    } else if (score >= 76 && score <= 100) {
        category = "Very Strong";
    }

    return { score, category };
}

// Function: Update checklist visual states
function updateChecklist(password) {
    // Check length
    if (password.length >= 8) {
        checkLength.classList.add('checked');
        checkLength.textContent = '☑ Minimum 8 characters';
    } else {
        checkLength.classList.remove('checked');
        checkLength.textContent = '☐ Minimum 8 characters';
    }

    // Check uppercase
    if (/[A-Z]/.test(password)) {
        checkUppercase.classList.add('checked');
        checkUppercase.textContent = '☑ Contains uppercase letter';
    } else {
        checkUppercase.classList.remove('checked');
        checkUppercase.textContent = '☐ Contains uppercase letter';
    }

    // Check lowercase
    if (/[a-z]/.test(password)) {
        checkLowercase.classList.add('checked');
        checkLowercase.textContent = '☑ Contains lowercase letter';
    } else {
        checkLowercase.classList.remove('checked');
        checkLowercase.textContent = '☐ Contains lowercase letter';
    }

    // Check number
    if (/[0-9]/.test(password)) {
        checkNumber.classList.add('checked');
        checkNumber.textContent = '☑ Contains number';
    } else {
        checkNumber.classList.remove('checked');
        checkNumber.textContent = '☐ Contains number';
    }

    // Check special
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        checkSpecial.classList.add('checked');
        checkSpecial.textContent = '☑ Contains special character';
    } else {
        checkSpecial.classList.remove('checked');
        checkSpecial.textContent = '☐ Contains special character';
    }
}

// Function: Update strength bar
function updateStrengthBar(score, category) {
    // Set width
    strengthBar.style.width = `${score}%`;

    // Remove all category classes
    strengthBar.classList.remove('weak', 'medium', 'strong', 'very-strong');

    // Add appropriate class
    if (category === "Weak") {
        strengthBar.classList.add('weak');
    } else if (category === "Medium") {
        strengthBar.classList.add('medium');
    } else if (category === "Strong") {
        strengthBar.classList.add('strong');
    } else if (category === "Very Strong") {
        strengthBar.classList.add('very-strong');
    }

    // Update score display
    strengthScore.textContent = `${score}/100`;
    strengthCategory.textContent = `(${category})`;

    // Apply color to score
    if (score >= 0 && score <= 25) {
        strengthScore.style.color = '#e74c3c';
    } else if (score >= 26 && score <= 50) {
        strengthScore.style.color = '#f39c12';
    } else if (score >= 51 && score <= 75) {
        strengthScore.style.color = '#f1c40f';
    } else if (score >= 76 && score <= 100) {
        strengthScore.style.color = '#27ae60';
    }
}

// Function: Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Function: Check breach with retry
async function checkBreachWithRetry(password, attempt = 1) {
    // Set button to loading state
    checkBreachBtn.disabled = true;
    checkBreachBtn.textContent = "Checking...";
    checkBreachBtn.classList.add('loading');

    if (attempt > 1) {
        breachStatus.innerHTML = "Still checking...";
    }

    try {
        const response = await fetch('/api/check-breach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });

        const data = await response.json();

        // Handle success responses
        if (data.status === "safe") {
            breachStatus.innerHTML = '<span class="safe">✓ Safe - Not found in breaches</span>';
        } else if (data.status === "compromised") {
            const formattedCount = formatNumber(data.occurrences);
            breachStatus.innerHTML = `<span class="compromised">⚠ Compromised - Found in ${formattedCount} breaches<br>Do not use this password. Choose a different one immediately.</span>`;
        } else if (data.error && data.retry) {
            // Handle retry scenarios
            if (attempt < 3) {
                const delay = Math.pow(2, attempt) * 1000; // 2, 4 seconds
                setTimeout(() => {
                    checkBreachWithRetry(password, attempt + 1);
                }, delay);
                return; // Don't re-enable button yet
            } else {
                breachStatus.innerHTML = '<span class="error">✗ Service temporarily unavailable. Please try again later.</span>';
            }
        } else if (data.error) {
            breachStatus.innerHTML = `<span class="error">✗ ${data.error}</span>`;
        }
    } catch (error) {
        // Handle network errors
        if (attempt < 3) {
            const delay = Math.pow(2, attempt) * 1000;
            setTimeout(() => {
                checkBreachWithRetry(password, attempt + 1);
            }, delay);
            return; // Don't re-enable button yet
        } else {
            breachStatus.innerHTML = '<span class="error">✗ Unable to connect. Check your internet connection.</span>';
        }
    } finally {
        // Only re-enable if this is the final attempt or successful
        if (attempt >= 3 || breachStatus.innerHTML.includes('Safe') || breachStatus.innerHTML.includes('Compromised')) {
            checkBreachBtn.disabled = false;
            checkBreachBtn.textContent = "Check Again";
            checkBreachBtn.classList.remove('loading');
        }
    }
}

// Event Listener: Password input
passwordInput.addEventListener('input', () => {
    const password = passwordInput.value;

    // Calculate and update strength
    const result = calculateStrength(password);
    updateChecklist(password);
    updateStrengthBar(result.score, result.category);

    // Enable/disable breach check button
    if (password.length > 0) {
        checkBreachBtn.disabled = false;
    } else {
        checkBreachBtn.disabled = true;
    }

    // Reset breach status
    breachStatus.textContent = "Not checked yet";
});

// Event Listener: Toggle password visibility
toggleBtn.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.textContent = '👁‍🗨';
    } else {
        passwordInput.type = 'password';
        toggleBtn.textContent = '👁';
    }
});

// Event Listener: Check for breaches button
checkBreachBtn.addEventListener('click', () => {
    const password = passwordInput.value;

    if (!password || password === '') {
        breachStatus.innerHTML = '<span class="error">✗ Please enter a password to check</span>';
        return;
    }

    checkBreachWithRetry(password, 1);
});

// Event Listener: Info icon hover (show tooltip)
infoIcon.addEventListener('mouseenter', () => {
    tooltip.classList.add('visible');
});

// Event Listener: Info icon mouse leave (hide tooltip)
infoIcon.addEventListener('mouseleave', () => {
    tooltip.classList.remove('visible');
});
