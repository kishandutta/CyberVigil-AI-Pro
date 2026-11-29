const crypto = require('crypto');

/**
 * Top Breached & High-Predictability Passwords / Patterns
 * Curated list of most commonly exploited passwords worldwide
 */
const COMMON_BREACHED_PASSWORDS = new Set([
  'password', 'password1', 'password123', '123456', '12345678', '123456789',
  '12345', '1234567', '1234567890', 'qwerty', 'qwerty123', 'admin', 'admin123',
  'welcome', 'welcome1', 'welcome123', 'iloveyou', 'sunshine', 'princess',
  'football', 'monkey', 'dragon', 'master', 'shadow', 'superman', 'trustno1',
  'starwars', 'access', 'secret', 'pass1234', 'default', 'root', 'login',
  'letmein', 'mustang', 'michael', 'charlie', 'jordan', 'computer', 'system',
  'hunter2', 'killer', 'test123', 'demo123', 'cybervigil', 'security', 'cyber'
]);

/**
 * Common Word List for Diceware-Style Passphrase Generation
 */
const PASSPHRASE_WORDLIST = [
  'cipher', 'quantum', 'shield', 'sentinel', 'falcon', 'matrix', 'orbital',
  'crypto', 'glacier', 'phantom', 'aurora', 'beacon', 'nebula', 'vector',
  'citadel', 'titan', 'vertex', 'zenith', 'pulsar', 'vortex', 'cobalt',
  'granite', 'horizon', 'neutron', 'vanguard', 'apex', 'echo', 'frost',
  'ignite', 'kinetic', 'lunar', 'monarch', 'nexus', 'prism', 'radix',
  'solar', 'tundra', 'umbra', 'viper', 'warden', 'zephyr', 'bastion'
];

/**
 * Calculate Shannon Entropy of a password string
 * @param {string} str
 * @returns {number}
 */
function calculateShannonEntropy(str) {
  if (!str || str.length === 0) return 0;
  const len = str.length;
  const freq = {};
  for (let i = 0; i < len; i++) {
    const ch = str[i];
    freq[ch] = (freq[ch] || 0) + 1;
  }
  let entropy = 0;
  for (const ch in freq) {
    const p = freq[ch] / len;
    entropy -= p * Math.log2(p);
  }
  return parseFloat(entropy.toFixed(3));
}

/**
 * Calculate Pool-Based Combinatorial Entropy (Bits of Entropy)
 * Formula: E = L * log2(PoolSize) with penalty deductions for repeated/sequential chars
 * @param {string} str
 * @returns {object}
 */
function calculatePoolEntropy(str) {
  if (!str || str.length === 0) {
    return { bits: 0, charsetSize: 0, length: 0 };
  }

  let charsetSize = 0;
  const hasLower = /[a-z]/.test(str);
  const hasUpper = /[A-Z]/.test(str);
  const hasDigit = /[0-9]/.test(str);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(str);
  const hasSpace = /\s/.test(str);

  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 33;
  if (hasSpace) charsetSize += 1;

  if (charsetSize === 0) charsetSize = 1;

  // Theoretical entropy: L * log2(charsetSize)
  let rawBits = str.length * Math.log2(charsetSize);

  // Repetition penalty: reduce entropy for repeated characters
  const uniqueChars = new Set(str).size;
  const uniquenessRatio = uniqueChars / str.length;
  let effectiveBits = rawBits * Math.pow(uniquenessRatio, 0.4);

  // Sequential character penalty (e.g., abc, 123)
  const sequentialCount = detectSequences(str);
  if (sequentialCount > 0) {
    effectiveBits -= Math.min(sequentialCount * 4, effectiveBits * 0.35);
  }

  effectiveBits = Math.max(0, Math.round(effectiveBits * 10) / 10);

  return {
    bits: effectiveBits,
    rawBits: Math.round(rawBits * 10) / 10,
    charsetSize,
    length: str.length
  };
}

/**
 * Detect alphabetical, numerical, or keyboard sequences in string
 * @param {string} str
 * @returns {number} count of sequential runs
 */
function detectSequences(str) {
  const lower = str.toLowerCase();
  let sequences = 0;

  // Numerical sequences: 012, 123, 234, ... or 987, 876
  for (let i = 0; i < lower.length - 2; i++) {
    const c1 = lower.charCodeAt(i);
    const c2 = lower.charCodeAt(i + 1);
    const c3 = lower.charCodeAt(i + 2);
    if ((c2 === c1 + 1 && c3 === c2 + 1) || (c2 === c1 - 1 && c3 === c2 - 1)) {
      sequences++;
    }
  }

  // Keyboard row walks (qwerty, asdf, zxcv)
  const keyboardRows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  for (const row of keyboardRows) {
    for (let i = 0; i < row.length - 2; i++) {
      const sub = row.substring(i, i + 3);
      const revSub = sub.split('').reverse().join('');
      if (lower.includes(sub) || lower.includes(revSub)) {
        sequences++;
      }
    }
  }

  return sequences;
}

/**
 * Estimate crack time across attack tiers based on entropy bits
 * @param {number} bits
 * @returns {object}
 */
function estimateCrackTime(bits) {
  const combinations = Math.pow(2, Math.min(bits, 128));

  // Attack speed rates:
  // 1. Fast GPU Cluster: ~100 Billion (1e11) guesses/sec
  // 2. Slow Hash: ~10,000 (1e4) guesses/sec
  // 3. Online Throttled: ~10 guesses/sec
  const secondsFastGpu = combinations / 1e11;
  const secondsSlowHash = combinations / 1e4;
  const secondsOnline = combinations / 10;

  return {
    offlineFastGpu: formatTime(secondsFastGpu),
    offlineSlowHash: formatTime(secondsSlowHash),
    onlineThrottled: formatTime(secondsOnline),
    combinationsFormatted: combinations > 1e18 ? `~2^${Math.round(bits)} combinations` : combinations.toLocaleString()
  };
}

/**
 * Format seconds into clean human-readable duration
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
  if (seconds < 0.001) return 'Instant (< 1 ms)';
  if (seconds < 1) return `${Math.round(seconds * 1000)} ms`;
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 3153600000) return `${Math.round(seconds / 31536000)} years`;
  if (seconds < 315360000000) return `${Math.round(seconds / 3153600000)} centuries`;
  return 'Centuries (Mathematically Unbreakable)';
}

/**
 * Analyze a candidate password for strength, entropy, predictability & crack time
 * @param {string} password
 * @returns {object} Full security audit report
 */
function analyzePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return {
      success: false,
      error: 'Please provide a non-empty password string to analyze.'
    };
  }

  const rawPassword = password;
  const length = rawPassword.length;
  const lower = rawPassword.toLowerCase();

  // Character sets
  const hasLower = /[a-z]/.test(rawPassword);
  const hasUpper = /[A-Z]/.test(rawPassword);
  const hasDigit = /[0-9]/.test(rawPassword);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(rawPassword);
  const hasSpace = /\s/.test(rawPassword);

  const characterDiversityCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

  // Entropy calculations
  const shannon = calculateShannonEntropy(rawPassword);
  const pool = calculatePoolEntropy(rawPassword);
  const crackTime = estimateCrackTime(pool.bits);

  // Heuristic evaluation rules
  const heuristics = [];
  const recommendations = [];
  let score = 0;

  // 1. Length scoring
  if (length >= 16) {
    score += 35;
    heuristics.push({
      category: 'Length Factor',
      name: 'Exceptional Length (16+ chars)',
      status: 'PASS',
      description: `Length of ${length} characters exceeds enterprise threshold (16+). Drastically enlarges brute-force keyspace.`,
      weight: 35
    });
  } else if (length >= 12) {
    score += 25;
    heuristics.push({
      category: 'Length Factor',
      name: 'Robust Length (12-15 chars)',
      status: 'PASS',
      description: `Length of ${length} characters provides solid defense against standard dictionary attacks.`,
      weight: 25
    });
  } else if (length >= 8) {
    score += 15;
    heuristics.push({
      category: 'Length Factor',
      name: 'Minimum Permissible Length (8-11 chars)',
      status: 'WARN',
      description: `Length of ${length} characters satisfies basic minimums but remains vulnerable to modern GPU cluster cracking.`,
      weight: 15
    });
    recommendations.push('Extend password to at least 14-16 characters or use a multi-word passphrase.');
  } else {
    score += 5;
    heuristics.push({
      category: 'Length Factor',
      name: 'Critically Short Password (<8 chars)',
      status: 'FAIL',
      description: `Length of ${length} characters is severely dangerous. Crackable within seconds on consumer hardware.`,
      weight: 5
    });
    recommendations.push('Increase length immediately to a minimum of 12-16 characters.');
  }

  // 2. Character Diversity scoring
  if (characterDiversityCount === 4) {
    score += 30;
    heuristics.push({
      category: 'Character Diversity',
      name: 'Full 4-Way Character Matrix',
      status: 'PASS',
      description: 'Combines lowercase, uppercase, numeric digits, and special symbols for maximum character pool.',
      weight: 30
    });
  } else if (characterDiversityCount === 3) {
    score += 20;
    heuristics.push({
      category: 'Character Diversity',
      name: 'Triple Character Mix',
      status: 'PASS',
      description: 'Contains 3 distinct character classes.',
      weight: 20
    });
    recommendations.push('Incorporate remaining missing character classes (uppercase, numbers, or symbols).');
  } else if (characterDiversityCount === 2) {
    score += 10;
    heuristics.push({
      category: 'Character Diversity',
      name: 'Limited Character Classes (2 of 4)',
      status: 'WARN',
      description: 'Only 2 character types detected. Significantly narrows attack search space.',
      weight: 10
    });
    recommendations.push('Add special symbols (!@#$%^&*) and numbers to maximize keyspace.');
  } else {
    score += 0;
    heuristics.push({
      category: 'Character Diversity',
      name: 'Single Character Class',
      status: 'FAIL',
      description: 'Composed of only a single character type (e.g. all letters or all numbers).',
      weight: 0
    });
    recommendations.push('Mix uppercase letters, digits, and special symbols.');
  }

  // 3. Entropy factor scoring
  if (pool.bits >= 75) {
    score += 25;
    heuristics.push({
      category: 'Entropy Complexity',
      name: 'High Combinatorial Entropy (75+ bits)',
      status: 'PASS',
      description: `Achieved ${pool.bits} effective bits of entropy. Exceeds standard defense requirements.`,
      weight: 25
    });
  } else if (pool.bits >= 50) {
    score += 18;
    heuristics.push({
      category: 'Entropy Complexity',
      name: 'Moderate Combinatorial Entropy (50-74 bits)',
      status: 'PASS',
      description: `Achieved ${pool.bits} effective bits of entropy.`,
      weight: 18
    });
  } else if (pool.bits >= 32) {
    score += 10;
    heuristics.push({
      category: 'Entropy Complexity',
      name: 'Marginal Entropy (32-49 bits)',
      status: 'WARN',
      description: `Only ${pool.bits} effective bits of entropy. Susceptible to targeted brute-forcing.`,
      weight: 10
    });
  } else {
    score += 2;
    heuristics.push({
      category: 'Entropy Complexity',
      name: 'Deficient Entropy (<32 bits)',
      status: 'FAIL',
      description: `Severe entropy deficiency (${pool.bits} bits). Highly vulnerable to precomputed rainbow tables.`,
      weight: 2
    });
  }

  // Bonus for Passphrase Format (multi-word separated by delimiters)
  const isPassphrase = /^[a-zA-Z0-9]{2,}(?:[-_\s][a-zA-Z0-9]+){2,}$/.test(rawPassword.trim());
  if (isPassphrase && length >= 14) {
    score += 15;
    heuristics.push({
      category: 'Architecture',
      name: 'Multi-Word Passphrase Structure',
      status: 'PASS',
      description: 'Multi-word passphrase structure with delimiter separation detected. High human memorability combined with immense combinatorial search space.',
      weight: 15
    });
  }

  // Ultra-high entropy bonus (100+ bits)
  if (pool.bits >= 100) {
    score += 10;
  }

  // 4. Breach & Dictionary Check
  const isCommonBreached = COMMON_BREACHED_PASSWORDS.has(lower);
  if (isCommonBreached) {
    score = Math.min(score, 10);
    heuristics.push({
      category: 'Breach Telemetry',
      name: 'Known High-Frequency Breached Password',
      status: 'FAIL',
      description: 'This exact password appears in public threat intelligence breach compilations and common wordlists.',
      weight: -40
    });
    recommendations.unshift('CRITICAL: Never use known breached passwords. Select a unique passphrase.');
  }

  // 5. Repetition & Sequential Patterns
  const repeatedCharPattern = /(.)\1{2,}/.test(rawPassword);
  if (repeatedCharPattern) {
    score = Math.max(5, score - 15);
    heuristics.push({
      category: 'Pattern Predictability',
      name: 'Repeated Identical Characters (3+)',
      status: 'WARN',
      description: 'Repeated characters (e.g. "aaa", "111") diminish cryptographic randomness.',
      weight: -15
    });
    recommendations.push('Avoid repeating identical characters in sequence.');
  }

  const sequentialCount = detectSequences(rawPassword);
  if (sequentialCount > 0) {
    score = Math.max(5, score - 15);
    heuristics.push({
      category: 'Pattern Predictability',
      name: 'Sequential Numbers or Keyboard Walks',
      status: 'WARN',
      description: `Detected ${sequentialCount} sequential run(s) (e.g. 123, abc, qwerty) favored by password crackers.`,
      weight: -15
    });
    recommendations.push('Break sequential numbers, alphabetic ladders, and keyboard pattern walks.');
  }

  // 6. Year / Date Pattern Check
  const containsYear = /(?:19[6-9][0-9]|20[0-3][0-9])/.test(rawPassword);
  if (containsYear) {
    score = Math.max(5, score - 10);
    heuristics.push({
      category: 'Pattern Predictability',
      name: 'Embedded Calendar Year Pattern',
      status: 'WARN',
      description: 'Contains a calendar year pattern (1960-2039) commonly appended to family names or simple words.',
      weight: -10
    });
    recommendations.push('Remove birth years or reference dates.');
  }

  // Clamp final score between 0 and 100
  score = Math.min(100, Math.max(0, Math.round(score)));

  // Categorize strength and severity level
  let strength = 'Very Weak';
  let severity = 'CRITICAL';
  let ratingColor = 'crimson';

  if (score >= 85) {
    strength = 'Very Strong';
    severity = 'LOW';
    ratingColor = 'green';
  } else if (score >= 70) {
    strength = 'Strong';
    severity = 'LOW';
    ratingColor = 'cyan';
  } else if (score >= 50) {
    strength = 'Moderate';
    severity = 'MEDIUM';
    ratingColor = 'amber';
  } else if (score >= 30) {
    strength = 'Weak';
    severity = 'HIGH';
    ratingColor = 'crimson';
  } else {
    strength = 'Very Weak';
    severity = 'CRITICAL';
    ratingColor = 'crimson';
  }

  if (recommendations.length === 0) {
    recommendations.push('Excellent password structure! Store securely in an encrypted password manager.');
  }

  return {
    success: true,
    targetType: 'password',
    score,
    strength,
    severity,
    ratingColor,
    entropy: {
      bits: pool.bits,
      shannon,
      charsetSize: pool.charsetSize,
      length
    },
    crackTime,
    characterAnalysis: {
      hasLowercase: hasLower,
      hasUppercase: hasUpper,
      hasDigits: hasDigit,
      hasSymbols: hasSymbol,
      hasSpaces: hasSpace,
      diversityClasses: characterDiversityCount
    },
    breachChecks: {
      isCommonBreached,
      hasRepeatedChars: repeatedCharPattern,
      hasSequences: sequentialCount > 0,
      hasCalendarYear: containsYear
    },
    heuristics,
    recommendations,
    timestamp: new Date()
  };
}

/**
 * Generate a cryptographically strong random password or passphrase
 * @param {object} options
 * @returns {object} Generated credential & entropy stats
 */
function generateStrongPassword(options = {}) {
  const mode = options.type === 'passphrase' ? 'passphrase' : 'password';

  if (mode === 'passphrase') {
    const wordCount = Math.max(3, Math.min(parseInt(options.words, 10) || 4, 8));
    const separator = options.separator || '-';
    const chosenWords = [];

    for (let i = 0; i < wordCount; i++) {
      const idx = crypto.randomInt(0, PASSPHRASE_WORDLIST.length);
      chosenWords.push(PASSPHRASE_WORDLIST[idx]);
    }

    const includeNumber = options.includeNumber !== false;
    let passphrase = chosenWords.join(separator);
    if (includeNumber) {
      passphrase += separator + crypto.randomInt(10, 99);
    }

    const audit = analyzePassword(passphrase);
    return {
      success: true,
      mode: 'passphrase',
      password: passphrase,
      length: passphrase.length,
      audit
    };
  }

  // Standard random password generator
  const length = Math.max(8, Math.min(parseInt(options.length, 10) || 16, 64));
  const includeSymbols = options.symbols !== false;
  const includeNumbers = options.numbers !== false;
  const includeUppercase = options.uppercase !== false;

  const lowerChars = 'abcdefghjkmnpqrstuvwxyz';
  const upperChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digitChars = '23456789';
  const symbolChars = '!@#$%^&*-_+=?';

  let pool = lowerChars;
  const requiredChars = [lowerChars[crypto.randomInt(0, lowerChars.length)]];

  if (includeUppercase) {
    pool += upperChars;
    requiredChars.push(upperChars[crypto.randomInt(0, upperChars.length)]);
  }
  if (includeNumbers) {
    pool += digitChars;
    requiredChars.push(digitChars[crypto.randomInt(0, digitChars.length)]);
  }
  if (includeSymbols) {
    pool += symbolChars;
    requiredChars.push(symbolChars[crypto.randomInt(0, symbolChars.length)]);
  }

  const generated = [...requiredChars];
  for (let i = generated.length; i < length; i++) {
    const randIndex = crypto.randomInt(0, pool.length);
    generated.push(pool[randIndex]);
  }

  for (let i = generated.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [generated[i], generated[j]] = [generated[j], generated[i]];
  }

  const finalPassword = generated.join('');
  const audit = analyzePassword(finalPassword);

  return {
    success: true,
    mode: 'password',
    password: finalPassword,
    length: finalPassword.length,
    audit
  };
}

module.exports = {
  analyzePassword,
  generateStrongPassword,
  calculateShannonEntropy,
  calculatePoolEntropy,
  estimateCrackTime,
  COMMON_BREACHED_PASSWORDS,
  PASSPHRASE_WORDLIST
};
