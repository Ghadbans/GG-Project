const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const PRIVACY_HTML_CANDIDATES = [
  path.join(__dirname, '../public/privacy-policy.html'),
  path.join(__dirname, '../../public/privacy-policy.html'),
];

router.get('/privacy-policy', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  const htmlPath = PRIVACY_HTML_CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (htmlPath) {
    return res.sendFile(htmlPath);
  }
  return res.status(200).send(
    '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Privacy Policy — Global Gate sarl</title></head>' +
    '<body><h1>Global Gate sarl — Privacy Policy</h1>' +
    '<p>For privacy inquiries or data deletion requests, contact <a href="mailto:contact@globalgate.sarl">contact@globalgate.sarl</a>.</p></body></html>'
  );
});

module.exports = router;
