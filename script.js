// Password Generator Functionality

// DOM Element References
const passbox = document.getElementById('passbox');
const lengthSlider = document.getElementById('lengthSlider');
const lengthVal = document.getElementById('lengthVal');
const uppercaseCheckbox = document.getElementById('uppercase');
const lowercaseCheckbox = document.getElementById('lowercase');
const numbersCheckbox = document.getElementById('numbers');
const symbolsCheckbox = document.getElementById('symbols');
const genBtn = document.getElementById('genBtn');

// Character Pool Definitions
const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

/**
 * Returns an unbiased, cryptographically secure random integer in the range [0, max).
 * Uses window.crypto.getRandomValues().
 */
function getSecureRandomInt(max) {
    if (max <= 0) return 0;
    const array = new Uint32Array(1);
    const maxValid = Math.floor(0xFFFFFFFF / max) * max;
    let randomVal;
    do {
        window.crypto.getRandomValues(array);
        randomVal = array[0];
    } while (randomVal >= maxValid);
    return randomVal % max;
}

/**
 * Updates displayed length when slider moves.
 */
function syncLengthDisplay() {
    lengthVal.textContent = lengthSlider.value;
}

// Initial sync of slider display
syncLengthDisplay();

// Event listener for live slider movement
lengthSlider.addEventListener('input', syncLengthDisplay);

/**
 * Generates a secure random password based on user-selected criteria.
 */
function generatePassword() {
    // Collect active character sets
    const selectedSets = [];
    if (uppercaseCheckbox.checked) selectedSets.push(UPPERCASE_CHARS);
    if (lowercaseCheckbox.checked) selectedSets.push(LOWERCASE_CHARS);
    if (numbersCheckbox.checked) selectedSets.push(NUMBER_CHARS);
    if (symbolsCheckbox.checked) selectedSets.push(SYMBOL_CHARS);

    // Validation: At least one option must be selected
    if (selectedSets.length === 0) {
        passbox.value = '';
        passbox.placeholder = '⚠️ Select at least 1 option!';
        passbox.style.color = '#ff6b6b';
        return;
    }

    // Reset styles if previously errored
    passbox.style.color = '#000';

    // Parse and clamp password length safely
    let targetLength = parseInt(lengthSlider.value, 10);
    if (isNaN(targetLength) || targetLength < 4) targetLength = 4;
    if (targetLength > 30) targetLength = 30;

    const passwordChars = [];

    // Step 1: Guarantee representation of each selected character category
    selectedSets.forEach(set => {
        const randomIndex = getSecureRandomInt(set.length);
        passwordChars.push(set[randomIndex]);
    });

    // Step 2: Combine all selected character pools
    const combinedPool = selectedSets.join('');

    // Step 3: Fill remaining length with random characters from combined pool
    while (passwordChars.length < targetLength) {
        const randomIndex = getSecureRandomInt(combinedPool.length);
        passwordChars.push(combinedPool[randomIndex]);
    }

    // If initial guaranteed chars exceeded target length (e.g. slider set small), trim array
    if (passwordChars.length > targetLength) {
        passwordChars.length = targetLength;
    }

    // Step 4: Securely shuffle character array using Fisher-Yates algorithm
    for (let i = passwordChars.length - 1; i > 0; i--) {
        const j = getSecureRandomInt(i + 1);
        const temp = passwordChars[i];
        passwordChars[i] = passwordChars[j];
        passwordChars[j] = temp;
    }

    // Display password in output field
    passbox.value = passwordChars.join('');
}

// Generate password on button click
genBtn.addEventListener('click', generatePassword);

// Implement copy functionality when clicking on password field or input container
const inputbox = document.querySelector('.inputbox');

function copyToClipboard() {
    if (!passbox.value || passbox.value.startsWith('⚠️')) return;
    
    navigator.clipboard.writeText(passbox.value).then(() => {
        const originalValue = passbox.value;
        passbox.value = 'Copied to Clipboard! ✓';
        passbox.style.color = '#2e7d32';
        
        setTimeout(() => {
            passbox.value = originalValue;
            passbox.style.color = '#000';
        }, 1500);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
    });
}

passbox.addEventListener('click', copyToClipboard);
if (inputbox) {
    inputbox.addEventListener('click', copyToClipboard);
    inputbox.style.cursor = 'pointer';
    inputbox.title = 'Click to copy password';
}

// Make passbox clickable to copy
passbox.style.cursor = 'pointer';
passbox.title = 'Click to copy password';

// Generate an initial password on page load
generatePassword();
