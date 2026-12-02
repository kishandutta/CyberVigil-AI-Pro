const express = require('express');
const router = express.Router();
const multer = require('multer');
const dns = require('dns').promises;
const tls = require('tls');
const net = require('net');
const { scanUrl } = require('../services/urlScanner');
const { scanFile } = require('../services/fileScanner');
const { analyzePassword, generateStrongPassword } = require('../services/passwordScanner');
const ScanRepository = require('../models/ScanLog');
const { getDBStatus } = require('../config/db');

// Multer memory storage configuration (25MB limit)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB max
  }
});

// Common URL analysis handler
async function handleUrlAnalysis(req, res) {
  try {
    const url = req.body.url || req.query.url;
    if (!url || typeof url !== 'string' || url.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid URL to analyze.'
      });
    }

    const mode = req.body.mode || req.query.mode || 'quick';
    const scanResult = scanUrl(url, { mode });
    if (!scanResult.success) {
      return res.status(400).json(scanResult);
    }

    // Persist to MongoDB Atlas (or in-memory fallback)
    const logEntry = await ScanRepository.create({
      targetType: 'url',
      target: scanResult.target,
      threatScore: scanResult.threatScore,
      status: scanResult.status,
      verdict: scanResult.verdict,
      riskLevel: scanResult.riskLevel,
      threatAlert: scanResult.threatAlert,
      summary: scanResult.summary,
      indicators: scanResult.indicators,
      hashes: scanResult.hashes,
      metadata: scanResult.metadata,
      heuristics: scanResult.heuristics,
      mitreAttack: scanResult.mitreAttack
    });

    return res.status(200).json({
      ...scanResult,
      id: logEntry._id,
      storageEngine: getDBStatus().client
    });
  } catch (error) {
    console.error('URL Scan Controller Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Threat Engine Exception: ' + error.message
    });
  }
}

// Common File analysis handler
async function handleFileAnalysis(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file received. Please drag and drop or browse a file to inspect.'
      });
    }

    const mode = (req.body && req.body.mode) || req.query.mode || 'complete';
    const scanResult = scanFile(req.file, { mode });
    if (!scanResult.success) {
      return res.status(400).json(scanResult);
    }

    // Persist to MongoDB Atlas (or in-memory fallback)
    const logEntry = await ScanRepository.create({
      targetType: 'file',
      target: scanResult.target,
      threatScore: scanResult.threatScore,
      status: scanResult.status,
      verdict: scanResult.verdict,
      threatAlert: scanResult.threatAlert,
      riskLevel: scanResult.riskLevel,
      summary: scanResult.summary,
      indicators: scanResult.indicators,
      hashes: scanResult.hashes,
      metadata: scanResult.metadata,
      heuristics: scanResult.heuristics,
      mitreAttack: scanResult.mitreAttack
    });

    return res.status(200).json({
      ...scanResult,
      id: logEntry._id,
      storageEngine: getDBStatus().client
    });
  } catch (error) {
    console.error('File Scan Controller Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Payload Analysis Engine Exception: ' + error.message
    });
  }
}

// Common Password analysis handler
function handlePasswordAnalysis(req, res) {
  try {
    const password = req.body.password || req.query.password;
    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a non-empty password string to analyze.'
      });
    }

    const result = analyzePassword(password);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Password Analysis Controller Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Password Hardening Lab Exception: ' + error.message
    });
  }
}

/**
 * @route   POST /api/scan/url
 * @route   POST /api/analyze/url
 * @desc    Analyze a suspicious URL with heuristics, typosquatting & domain reputation
 */
router.post('/scan/url', handleUrlAnalysis);
router.post('/analyze/url', handleUrlAnalysis);

// Safe upload wrapper so oversized/invalid multipart uploads return clean JSON errors
function uploadPayloadMiddleware(req, res, next) {
  upload.single('payload')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const msg = err.code === 'LIMIT_FILE_SIZE'
        ? 'File exceeds maximum inspection limit of 25MB.'
        : `File upload error: ${err.message}`;
      return res.status(400).json({ success: false, error: msg });
    }
    return res.status(400).json({ success: false, error: err.message || 'Invalid file upload request.' });
  });
}

/**
 * @route   POST /api/scan/file
 * @route   POST /api/analyze/file
 * @desc    Upload & analyze a file payload (scripts, binaries, docs, zips)
 */
router.post('/scan/file', uploadPayloadMiddleware, handleFileAnalysis);
router.post('/analyze/file', uploadPayloadMiddleware, handleFileAnalysis);

/**
 * @route   POST /api/password/analyze
 * @route   POST /api/scan/password
 * @route   POST /api/analyze/password
 * @desc    Analyze password entropy, crack time, breach predictability & hardening advice
 */
router.post('/password/analyze', handlePasswordAnalysis);
router.post('/scan/password', handlePasswordAnalysis);
router.post('/analyze/password', handlePasswordAnalysis);

/**
 * @route   GET /api/password/generate
 * @desc    Generate strong cryptographically secure password or multi-word passphrase
 */
router.get('/password/generate', (req, res) => {
  try {
    const result = generateStrongPassword(req.query);
    return res.json(result);
  } catch (error) {
    console.error('Password Generator Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate strong password: ' + error.message
    });
  }
});

/**
 * @route   GET /api/scans/history
 * @desc    Retrieve real-time audit trail of past scans
 */
router.get('/scans/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 25;
    const { type, status } = req.query;

    const query = {};
    if (type && ['url', 'file'].includes(type)) {
      query.targetType = type;
    }
    if (status && ['CLEAN', 'SUSPICIOUS', 'MALICIOUS'].includes(status)) {
      query.status = status;
    }

    const logs = await ScanRepository.find(query, { limit, sort: { createdAt: -1 } });
    return res.json({
      success: true,
      count: logs.length,
      history: logs,
      dbStatus: getDBStatus()
    });
  } catch (error) {
    console.error('Fetch History Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve threat telemetry logs.'
    });
  }
});

/**
 * @route   GET /api/scans/stats
 * @desc    Telemetry statistics and live metrics
 */
router.get('/scans/stats', async (req, res) => {
  try {
    const stats = await ScanRepository.getStats();
    return res.json({
      success: true,
      stats,
      dbStatus: getDBStatus()
    });
  } catch (error) {
    console.error('Fetch Stats Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve telemetry stats.'
    });
  }
});

/**
 * @route   DELETE /api/scans/clear
 * @desc    Clear scan history for testing
 */
router.delete('/scans/clear', async (req, res) => {
  try {
    await ScanRepository.clearAll();
    return res.json({
      success: true,
      message: 'Threat intelligence logs purged successfully.'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Failed to purge scan logs.'
    });
  }
});

/**
 * @route   GET /api/telemetry
 * @desc    Executive overview of threat engine capabilities, active rules & status
 */
router.get('/telemetry', (req, res) => {
  res.json({
    success: true,
    engine: 'CyberVigil AI Multi-Vector Threat Intelligence Engine',
    version: '2.5.0 Enterprise',
    vectors: [
      'Mathematical Damerau-Levenshtein Typosquatting Analysis',
      'IP Hostname Literal (Dotted, Hex, Octal, DWORD) Detection',
      'High-Abuse Disposable TLD & DGA Shannon Entropy Scrutiny',
      'Binary Magic Bytes (PE, ELF, Mach-O, OLE2, Archive) Inspection',
      'Double Extension & Unicode Right-to-Left Override (RLO) Checks',
      'Real-Time Password Combinatorial Entropy & Crack-Time Estimator'
    ],
    supportedEndpoints: {
      urlScan: 'POST /api/scan/url',
      fileScan: 'POST /api/scan/file',
      passwordAnalyze: 'POST /api/password/analyze',
      passwordGenerate: 'GET /api/password/generate',
      telemetryHistory: 'GET /api/scans/history',
      telemetryStats: 'GET /api/scans/stats'
    },
    database: getDBStatus(),
    timestamp: new Date().toISOString()
  });
});

/**
 * @route   POST /api/tools/dns
 * @desc    DNS Record Resolution Tool (A, AAAA, MX, TXT)
 */
router.post('/tools/dns', async (req, res) => {
  try {
    let domain = req.body.domain || req.query.domain || '';
    domain = domain.trim().replace(/^https?:\/\//i, '').split('/')[0].split(':')[0];
    if (!domain) {
      return res.status(400).json({ success: false, error: 'Please provide a valid domain name.' });
    }

    const records = { domain, a: [], aaaa: [], mx: [], txt: [] };
    
    try {
      const addresses = await dns.lookup(domain, { all: true });
      records.a = addresses.filter(a => a.family === 4).map(a => a.address);
      records.aaaa = addresses.filter(a => a.family === 6).map(a => a.address);
    } catch (e) {}

    try {
      records.mx = await dns.resolveMx(domain);
    } catch (e) {}

    try {
      records.txt = (await dns.resolveTxt(domain)).map(t => t.join(' '));
    } catch (e) {}

    return res.json({
      success: true,
      domain,
      records,
      resolvedAt: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'DNS resolution error: ' + error.message });
  }
});

/**
 * @route   POST /api/tools/ssl
 * @desc    SSL/TLS Certificate Inspection Tool
 */
router.post('/tools/ssl', async (req, res) => {
  let domain = req.body.domain || req.query.domain || '';
  domain = domain.trim().replace(/^https?:\/\//i, '').split('/')[0].split(':')[0];
  if (!domain) {
    return res.status(400).json({ success: false, error: 'Please provide a valid domain name.' });
  }

  const timeoutMs = 6000;
  return new Promise((resolve) => {
    let responded = false;
    const socket = tls.connect(443, domain, { servername: domain, timeout: timeoutMs }, () => {
      const cert = socket.getPeerCertificate();
      socket.end();
      if (responded) return;
      responded = true;

      if (!cert || Object.keys(cert).length === 0) {
        return resolve(res.json({ success: false, error: 'No SSL/TLS certificate returned by host.' }));
      }

      const validTo = new Date(cert.valid_to);
      const daysRemaining = Math.round((validTo - Date.now()) / (1000 * 60 * 60 * 24));
      return resolve(res.json({
        success: true,
        domain,
        subject: cert.subject ? (cert.subject.CN || cert.subject.O || domain) : domain,
        issuer: cert.issuer ? (cert.issuer.O || cert.issuer.CN || 'Unknown') : 'Unknown',
        validFrom: cert.valid_from,
        validTo: cert.valid_to,
        daysRemaining,
        fingerprint256: cert.fingerprint256,
        isExpired: daysRemaining <= 0,
        inspectedAt: new Date().toISOString()
      }));
    });

    socket.on('error', (err) => {
      if (responded) return;
      responded = true;
      return resolve(res.json({ success: false, error: 'SSL inspection error: ' + err.message }));
    });

    socket.on('timeout', () => {
      socket.destroy();
      if (responded) return;
      responded = true;
      return resolve(res.json({ success: false, error: 'SSL connection timed out.' }));
    });
  });
});

/**
 * @route   POST /api/tools/ip
 * @desc    IP Address Inspection & Reverse DNS Tool
 */
router.post('/tools/ip', async (req, res) => {
  try {
    let ip = req.body.ip || req.query.ip || '';
    ip = ip.trim();
    if (!ip) {
      return res.status(400).json({ success: false, error: 'Please provide an IP address.' });
    }

    const isV4 = net.isIPv4(ip);
    const isV6 = net.isIPv6(ip);
    if (!isV4 && !isV6) {
      return res.status(400).json({ success: false, error: 'Invalid IPv4 or IPv6 address format.' });
    }

    let isPrivate = false;
    let isLoopback = false;
    if (isV4) {
      const parts = ip.split('.').map(Number);
      if (parts[0] === 10 || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168)) {
        isPrivate = true;
      }
      if (parts[0] === 127) isLoopback = true;
    } else {
      if (ip === '::1' || ip.startsWith('fe80:')) isLoopback = true;
    }

    let reverseDns = [];
    try {
      reverseDns = await dns.reverse(ip);
    } catch (e) {}

    return res.json({
      success: true,
      ip,
      version: isV4 ? 'IPv4' : 'IPv6',
      type: isLoopback ? 'Loopback / Local' : isPrivate ? 'Private RFC1918' : 'Public Internet',
      isPrivate,
      isLoopback,
      reverseDns,
      inspectedAt: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'IP lookup error: ' + error.message });
  }
});

module.exports = router;
