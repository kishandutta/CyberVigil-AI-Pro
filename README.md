# 🛡️ CyberVigil AI - Enterprise Threat Intelligence & Payload Sandbox Hub
> **Cybersecurity & Threat Modeling Capstone | Full-Stack Application**  
> *Next-generation threat intelligence platform featuring Heuristic URL Analysis, Magic-Byte Payload Inspection, Cryptographic Entropy Sandboxing, Smart Password & Credential Lab, Filterable LocalStorage Audit History, and One-Click Downloadable/Printable Security Audit Reports.*

---

## 📋 Table of Contents
1. [Project Overview & Key Highlights](#-project-overview--key-highlights)
2. [Full-Stack Architecture & Folder Structure](#-full-stack-architecture--folder-structure)
3. [Technology Stack](#-technology-stack)
4. [Step-by-Step Installation & Setup](#-step-by-step-installation--setup)
5. [Connecting to MongoDB Atlas (Cloud Database)](#-connecting-to-mongodb-atlas-cloud-database)
6. [Core Architectural Features](#-core-architectural-features)
   - [1. Multi-Vector URL & Phishing Threat Engine](#1-multi-vector-url--phishing-threat-engine)
   - [2. Detailed Scan Details & Systematic Checklist](#2-detailed-scan-details--systematic-checklist)
   - [3. Security & Content Tool Suite (12 Modules)](#3-security--content-tool-suite-12-modules)
   - [4. File & Binary Payload Risk Inspector](#4-file--binary-payload-risk-inspector)
   - [5. Smart Password & Credential Hardening Lab](#5-smart-password--credential-hardening-lab)
   - [6. Filterable LocalStorage Scan History](#6-filterable-localstorage-scan-history)
   - [7. One-Click Downloadable & Printable Security Audit Reports](#7-one-click-downloadable--printable-security-audit-reports)
   - [8. Cybersecurity Awareness & Defensive Academy](#8-cybersecurity-awareness--defensive-academy)
7. [REST API Documentation](#-rest-api-documentation)
8. [Vercel Serverless & Production Deployment](#-vercel-serverless--production-deployment)
9. [🎓 Project Viva & Presentation Guide](#-project-viva--presentation-guide)

---

## 🌟 Project Overview & Key Highlights

**CyberVigil AI** is a high-performance web-based cybersecurity intelligence platform designed to defend against spearphishing campaigns, credential theft, weaponized payloads, and disguised malware.

### Key Highlights:
- **Zero-Friction Direct Access:** Instant access to enterprise-grade threat scanning tools without forced account creation or login walls.
- **Futuristic 'Cyber-Command' Dark UI:** Engineered with Tailwind CSS, neon cyan/emerald/crimson accents, SVG threat score gauges, scanline HUD animations, and Web Audio API threat chirps.
- **Deep Multi-Vector Heuristic Intelligence:**
  - **URL & Phishing Engine:** Quick Scan vs. Complete Scan depth modes, Damerau-Levenshtein typosquatting detection, Cyrillic/Greek homoglyph normalization, brand impersonation auditing, high-abuse TLD flagging, raw IP target interception, and open redirect parameters analysis.
  - **File Payload Analyzer:** Binary magic byte header checks (PE, ELF, Mach-O, PDF, ZIP, Office), MIME mismatch detection, Unicode Right-to-Left Override (`\u202E`) interception, double extensions (`.pdf.exe`), and **Shannon Byte Entropy ($0.0 - 8.0$)** to identify packed/encrypted malware.
- **Step-by-Step Security Checklist:** Evaluates 8 systematic security layers (Transport/SSL, Canonical Host, Typosquatting, TLD Reputation, IP Concealment, Shannon Entropy, Query Traps, MITRE Mapping) with live status badges (`PASSED`, `WARNING`, `FLAGGED`).
- **Matched Risk Reasons & Root Causes:** Explainable findings explaining *why* a link or file triggered suspicion with rule names, root-cause rationale, and SOC remediation actions, or a verified clean clearance banner.
- **Security & Content Tool Suite (12 Tools):** Interactive workbench with domain/SSL/network lookups (DNS Resolver, SSL Handshake Inspector, IP & Subnet Forensics) and content analyzers (QR Quishing Analyzer, Safe QR Generator, Encode/Decode Studio, Hidden Unicode/RLO Detector, Phishing Lure Analyzer, Deep URL Anatomy Parser, Crypto Hash Generator, JWT Debugger, and Unix Epoch Converter).
- **Smart Password Lab:** Combines real-time combinatorial entropy calculation ($L \times \log_2(N)$), brute-force crack-time metrics, common breach list checks, and a one-click strong password and Diceware passphrase generator.
- **Filterable LocalStorage Scan History:** Complete audit trail stored privately inside browser LocalStorage with real-time text search, type filters (URLs vs. Files), and severity filters (Critical, Suspicious, Clean).
- **One-Click Security Audit Reports:** Instant download of comprehensive JSON audit telemetry and high-contrast printable/PDF-ready executive summaries for live demonstration.
- **MITRE ATT&CK® Framework Mapping:** Automatically tags threats with formal industry adversary techniques (e.g. `T1566.002`, `T1036.007`, `T1059.001`, `T1027`).
- **Resilient Cloud Persistence:** Dual-mode persistence syncing with MongoDB Atlas while providing a zero-downtime in-memory fallback engine.

---

## 📁 Full-Stack Architecture & Folder Structure

```
CyberVigil AI/
├── config/
│   └── db.js                 # MongoDB Atlas cloud connection & graceful in-memory fallback
├── models/
│   └── ScanLog.js            # Mongoose schema + transparent in-memory database abstraction
├── routes/
│   └── scanRoutes.js         # Express REST API routes for URL, File, Password, Telemetry, and History
├── services/
│   ├── urlScanner.js         # Advanced URL heuristic scanner (Typosquatting, Homoglyphs, TLDs, IP targets)
│   ├── fileScanner.js        # Payload byte analyzer (Magic bytes, Shannon entropy, exploit signatures, RLO)
│   └── passwordScanner.js    # Password entropy calculator, crack-time estimator, and passphrase generator
├── public/
│   ├── css/
│   │   └── style.css         # Futuristic cyber-command theme, radar sweeps, print styles & glow effects
│   ├── js/
│   │   └── app.js            # Frontend orchestrator, API clients, LocalStorage history, and report exports
│   ├── index.html            # Welcome landing page (/)
│   ├── dashboard.html        # Core Threat Scanner & Password Lab Dashboard (/dashboard)
│   ├── official-links.html   # Pre-registered authentic reputation baseline links (/official-links)
│   ├── session-history.html  # Searchable & filterable local audit scan records (/session-history)
│   ├── security-academy.html # Defensive intelligence & cyber safety academy (/security-academy)
│   └── scanner.html          # Clean alias redirect to /dashboard
├── .env                      # Active environment configuration
├── .env.example              # Template configuration
├── package.json              # Project dependencies, scripts, and engine specifications
├── server.js                 # Express server bootstrap, multi-page router, and Vercel serverless export
└── README.md                 # Complete architectural documentation and viva presentation guide
```

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend UI** | HTML5, Tailwind CSS, FontAwesome 6, Google Fonts (Orbitron & JetBrains Mono), Responsive Viewports |
| **Client Audio & Visuals** | Web Audio API (real-time synthesizer alerts), HTML5 Canvas, SVG animated circular gauges |
| **Backend & APIs** | Node.js (v18+), Express.js, Multer (memory buffer upload sandboxing) |
| **Security & Middleware** | Helmet HTTP headers, Cross-Origin Resource Sharing (CORS), Morgan logger |
| **Database & Persistence** | MongoDB Atlas via Mongoose with transparent in-memory repository fallback + Client LocalStorage |
| **Algorithms & Cryptography** | Node Crypto (MD5, SHA-1, SHA-256), Shannon Entropy ($H(X) = -\sum P(x) \log_2 P(x)$), Damerau-Levenshtein Distance |
| **Frameworks & Taxonomy** | MITRE ATT&CK® Enterprise Matrix, Diceware Cryptographic Passphrase Logic |

---

## 🚀 Step-by-Step Installation & Setup

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher recommended)
- **npm** (comes bundled with Node.js)

### 2. Install Dependencies
Open PowerShell or your preferred terminal in the project directory:
```powershell
npm install
```

### 3. Configure Environment Variables
Verify your `.env` file exists in the root folder (a template is provided in `.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/cybervigil?retryWrites=true&w=majority
DB_FALLBACK=true
```

### 4. Start the Application
Run the start command:
```powershell
npm start
```

For live code auto-reload during development:
```powershell
npm run dev
```

### 5. Access the Web Application
Open your browser and navigate to:
```
http://localhost:5000
```

---

## ☁️ Connecting to MongoDB Atlas (Cloud Database)

CyberVigil AI connects to any MongoDB Atlas cloud database cluster:

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in or create a free account.
2. Create a free **M0 Shared Cluster**.
3. Under **Database Access**, create a database user (e.g., username `admin`, choose a secure password).
4. Under **Network Access**, click **Add IP Address** and select **Allow Access from Anywhere** (`0.0.0.0/0`) or your local IP.
5. In your cluster dashboard, click **Connect** -> **Drivers** (Node.js).
6. Copy the connection string and paste it into your `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://admin:YourPasswordHere@cluster0.abcde.mongodb.net/cybervigil?retryWrites=true&w=majority
   ```
7. Restart the server with `npm start`. You will see:
   ```
   ✓ [MongoDB Atlas] Connected securely to host: cluster0-shard-00-00.abcde.mongodb.net
   ```

> **Zero-Downtime Guarantee:** If `MONGODB_URI` contains placeholder values or is left unset, CyberVigil AI automatically activates its **High-Performance Resilient In-Memory Engine**. All scan logging, audit trails, and statistics work seamlessly out of the box with zero runtime errors!

---

## 🎯 Core Architectural Features

### 1. Multi-Vector URL & Phishing Threat Engine
- **Target Normalization:** Strips deceptive prefixes, detects double slashes, and resolves URL ports and schemes.
- **Scan Depth Modes:** Supports **Quick Scan** (fast heuristic triage for instant analysis) and **Complete Scan** (full deep inspection across all 8 security heuristic layers).
- **Brand Impersonation & Typosquatting:** Evaluates mathematical Damerau-Levenshtein distances and homoglyphs against protected global brands (e.g., Google, PayPal, Amazon, Microsoft, Netflix, Apple, Binance, Steam, SBI, Flipkart).
- **Shannon Entropy Analysis:** Computes domain and path character entropy to detect Domain Generation Algorithms (DGA).
- **High-Abuse TLD Auditing:** Flags disposable or high-spam top-level domains (`.xyz`, `.top`, `.tk`, `.click`, `.buzz`, `.cfd`, `.rest`, `.icu`).
- **IP Target Detection:** Flags raw IPv4, IPv6, octal, hex, and DWORD addresses used to bypass DNS domain blocking.
- **Explainable Findings:** Generates a 0–100 Threat Score, Severity Badge (LOW, MEDIUM, HIGH, CRITICAL), and step-by-step heuristic rule breakdown.

### 2. Detailed Scan Details & Systematic Checklist
- **Step-by-Step Security Checklist:** Evaluates 8 sequential security inspection steps:
  1. *Transport & SSL Protocol* — Enforced HTTPS & standard TLS port validation.
  2. *Canonical Host Routing* — Hostname syntax and subdomain depth.
  3. *Typosquatting & Homoglyphs* — Mathematical distance against protected brands.
  4. *TLD Namespace Reputation* — Detection of high-abuse disposable TLDs.
  5. *IP Host Concealment* — Identification of raw IP literals and direct host bypasses.
  6. *Shannon Entropy Randomness* — Character randomness metric for DGA detection.
  7. *Deceptive Query & Traps* — Detection of credential harvesting and redirect traps.
  8. *Threat Taxonomy Mapping* — MITRE ATT&CK adversarial tactic mapping.
- **Matched Threat Reasons & Root Causes:** Explainable finding cards for any flagged heuristic detailing rule name, vector category, root-cause rationale, and SOC remediation advice. If all checks pass, renders a prominent "All 8 Defense Layers Cleared" verified trust clearance banner.

### 3. Security & Content Tool Suite (12 Modules)
An integrated suite of forensic analyzers with responsive grid layouts and an Interactive Tool Workbench Modal:
1. **Domain & DNS Resolver:** Live resolution of authoritative A, AAAA, MX, and TXT DNS records via `/api/tools/dns`.
2. **SSL/TLS Cert Inspector:** Live port 443 TLS handshake detailing issuer CA, validity window, days to expiry, and SHA-256 fingerprint via `/api/tools/ssl`.
3. **IP & Subnet Lookup:** IPv4 vs. IPv6 analysis, RFC 1918 private vs. public scope detection, and reverse PTR DNS lookups via `/api/tools/ip`.
4. **QR Quishing Analyzer:** Audits QR code payloads for deceptive tokens, with a 1-click **"Send to Deep Scanner"** button.
5. **Safe QR Code Generator:** Client-side rendered clean SVG QR codes with zero third-party telemetry tracking and 1-click download.
6. **Encode / Decode Studio:** Multi-layer encoder/decoder for Base64 (UTF-8 safe), Hexadecimal, URL percent-encoding, and intelligent **Auto-Detect**.
7. **Hidden Unicode & RLO Detector:** Unmasks zero-width spaces (`U+200B`, `U+FEFF`), Right-to-Left Override (`U+202E`), and Cyrillic homoglyphs with copyable sanitized output.
8. **Phishing Lure Analyzer:** Evaluates email/SMS messages for urgency cues, coercive payment threats, and calculates a Lure Severity Score (0–100).
9. **Deep URL Anatomy Parser:** Dissects Scheme, UserInfo credentials, Hostname, Subdomains, Port, Path tokens, and structured Query Parameter tables.
10. **Crypto Hash Generator:** Simultaneously computes SHA-256, SHA-512, SHA-1, and MD5 checksums with one-click copy buttons.
11. **JWT Token Debugger:** Decodes Base64Url headers & payload claims, checks expiration timestamps (`exp`), and flags critical `alg: none` flaws.
12. **Timestamp & Epoch Converter:** Bidirectional conversion between Unix epoch timestamps and human UTC / Local dates with relative age indicators.

### 4. File & Binary Payload Risk Inspector
- **Memory Buffer Sandboxing:** Files up to 25MB are inspected directly in RAM (`multer.memoryStorage()`) without writing untrusted binaries to the server's hard drive.
- **Magic Byte Identification:** Inspects header signatures for Windows PE (`MZ`), Linux ELF, macOS Mach-O, OLE2 compounds, PDF documents, and archives.
- **MIME & Extension Mismatch:** Detects executables disguised as images or documents (e.g., an EXE file renamed to `report.png`).
- **Spearphishing Masquerade Defense:** Intercepts Unicode Right-to-Left Override (`\u202E`) tricks and double extensions (`invoice.pdf.exe`).
- **Byte Shannon Entropy (0.0 to 8.0):** Quantifies binary randomness to expose packed malware (UPX), encrypted shellcodes, and ransomware payloads.
- **Exploit & Script Signatures:** Identifies PowerShell download cradles, process injection APIs (`VirtualAlloc`, `CreateRemoteThread`), and volume shadow-copy deletion commands (`vssadmin delete shadows`).

### 5. Smart Password & Credential Hardening Lab
- **Real-Time Entropy Metrics:** Calculates bit entropy ($L \times \log_2(N)$) and brute-force crack-time estimates based on GPU cluster capabilities ($10^{11}$ guesses/sec).
- **Breach Pattern & Predictability Checks:** Scans against known breached password corpuses, sequential keyboard walks (`qwerty`, `123456`), and dictionary patterns.
- **One-Click Credential Generator:** Generates **16-Character High-Entropy**, **4-Word Diceware Passphrases** (e.g. `orbital-falcon-cipher-vertex-42`), or **20-Character Military Grade** credentials with one-click clipboard copying.
- **Cyber Hygiene Guidelines:** Clear advice on passphrases, length vs. complexity, credential compartmentalization, and 2FA.

### 6. Filterable LocalStorage Scan History
- **Client-Side Persistence (`cybervigil_scan_history_v2`):** Stores scan history securely in the browser's LocalStorage, maintaining privacy across browser reloads without server tracking.
- **Real-Time Search & Filtering:** Filter records by keyword search (URL, domain, filename, risk), target type (All, URLs, Files), and severity verdict (Critical, Suspicious, Clean).
- **One-Click Actions:** Export full history as JSON, purge local records, or re-scan any historical target directly.

### 7. One-Click Downloadable & Printable Security Audit Reports
- **JSON Security Audit (`#download-json-btn`):** Generates and downloads a structured, machine-readable JSON security report containing target specifications, threat scores, cryptographic hashes, heuristic matrix, MITRE ATT&CK techniques, and SOC remediation protocols.
- **Printable / PDF Executive Report (`#print-report-btn`):** Renders a high-contrast executive summary and opens the print dialog for immediate physical printing or "Save as PDF".
- **Visual Capture (`#download-pdf-btn`, `#download-jpg-btn`):** High-resolution rasterized capture of the threat verdict card.

### 8. Cybersecurity Awareness & Defensive Academy
- **Phishing Anatomy Breakdown:** Visual guide on spotting subdomain tricks, typosquatting, and deceptive login portals.
- **Social Engineering Defense:** Guidance on spearphishing, business email compromise (BEC), and fake invoice payloads.
- **SOC Incident Mitigation Protocols:** Step-by-step containment procedures for compromised endpoints and leaked credentials.

---

## 📡 REST API Documentation

### 1. Scan URL Target
- **Endpoint:** `POST /api/scan/url` (or `POST /api/analyze/url`)
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "url": "http://secure-paypal-verification.servehttp.com/login.php"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "targetType": "url",
    "target": "http://secure-paypal-verification.servehttp.com/login.php",
    "threatScore": 100,
    "status": "MALICIOUS",
    "riskLevel": "CRITICAL",
    "verdict": "CRITICAL THREAT / PHISHING",
    "summary": "CRITICAL THREAT DETECTED: This URL exhibits severe indicators...",
    "indicators": {
      "clean": ["Valid DNS FQDN Addressing"],
      "suspicious": ["Unencrypted HTTP Scheme", "High Hostname Entropy"],
      "malicious": ["Brand Impersonation Target: PayPal"]
    },
    "hashes": {
      "md5": "...",
      "sha1": "...",
      "sha256": "9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72"
    },
    "heuristics": [
      {
        "category": "Brand Protection",
        "name": "Target Impersonation",
        "status": "FAIL",
        "description": "Unauthorized reference to PayPal in host or path."
      }
    ],
    "mitreAttack": ["T1036.007 - Masquerading", "T1566.002 - Spearphishing Link"]
  }
  ```

### 2. Scan File Payload
- **Endpoint:** `POST /api/scan/file` (or `POST /api/analyze/file`)
- **Headers:** `multipart/form-data`
- **Body:** `payload` (File binary, max 25MB)
- **Response:** Returns threat score (0–100), risk level, Shannon byte entropy, MIME identification, cryptographic hashes, and matched exploit signatures.

### 3. Analyze Password Strength & Entropy
- **Endpoint:** `POST /api/password/analyze`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "password": "SolarFalcon#2026!"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "analysis": {
      "score": 90,
      "strength": "Very Strong",
      "severity": "LOW",
      "entropy": 87,
      "crackTimeDisplay": "Centuries (Mathematically Unbreakable)",
      "characterCount": 17,
      "characterPoolSize": 95,
      "findings": [...],
      "suggestions": [...]
    }
  }
  ```

### 4. Generate Strong Password or Passphrase
- **Endpoint:** `GET /api/password/generate?type=complex&length=16`
- **Query Parameters:** `type` (`complex`, `passphrase`, `ultra`), `length` (8–64), `words` (3–8)
- **Response:**
  ```json
  {
    "success": true,
    "type": "complex",
    "password": "^3yYN8?pyAP#*@pY9D",
    "length": 16,
    "entropy": 105,
    "crackTimeDisplay": "Centuries"
  }
  ```

### 5. Get Real-Time Threat Telemetry
- **Endpoint:** `GET /api/telemetry`
- **Response:** Returns active threat vector counts, engine version, and operational status.

### 6. Get Historical Scans
- **Endpoint:** `GET /api/scans/history?limit=25`
- **Response:** Array of historical scan logs.

### 7. Engine Health Probe
- **Endpoint:** `GET /api/health`
- **Response:** Service operational status, uptime, and database connection state.

### 8. Resolve Domain DNS Records
- **Endpoint:** `POST /api/tools/dns`
- **Request Body:** `{ "domain": "google.com" }`
- **Response:**
  ```json
  {
    "success": true,
    "domain": "google.com",
    "records": {
      "a": ["142.251.221.206"],
      "aaaa": ["2404:6800:4007:831::200e"],
      "mx": [{ "exchange": "smtp.google.com", "priority": 10 }],
      "txt": ["v=spf1 include:_spf.google.com ~all"]
    },
    "resolvedAt": "2026-11-29T13:10:00.000Z"
  }
  ```

### 9. Inspect SSL/TLS Certificate
- **Endpoint:** `POST /api/tools/ssl`
- **Request Body:** `{ "domain": "google.com" }`
- **Response:**
  ```json
  {
    "success": true,
    "domain": "google.com",
    "subject": "*.google.com",
    "issuer": "Google Trust Services",
    "validFrom": "Oct 20 2026",
    "validTo": "Jan 12 2027",
    "daysRemaining": 58,
    "fingerprint256": "43:B5:7D:...",
    "isExpired": false,
    "inspectedAt": "2026-11-29T13:10:00.000Z"
  }
  ```

### 10. IP & Subnet Forensics
- **Endpoint:** `POST /api/tools/ip`
- **Request Body:** `{ "ip": "8.8.8.8" }`
- **Response:**
  ```json
  {
    "success": true,
    "ip": "8.8.8.8",
    "version": "IPv4",
    "type": "Public Internet",
    "isPrivate": false,
    "isLoopback": false,
    "reverseDns": ["dns.google"],
    "inspectedAt": "2026-11-29T13:10:00.000Z"
  }
  ```

---

## 🌐 Vercel Serverless & Production Deployment

`server.js` exports the configured Express application via `module.exports = app;`, making CyberVigil AI 100% compatible with Vercel Serverless Functions and traditional Node.js process managers (PM2, Docker, systemd) without modification:

1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. The serverless router automatically detects `server.js` and serves all API routes and public static files seamlessly.

---

## 🎓 Project Viva & Presentation Guide

### 1. Project Title & Problem Statement
- **Title:** *CyberVigil AI: An Intelligent Multi-Vector Threat Intelligence & Payload Sandbox Engine.*
- **Problem Statement:** Traditional antivirus solutions rely heavily on static signature databases that fail against zero-day phishing domains and obfuscated scripts. CyberVigil AI applies heuristic pattern extraction, Shannon entropy evaluation, and brand masquerading detection to uncover unknown threats before execution.

### 2. Key Theoretical Concepts to Explain

#### A. Shannon Entropy in Cybersecurity
- **Formula:** $H(X) = -\sum_{i=1}^{n} P(x_i) \log_2 P(x_i)$
- **Application:** Measures the randomness of bytes in a payload or characters in a domain name.
  - Normal text / code has an entropy of ~`2.0` to `5.5`.
  - Obfuscated, encrypted, or packed malware (e.g. UPX, Cobalt Strike beacons) has an entropy of **`> 7.0`**, indicating non-natural distribution.

#### B. Heuristics vs. Signature Matching
- **Signatures:** Match exact byte sequences or hashes (e.g., MD5/SHA-256). Fast, but fail if an attacker changes a single byte.
- **Heuristics:** Analyze structural attributes, behavior patterns, and linguistic indicators (e.g., presence of `powershell -enc`, double extensions, IP literals, punycode).

#### C. MITRE ATT&CK® Framework
- An internationally recognized knowledge base of adversary tactics and techniques based on real-world observations.
- In CyberVigil AI, we map detected heuristics directly to MITRE IDs (e.g., `T1566.002` for Spearphishing Link, `T1036.007` for Masquerading Double File Extensions).

### 3. Top Expected Viva Questions & Answers

**Q1: How does CyberVigil AI detect phishing links that haven't been reported yet?**  
*Answer:* Through multi-layered heuristic analysis. We dissect the domain into root and subdomains, compute character entropy, inspect the TLD abuse rating, check if trusted brand names appear outside their legitimate root domains, and detect punycode (`xn--`) homograph tricks.

**Q2: What is the purpose of computing SHA-256 and MD5 hashes?**  
*Answer:* Cryptographic hashing produces a unique digital fingerprint of the target or payload. If the file is altered by even one bit, the hash changes completely (avalanche effect). These hashes allow threat analysts to query global threat databases (like VirusTotal or AlienVault OTX) without uploading the original sensitive payload.

**Q3: How does the application handle database failures?**  
*Answer:* CyberVigil AI implements a resilient Repository Pattern in `models/ScanLog.js` and `config/db.js`. If MongoDB Atlas is unreachable or the connection string is omitted, it automatically falls back to an in-memory data store, ensuring 100% uninterrupted uptime during evaluation.

**Q4: Why is Multer memory storage used instead of saving files to the hard drive?**  
*Answer:* Storing untrusted executable payloads directly on the server's disk presents a severe security risk (drive-by execution or unauthorized web access). By reading files directly into a memory buffer (`multer.memoryStorage()`), the engine performs static analysis safely in volatile RAM without persisting malicious binaries to the host filesystem.

---

### 🛡️ CyberVigil AI — Enterprise Threat Intelligence Network © 2026
