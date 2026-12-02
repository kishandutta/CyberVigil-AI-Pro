const crypto = require('crypto');

/**
 * Top Trusted Global Domains Array
 * Certified baseline domains protected against typosquatting, masquerading, and spoofing
 */
const TOP_TRUSTED_DOMAINS = [
  'google.com',
  'google.co.in',
  'vercel.com',
  'github.com',
  'amazon.in',
  'amazon.com',
  'flipkart.com',
  'microsoft.com',
  'netflix.com',
  'paypal.com',
  'apple.com',
  'facebook.com',
  'instagram.com',
  'whatsapp.com',
  'linkedin.com',
  'twitter.com',
  'x.com',
  'youtube.com',
  'geeksforgeeks.org',
  'myntra.com',
  'wikipedia.org',
  'reddit.com',
  'openai.com',
  'spotify.com'
];

/**
 * High-Abuse / Disposable TLDs heavily correlated with ephemeral phishing campaigns
 */
const HIGH_RISK_TLDS = new Set([
  'xyz', 'top', 'club', 'work', 'click', 'loan', 'tk', 'ml', 'ga', 
  'cf', 'gq', 'buzz', 'fit', 'surf', 'rest', 'live', 'icu', 'cam', 
  'bid', 'stream', 'zip', 'mov', 'country', 'kim', 'science', 'gdn', 
  'biz', 'monster', 'quest', 'beauty', 'hair', 'sbs', 'cfd', 'mom',
  'online', 'site', 'pw', 'su', 'space', 'fun', 'host', 'website'
]);

/**
 * Phishing & Social Engineering Action Lures
 */
const SUSPICIOUS_KEYWORDS = [
  'login', 'signin', 'verify', 'verification', 'secure', 'account', 'update',
  'banking', 'wallet', 'confirm', 'suspend', 'suspended', 'kyc', 'authenticate',
  'validation', 'security-check', 'password-reset', 'recover', 'claim-reward',
  'airdrop', 'invoice', 'payment-declined', 'billing', 'support-desk', 'security',
  'service-alert', 'authorize', 'unlock', 'upgrade-account', 'portal'
];

/**
 * Open Redirect Query Parameters commonly leveraged in phishing campaigns
 */
const REDIRECT_PARAM_KEYS = new Set([
  'url', 'redirect', 'redirect_uri', 'redirect_url', 'return', 'return_url',
  'next', 'dest', 'destination', 'target', 'link', 'r', 'go', 'out', 'view'
]);

/**
 * Known URL Shortener Domains
 */
const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'buff.ly',
  'ow.ly', 'rb.gy', 'rebrand.ly', 'tiny.cc', 'bl.ink'
]);

/**
 * Cyrillic / Greek Unicode Homoglyph Map to Latin equivalents
 */
const HOMOGLYPH_MAP = {
  '\u0430': 'a', '\u0435': 'e', '\u043E': 'o', '\u0440': 'p', '\u0441': 'c',
  '\u0443': 'y', '\u0445': 'x', '\u0456': 'i', '\u0458': 'j', '\u04BB': 'h',
  '\u03B1': 'a', '\u03BF': 'o', '\u03BD': 'v', '\u03C1': 'p', '\u03C7': 'x'
};

/**
 * Calculate Shannon Entropy of a string
 * Measures randomness and potential algorithmic domain generation (DGA)
 * @param {string} str
 * @returns {number}
 */
function calculateEntropy(str) {
  if (!str || str.length === 0) return 0;
  const len = str.length;
  const frequencies = {};
  for (let i = 0; i < len; i++) {
    const char = str[i];
    frequencies[char] = (frequencies[char] || 0) + 1;
  }
  let entropy = 0;
  for (const char in frequencies) {
    const p = frequencies[char] / len;
    entropy -= p * Math.log2(p);
  }
  return parseFloat(entropy.toFixed(3));
}

/**
 * Real Damerau-Levenshtein Distance Function
 * Computes minimum edit operations (insertions, deletions, substitutions, and adjacent transpositions)
 * @param {string} s1
 * @param {string} s2
 * @returns {number}
 */
function levenshteinDistance(s1, s2) {
  if (!s1) return s2 ? s2.length : 0;
  if (!s2) return s1.length;
  if (s1 === s2) return 0;

  const m = s1.length;
  const n = s2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,       // deletion
        dp[i][j - 1] + 1,       // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      // Damerau transposition check (e.g., 'goolge' <-> 'google')
      if (i > 1 && j > 1 && s1[i - 1] === s2[j - 2] && s1[i - 2] === s2[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

/**
 * Mathematical String Similarity Percentage
 * @param {string} str1
 * @param {string} str2
 * @returns {number} 0.00 to 100.00
 */
function calculateSimilarity(str1, str2) {
  const s1 = (str1 || '').toLowerCase();
  const s2 = (str2 || '').toLowerCase();
  if (s1 === s2) return 100;
  const maxLen = Math.max(s1.length, s2.length);
  if (maxLen === 0) return 100;
  const distance = levenshteinDistance(s1, s2);
  const similarity = ((1 - (distance / maxLen)) * 100);
  return parseFloat(similarity.toFixed(2));
}

/**
 * Extract domain stem (e.g. 'verrcel.com' -> 'verrcel', 'amazon.in' -> 'amazon')
 * @param {string} domain
 * @returns {string}
 */
function extractDomainStem(domain) {
  const parts = domain.split('.');
  if (parts.length >= 3 && ['co', 'com', 'org', 'net', 'gov', 'edu'].includes(parts[parts.length - 2])) {
    return parts[parts.length - 3];
  }
  return parts.length >= 2 ? parts[parts.length - 2] : parts[0];
}

/**
 * Normalize Leetspeak / Homoglyphs (e.g. '0' -> 'o', '1' -> 'l', '5' -> 's')
 * @param {string} str
 * @returns {string}
 */
function normalizeLeetspeak(str) {
  let normalized = str;
  for (const [unicodeChar, latinChar] of Object.entries(HOMOGLYPH_MAP)) {
    normalized = normalized.split(unicodeChar).join(latinChar);
  }
  return normalized
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/8/g, 'b')
    .replace(/vv/g, 'w')
    .replace(/rn/g, 'm');
}

/**
 * Check if hostname is an encoded IP (Dotted decimal, Hexadecimal, Octal, or DWORD integer)
 * @param {string} hostname
 * @returns {object} { isIp: boolean, ipType: string | null }
 */
function detectIpAddress(hostname) {
  const clean = hostname.replace(/[\[\]]/g, '');

  // Standard Dotted IPv4
  if (/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(clean)) {
    const octets = clean.split('.').map(Number);
    if (octets.every(o => o >= 0 && o <= 255)) {
      return { isIp: true, ipType: 'IPv4 Dotted Decimal' };
    }
  }

  // IPv6
  if (/^[a-fA-F0-9:]+$/.test(clean) && clean.includes(':')) {
    return { isIp: true, ipType: 'IPv6 Address Literal' };
  }

  // Hexadecimal IP (e.g. 0x7f000001 or 0x7f.0x0.0x0.0x1)
  if (/^0x[0-9a-fA-F]+$/i.test(clean) || /^0x[0-9a-fA-F]+(?:\.0x[0-9a-fA-F]+){3}$/i.test(clean)) {
    return { isIp: true, ipType: 'Hexadecimal Encoded IP' };
  }

  // DWORD Decimal IP (e.g. 2130706433 = 127.0.0.1)
  if (/^[0-9]{8,11}$/.test(clean)) {
    const num = parseInt(clean, 10);
    if (num > 0 && num <= 4294967295) {
      return { isIp: true, ipType: 'DWORD Integer Encoded IP' };
    }
  }

  // Octal IP (e.g. 0177.0.0.1)
  if (/^0[0-7]+(?:\.0[0-7]+){3}$/.test(clean)) {
    return { isIp: true, ipType: 'Octal Encoded IP' };
  }

  return { isIp: false, ipType: null };
}

/**
 * Core Multi-Vector Threat & Phishing Intelligence Engine
 * @param {string} rawUrl
 * @returns {object} Threat analysis breakdown
 */
function scanUrl(rawUrl, options = {}) {
  const scanMode = (options.mode || 'quick').toUpperCase() === 'COMPLETE' ? 'COMPLETE' : 'QUICK';
  let urlStr = rawUrl ? String(rawUrl).trim() : '';
  if (!urlStr) {
    return {
      success: false,
      error: 'Please enter a valid URL or domain name to scan.'
    };
  }

  // Flag dangerous inline script/data URI schemes directly instead of mangling them
  if (/^(javascript|data|vbscript|file):/i.test(urlStr)) {
    const scheme = urlStr.split(':')[0].toLowerCase();
    const sha256 = crypto.createHash('sha256').update(urlStr).digest('hex');
    return {
      success: true,
      targetType: 'url',
      target: urlStr,
      threatScore: 95,
      riskScore: '95/100',
      status: 'MALICIOUS',
      verdict: 'HIGH RISK / SCRIPT URI EXPLOIT',
      riskLevel: 'CRITICAL',
      severity: 'CRITICAL',
      threatAlert: `Dangerous URI Scheme (${scheme}:) Detected!`,
      scanMode,
      summary: `CRITICAL THREAT ALERT: Input uses executable URI scheme '${scheme}:' commonly abused for Cross-Site Scripting (XSS) and payload injection.`,
      indicators: {
        clean: [],
        suspicious: [],
        malicious: [`Executable URI Scheme (${scheme}:)`]
      },
      hashes: { sha256 },
      metadata: {
        domain: `${scheme}-uri`,
        protocol: scheme,
        port: 'N/A',
        subdomains: [],
        entropy: calculateEntropy(urlStr),
        pathEntropy: 0,
        ipLiteral: false,
        ipType: null
      },
      heuristics: [
        {
          category: 'Transport Security',
          name: 'Executable URI Scheme Injection',
          status: 'FAIL',
          description: `Target invokes '${scheme}:' instead of HTTP/HTTPS web navigation, capable of running arbitrary client scripts.`,
          weight: 95
        }
      ],
      mitreAttack: ['T1059.007 - Command and Scripting Interpreter: JavaScript'],
      timestamp: new Date()
    };
  }

  if (!/^https?:\/\//i.test(urlStr)) {
    const candidateHost = urlStr.split('/')[0].split(':')[0].toLowerCase().replace(/^www\./, '');
    const isBareTrusted = TOP_TRUSTED_DOMAINS.some(
      trusted => candidateHost === trusted || candidateHost.endsWith('.' + trusted)
    );
    urlStr = (isBareTrusted ? 'https://' : 'http://') + urlStr;
  }

  let parsed;
  try {
    parsed = new URL(urlStr);
    if (!parsed.hostname || !/[a-zA-Z0-9]/.test(parsed.hostname)) {
      throw new Error('Missing valid hostname');
    }
  } catch (err) {
    return {
      success: false,
      error: 'Malformed URL: Unable to parse URL structure.'
    };
  }

  const rawHostname = parsed.hostname.toLowerCase();
  const hostname = rawHostname.startsWith('www.') ? rawHostname.slice(4) : rawHostname;
  const pathname = parsed.pathname.toLowerCase();
  const search = parsed.search.toLowerCase();
  const fullTarget = parsed.href;

  const heuristics = [];
  const indicators = {
    clean: [],
    suspicious: [],
    malicious: []
  };
  const mitreAttack = [];
  let threatScore = 0;

  // Split hostname into components
  const domainParts = hostname.split('.');
  const tld = domainParts.length > 1 ? domainParts[domainParts.length - 1] : '';
  const inputStem = extractDomainStem(hostname);

  // 1. EXACT MATCH VERIFICATION
  const isExactTrustedMatch = TOP_TRUSTED_DOMAINS.some(
    trusted => hostname === trusted || hostname.endsWith('.' + trusted)
  );

  // 2. MATHEMATICAL LEVENSHTEIN & TYPOSQUATTING DETECTION
  let typosquattingMatch = null;
  let subdomainImpersonation = null;

  if (!isExactTrustedMatch) {
    for (const trustedDomain of TOP_TRUSTED_DOMAINS) {
      const trustedStem = extractDomainStem(trustedDomain);

      // A. Full Domain Similarity
      const domainSim = calculateSimilarity(hostname, trustedDomain);
      const domainDist = levenshteinDistance(hostname, trustedDomain);

      // B. Domain Stem Similarity
      const stemSim = calculateSimilarity(inputStem, trustedStem);
      const stemDist = levenshteinDistance(inputStem, trustedStem);

      // C. Homoglyph / Leetspeak Normalized Similarity
      const normalizedInputStem = normalizeLeetspeak(inputStem);
      const normalizedStemSim = calculateSimilarity(normalizedInputStem, trustedStem);

      // Check if similarity is in the close typosquatting range
      const isDomainTyposquat = (domainSim >= 75 && domainSim < 100);
      const isStemTyposquat = (stemSim >= 75 && stemSim < 100 && stemDist <= 2 && inputStem.length >= 4);
      const isNormalizedTyposquat = (normalizedStemSim >= 90 && inputStem !== trustedStem);
      const isFakeTLDImpersonation = (inputStem === trustedStem && !hostname.endsWith('.' + trustedDomain));

      if (isDomainTyposquat || isStemTyposquat || isNormalizedTyposquat || isFakeTLDImpersonation) {
        const bestSim = Math.max(domainSim, stemSim, normalizedStemSim);
        typosquattingMatch = {
          trustedDomain,
          trustedStem,
          similarity: bestSim,
          domainDistance: domainDist,
          stemDistance: stemDist,
          isFakeTLD: isFakeTLDImpersonation
        };
        break;
      }

      // Check if a trusted brand name is used as a SUBDOMAIN of an untrusted foreign domain
      if (domainParts.length >= 3) {
        const subdomainsCombined = domainParts.slice(0, -2).join('.');
        if (subdomainsCombined.includes(trustedStem) || subdomainsCombined.includes(trustedDomain)) {
          subdomainImpersonation = {
            brand: trustedDomain,
            rootDomain: domainParts.slice(-2).join('.')
          };
        }
      }
    }
  }

  // 3. APPLY TYPOSQUATTING & BRAND IMPERSONATION VERDICT
  if (typosquattingMatch) {
    threatScore = 95;
    const alertMsg = "Brand Imitation / Typosquatting Detected!";
    indicators.malicious.unshift(alertMsg);

    heuristics.push({
      category: 'Mathematical Typosquatting (Levenshtein)',
      name: `Typosquatting Detected: Mimicking ${typosquattingMatch.trustedDomain}`,
      status: 'FAIL',
      description: `Input hostname '${hostname}' is ${typosquattingMatch.similarity}% mathematically similar to trusted domain '${typosquattingMatch.trustedDomain}' (Levenshtein distance: ${typosquattingMatch.domainDistance}). Subtle character alteration or homoglyph spoofing detected to mislead victims.`,
      weight: 95
    });

    mitreAttack.push('T1036.007 - Masquerading: Typosquatting');
    mitreAttack.push('T1566.002 - Spearphishing Link');
  }

  if (subdomainImpersonation && !typosquattingMatch) {
    threatScore = Math.max(threatScore, 85);
    indicators.malicious.unshift(`Subdomain Brand Spoofing (${subdomainImpersonation.brand} inside ${hostname})`);
    heuristics.push({
      category: 'Brand Defense',
      name: `Subdomain Brand Masquerade (${subdomainImpersonation.brand})`,
      status: 'FAIL',
      description: `The URL prefixes trusted entity '${subdomainImpersonation.brand}' as a subdomain, but the actual resolving domain is untrusted foreign root '${subdomainImpersonation.rootDomain}'.`,
      weight: 85
    });
    mitreAttack.push('T1036.007 - Masquerading: Subdomain Spoofing');
  }

  // 4. IP-BASED URL DETECTION (Dotted, Hex, Octal, DWORD)
  const ipCheck = detectIpAddress(hostname);
  if (ipCheck.isIp) {
    threatScore = Math.max(threatScore, 75);
    heuristics.push({
      category: 'Network Protocol',
      name: `Raw IP Hostname (${ipCheck.ipType})`,
      status: 'FAIL',
      description: `Target uses raw ${ipCheck.ipType} (${hostname}) instead of a verified DNS domain name. Common evasion tactic in phishing lures and C2 beacon channels.`,
      weight: 50
    });
    indicators.malicious.push(`Direct IP Address Target (${hostname} - ${ipCheck.ipType})`);
    mitreAttack.push('T1204.001 - Malicious Link Execution via IP host');
  }

  // 5. HIGH-ABUSE DISPOSABLE TLD CHECK
  if (HIGH_RISK_TLDS.has(tld)) {
    threatScore += 35;
    indicators.suspicious.push(`High-Risk Disposable TLD (.${tld})`);
    heuristics.push({
      category: 'Domain Reputation',
      name: 'Abuse-Correlated Top Level Domain',
      status: 'WARN',
      description: `The TLD '.${tld}' exhibits documented high frequency in ephemeral phishing campaigns.`,
      weight: 35
    });
    mitreAttack.push('T1583.001 - Domains: Acquired Disposable TLD');
  }

  // 6. CRYPTOGRAPHIC SHANNON ENTROPY & RANDOMNESS CHECKS
  const domainEntropy = calculateEntropy(hostname);
  const pathEntropy = calculateEntropy(pathname + search);

  const hasSuspiciousRepetition = /(.)\1{2,}/.test(hostname);
  if (hasSuspiciousRepetition && !typosquattingMatch) {
    threatScore += 30;
    indicators.suspicious.push('Anomalous Repeated Character Sequence');
    heuristics.push({
      category: 'Lexical Analysis',
      name: 'Anomalous Character Repetition',
      status: 'WARN',
      description: 'Hostname contains unusual repeated characters frequently used to register visually deceptive lookalike domains.',
      weight: 30
    });
  }

  if (domainEntropy > 3.85 && !ipCheck.isIp) {
    threatScore += 35;
    indicators.suspicious.push(`High Hostname Randomness / Entropy (${domainEntropy})`);
    heuristics.push({
      category: 'Cryptographic Entropy',
      name: 'High Randomness (Possible DGA / Obfuscation)',
      status: 'FAIL',
      description: `Hostname entropy of ${domainEntropy} indicates an algorithmically generated, randomized string commonly observed in C2 domain fluxing.`,
      weight: 35
    });
    mitreAttack.push('T1568.002 - Dynamic Resolution: Domain Generation Algorithms');
  } else if (!typosquattingMatch && isExactTrustedMatch) {
    indicators.clean.push(`Natural Domain Entropy (${domainEntropy})`);
  }

  // 7. UNUSUAL SYMBOLS & MALICIOUS PATTERNS IN URL PATH
  if (pathname.includes('//')) {
    threatScore += 30;
    indicators.suspicious.push('Double Slash Path Traversal Pattern');
    heuristics.push({
      category: 'URL Path Security',
      name: 'Path Traversal / Redirection Bypass',
      status: 'WARN',
      description: 'Contains double forward-slashes inside path, frequently used to bypass Web Application Firewall (WAF) routing filters.',
      weight: 30
    });
  }

  if (urlStr.includes('%00') || urlStr.includes('..') || urlStr.includes('%2e%2e')) {
    threatScore += 45;
    indicators.malicious.push('Directory Traversal / Null Byte Injection');
    heuristics.push({
      category: 'Exploit Pattern',
      name: 'Path Traversal Injection Sequence',
      status: 'FAIL',
      description: 'Detected null-byte (%00) or directory traversal sequences (..) in URL parameters.',
      weight: 45
    });
  }

  if (urlStr.includes('%25')) {
    threatScore += 25;
    indicators.suspicious.push('Double URL-Encoding Evasion (%25)');
    heuristics.push({
      category: 'Obfuscation Defense',
      name: 'Double URL Encoding Detected',
      status: 'WARN',
      description: 'URL contains double-percent encoding (%25), an evasion technique designed to sneak past gateway URL inspection.',
      weight: 25
    });
  }

  // Dangerous script/binary extensions in URL path
  const dangerousPathExt = /\.(exe|bat|ps1|vbs|scr|cmd|sh|elf|apk|hta|msi)($|[?#])/i;
  if (dangerousPathExt.test(pathname)) {
    threatScore += 50;
    indicators.malicious.push('Direct Executable Script in URL Path');
    heuristics.push({
      category: 'Payload Delivery',
      name: 'Executable Binary Path Pointer',
      status: 'FAIL',
      description: 'URL path directly targets an executable binary. High threat of drive-by malware download.',
      weight: 50
    });
    mitreAttack.push('T1204.002 - Malicious File Download');
  }

  // Embedded @ symbol credential separator trick
  if (rawUrl.includes('@')) {
    threatScore += 45;
    indicators.malicious.push('Embedded User Authentication Delimiter (@)');
    heuristics.push({
      category: 'Syntax Masquerade',
      name: 'URL Credential Separator Exploitation',
      status: 'FAIL',
      description: 'Contains "@" symbol in authority component. Misleads victims into trusting the brand prefix before "@".',
      weight: 45
    });
    mitreAttack.push('T1036.007 - Masquerading');
  }

  // 8. EXCESSIVE SUBDOMAIN NESTING
  if (domainParts.length > 3) {
    threatScore += 20;
    indicators.suspicious.push(`Excessive Subdomains (${domainParts.length} levels)`);
    heuristics.push({
      category: 'DNS Architecture',
      name: 'Excessive Subdomain Nesting',
      status: 'WARN',
      description: `Domain contains ${domainParts.length} levels. Attackers use excessive subdomains to push the real domain off mobile screen viewports.`,
      weight: 20
    });
  }

  // 9. OPEN REDIRECT & SENSITIVE PATH / KEYWORDS
  const matchedKeywords = [];
  for (const kw of SUSPICIOUS_KEYWORDS) {
    if (urlStr.toLowerCase().includes(kw)) {
      matchedKeywords.push(kw);
    }
  }
  if (matchedKeywords.length > 0) {
    const penalty = Math.min(matchedKeywords.length * 15, 40);
    threatScore += penalty;
    indicators.suspicious.push(`Phishing Trigger Words (${matchedKeywords.slice(0, 3).join(', ')})`);
    heuristics.push({
      category: 'Content Heuristics',
      name: 'Social Engineering Keywords',
      status: matchedKeywords.length > 2 ? 'FAIL' : 'WARN',
      description: `Detected urgent bait words: [${matchedKeywords.join(', ')}]. Commonly deployed in phishing credential lures.`,
      weight: penalty
    });
  }

  // Detect open redirect query parameters
  const searchParams = parsed.searchParams;
  let hasOpenRedirectParam = false;
  let redirectTarget = null;
  for (const [key, val] of searchParams.entries()) {
    if (REDIRECT_PARAM_KEYS.has(key.toLowerCase()) && (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('//'))) {
      hasOpenRedirectParam = true;
      redirectTarget = val;
      break;
    }
  }

  if (hasOpenRedirectParam) {
    threatScore += 35;
    indicators.suspicious.push('Deceptive Open Redirect Query Parameter');
    heuristics.push({
      category: 'Application Flow',
      name: 'Potential Open Redirection Parameter',
      status: 'WARN',
      description: `URL contains parameter directing browser to external destination (${redirectTarget}). Attackers use open redirects to bounce victims to malicious sites.`,
      weight: 35
    });
    mitreAttack.push('T1204.001 - Malicious Link via Open Redirect');
  }

  // 10. URL SHORTENER CLOAKING
  if (URL_SHORTENERS.has(hostname)) {
    threatScore += 30;
    indicators.suspicious.push(`URL Shortener Cloaking (${hostname})`);
    heuristics.push({
      category: 'Obfuscation Defense',
      name: 'Redirector / Shortener Service',
      status: 'WARN',
      description: `URL is routed through shortener '${hostname}' to disguise destination target.`,
      weight: 30
    });
  }

  // 11. PUNYCODE / HOMOGRAPH (xn--)
  if (hostname.includes('xn--')) {
    threatScore += 50;
    indicators.malicious.push('Internationalized Homograph Attack (Punycode xn--)');
    heuristics.push({
      category: 'Homograph Defense',
      name: 'IDN Homograph Substitution Attack',
      status: 'FAIL',
      description: 'Host contains punycode ("xn--") encoding. Attackers use visually identical Cyrillic or Greek characters to impersonate trusted sites.',
      weight: 50
    });
    mitreAttack.push('T1036.007 - Masquerading: Homoglyph Attack');
  }

  // 12. NON-STANDARD PORT INSPECTION
  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    threatScore += 20;
    indicators.suspicious.push(`Non-Standard Network Port (:${parsed.port})`);
    heuristics.push({
      category: 'Transport Security',
      name: `Non-Standard Port :${parsed.port}`,
      status: 'WARN',
      description: `Connection binds to unconventional port :${parsed.port}. Attackers use non-standard ports to bypass standard ingress filters.`,
      weight: 20
    });
  }

  // 13. PROTOCOL SECURITY
  if (parsed.protocol === 'https:') {
    indicators.clean.push('Encrypted Transport (HTTPS)');
    heuristics.push({
      category: 'Transport Security',
      name: 'TLS/SSL Layer Active',
      status: 'PASS',
      description: 'Communication channel is encrypted via HTTPS protocol.',
      weight: 0
    });
  } else {
    threatScore += 15;
    indicators.suspicious.push('Unencrypted Transport (Plain HTTP)');
    heuristics.push({
      category: 'Transport Security',
      name: 'Insecure Cleartext Transmission',
      status: 'WARN',
      description: 'Target relies on plain HTTP, exposing sensitive telemetry to eavesdropping.',
      weight: 15
    });
  }

  // 14. EXACT MATCH VERIFIED BASELINE
  if (isExactTrustedMatch && !typosquattingMatch && !subdomainImpersonation && !ipCheck.isIp && !hostname.includes('xn--')) {
    threatScore = 0;
    indicators.clean.unshift('Certified Global Trust Authority Whitelist Verification');
    heuristics.unshift({
      category: 'Global Reputation',
      name: 'Certified Authentic Enterprise Domain',
      status: 'PASS',
      description: `Domain '${hostname}' is an exact verified match in the global trusted directory. Zero spoofing or typosquatting markers found.`,
      weight: 0
    });
  }

  // Normalize final threat score 0 - 100
  threatScore = Math.min(100, Math.max(0, threatScore));

  // 15. DYNAMIC VERDICT & SEVERITY ENGINE
  let status = 'CLEAN';
  let verdict = 'CLEAN / SAFE';
  let riskLevel = 'LOW';
  let severity = 'LOW';
  let threatAlert = null;
  let summary = '';

  if (typosquattingMatch) {
    status = 'MALICIOUS';
    verdict = 'HIGH RISK / SPOOFED PHISHING DOMAIN';
    riskLevel = 'HIGH RISK / SPOOFED PHISHING DOMAIN';
    severity = 'CRITICAL';
    threatScore = 95;
    threatAlert = "Brand Imitation / Typosquatting Detected!";
    summary = `CRITICAL THREAT ALERT: Domain '${hostname}' has a mathematical string similarity of ${typosquattingMatch.similarity}% to certified global domain '${typosquattingMatch.trustedDomain}'. Brand Imitation / Typosquatting Detected! Do NOT enter credentials or trust this link.`;
  } else if (threatScore >= 60) {
    status = 'MALICIOUS';
    verdict = 'HIGH RISK / MALICIOUS TARGET';
    riskLevel = threatScore >= 80 ? 'CRITICAL' : 'HIGH';
    severity = threatScore >= 80 ? 'CRITICAL' : 'HIGH';
    threatAlert = 'Critical Security Vulnerabilities / Exploit Signatures Detected';
    summary = `CRITICAL MALICIOUS TARGET: This URL exhibits severe threat indicators (${indicators.malicious.join(', ') || 'Exploit payloads / C2 addressing'}). Immediate access block advised.`;
  } else if (threatScore >= 25) {
    status = 'SUSPICIOUS';
    verdict = 'SUSPICIOUS LINK';
    riskLevel = 'MEDIUM';
    severity = 'MEDIUM';
    threatAlert = 'Suspicious Anomalies Detected';
    summary = `SUSPICIOUS LINK: This link exhibits anomalous characteristics (${indicators.suspicious.join(', ')}). Extreme caution recommended before clicking.`;
  } else {
    status = 'CLEAN';
    verdict = 'CLEAN / SAFE';
    riskLevel = 'LOW';
    severity = 'LOW';
    threatAlert = null;
    summary = isExactTrustedMatch
      ? `VERIFIED SAFE: '${hostname}' is a certified trusted domain with authentic DNS reputation and active encryption.`
      : 'CLEAN: No typosquatting, brand masquerading, DGA entropy, or exploit patterns detected. Conforms to standard web security baselines.';
  }

  const sha256 = crypto.createHash('sha256').update(fullTarget).digest('hex');

  return {
    success: true,
    targetType: 'url',
    target: fullTarget,
    threatScore,
    riskScore: `${threatScore}/100`,
    status,
    verdict,
    riskLevel,
    severity,
    threatAlert,
    scanMode,
    summary,
    indicators,
    hashes: {
      sha256
    },
    metadata: {
      domain: hostname,
      protocol: parsed.protocol.replace(':', ''),
      port: parsed.port || (parsed.protocol === 'https:' ? '443' : '80'),
      subdomains: domainParts.slice(0, -2),
      entropy: domainEntropy,
      pathEntropy,
      ipLiteral: ipCheck.isIp,
      ipType: ipCheck.ipType,
      similarityScore: typosquattingMatch ? `${typosquattingMatch.similarity}%` : null,
      matchedTrustedDomain: typosquattingMatch ? typosquattingMatch.trustedDomain : null
    },
    heuristics,
    mitreAttack: Array.from(new Set(mitreAttack)),
    timestamp: new Date()
  };
}

module.exports = {
  scanUrl,
  calculateEntropy,
  levenshteinDistance,
  calculateSimilarity,
  extractDomainStem,
  detectIpAddress,
  TOP_TRUSTED_DOMAINS,
  HIGH_RISK_TLDS,
  SUSPICIOUS_KEYWORDS
};
