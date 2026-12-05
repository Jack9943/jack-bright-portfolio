const express = require('express');
const nodemailer = require('nodemailer');
const db = require('../config/db');

const router = express.Router();
const inquiryRateMap = new Map();

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
const escapeHtml = (value) => String(value || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const getClientIp = (req) => {
  const directIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  return Array.isArray(directIp) ? directIp[0] : String(directIp).split(',')[0].trim();
};

const isBot = (req) => {
  const honey = req.body?.website ?? req.body?.honeypot ?? '';
  return Boolean(honey) || Boolean(req.body?.message && typeof req.body.message === 'string' && req.body.message.length > 2000);
};

const isWithinRateLimit = (req) => {
  const ip = getClientIp(req);
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const entries = inquiryRateMap.get(ip) || [];
  const recentEntries = entries.filter((timestamp) => now - timestamp < windowMs);

  if (recentEntries.length >= 5) {
    inquiryRateMap.set(ip, recentEntries);
    return false;
  }

  recentEntries.push(now);
  inquiryRateMap.set(ip, recentEntries);
  return true;
};

const sendInquiryEmail = async (payload) => {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  if (!smtpHost || !smtpUser || !process.env.SMTP_PASS || !process.env.NOTIFY_EMAIL) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: Number(smtpPort) === 465,
    auth: {
      user: smtpUser,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: smtpUser,
    to: process.env.NOTIFY_EMAIL,
    replyTo: payload.email,
    subject: `New project inquiry from ${payload.name}`,
    text: `Name: ${payload.name}\nEmail: ${payload.email}\nProject Type: ${payload.project_type}\nBudget: ${payload.budget}\n\nMessage:\n${payload.message}`,
    html: `
      <h3>New project inquiry</h3>
      <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
      <p><strong>Project Type:</strong> ${escapeHtml(payload.project_type)}</p>
      <p><strong>Budget:</strong> ${escapeHtml(payload.budget)}</p>
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(payload.message).replace(/\n/g, '<br>')}</p>
    `,
  });
};

router.post('/api/inquiries', async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const projectType = String(body.project_type || '').trim();
    const budget = String(body.budget || '').trim();
    const message = String(body.message || '').trim();

    if (isBot(req)) {
      return res.status(400).json({ message: 'Your request could not be processed.' });
    }

    if (!name || !email || !projectType || !budget || !message) {
      return res.status(400).json({ message: 'Please complete all contact form fields.' });
    }

    if (name.length > 255 || projectType.length > 100 || budget.length > 100) {
      return res.status(400).json({ message: 'One or more contact fields are too long.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    if (message.length < 8 || message.length > 2000) {
      return res.status(400).json({ message: 'Message must be between 8 and 2000 characters.' });
    }

    if (!isWithinRateLimit(req)) {
      return res.status(429).json({ message: 'You have reached the limit of 5 inquiries per hour.' });
    }

    await db.query(
      'INSERT INTO inquiries (name, email, project_type, budget, message) VALUES (?, ?, ?, ?, ?)',
      [name, email, projectType, budget, message]
    );

    try {
      await sendInquiryEmail({ name, email, project_type: projectType, budget, message });
    } catch (emailError) {
      console.warn('Inquiry email failed but request was still accepted:', emailError.message);
    }

    return res.status(201).json({
      message: 'Thanks! Your inquiry has been sent and I will get back to you soon.',
    });
  } catch (error) {
    console.error('Inquiry submission failed:', error);
    return res.status(500).json({ message: 'Your inquiry could not be sent right now. Please try again later.' });
  }
});

module.exports = router;
