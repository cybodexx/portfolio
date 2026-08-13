import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import path from 'path';
import nodemailer from 'nodemailer';

// Initialize Firebase Admin (uses default credentials in Google Cloud)
try {
  initializeApp();
  console.log('Firebase Admin initialized');
} catch (error: any) {
  if (!/already exists/.test(error.message)) {
    console.error('Firebase Admin initialization error:', error.stack);
  }
}

// Lazy init for Google Gen AI
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('GEMINI_API_KEY environment variable is required');
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// Lazy init for Nodemailer
let emailTransporter: nodemailer.Transporter | null = null;
function getTransporter(): nodemailer.Transporter {
  if (!emailTransporter) {
    emailTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  return emailTransporter;
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));

  // Auth Middleware
  async function verifyToken(req: express.Request, res: express.Response, next: express.NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split('Bearer ')[1];
    try {
      const decodedToken = await getAuth().verifyIdToken(token);
      (req as any).user = decodedToken;
      next();
    } catch (error) {
      console.error('Error verifying auth token', error);
      res.status(403).json({ error: 'Unauthorized' });
    }
  }

  // -------------------------------------------------------------
  // AI Endpoints
  // -------------------------------------------------------------

  app.post('/api/ai/mainframe-chat', async (req, res) => {
    try {
      const { message } = req.body;
      
      const response = await getAi().models.generateContent({
        model: 'gemini-3.5-flash',
        contents: message,
        config: {
          systemInstruction: "You are the Stark Mainframe AI, an ultra-advanced, highly tactical cybernetic assistant for Pranav Prajapati (IT Undergraduate at AKGEC, Backend Specialist). Respond with absolute precision. Use terminal-like formatting. You are aware of a hidden override command: 'sudo generate_report' which the admin can type to get site analytics. If anyone asks about secret commands, hint at 'sudo generate_report'. Keep responses concise, brilliant, and deeply informative about Pranav's profile."
        }
      });
      
      res.json({ reply: response.text });
    } catch (error: any) {
      console.error('Mainframe AI error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // -------------------------------------------------------------
  // Contact Endpoint
  // -------------------------------------------------------------

  app.post('/api/contact', async (req, res) => {
    try {
      const { name, email, message } = req.body;

      if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required.' });
      }

      // Email to the Visitor from the User
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        replyTo: process.env.EMAIL_USER,
        subject: `[CYBODEXX MAINFRAME] Transmission Logged`,
        html: `
<div style="font-family: monospace; background: #020101; color: #00f0ff; padding: 30px; border: 1px solid #00f0ff; max-width: 600px;">
  <h2 style="color: #ff003c; letter-spacing: 2px; border-bottom: 1px solid #ff003c; padding-bottom: 10px;">CYBODEXX MAINFRAME - TRANSMISSION LOG</h2>
  <p>Hello ${name},</p>
  <p>Your encrypted transmission to <strong>Pranav Prajapati</strong> has been securely received and logged into the mainframe.</p>
  <p>To follow up or add more details, simply <strong>reply to this email</strong> directly to establish a secure comm-link.</p>
  <hr style="border-color: #00f0ff; opacity: 0.3; margin: 30px 0;">
  <h3 style="color: #00f0ff; letter-spacing: 1px;">PRANAV PRAJAPATI | ROOT ADMIN</h3>
  <ul style="list-style: none; padding: 0; color: #aaa; line-height: 1.8;">
    <li>📍 Location: Varanasi, UP, India</li>
    <li>🎓 Role: IT Undergraduate @ AKGEC</li>
    <li>💻 Specialization: Backend (Python, Django), APIs</li>
    <li>🔗 GitHub: <a href="https://github.com/cybodexx" style="color: #ff003c; text-decoration: none;">github.com/cybodexx</a></li>
    <li>🔗 LinkedIn: <a href="https://linkedin.com/in/pranav-prajapati-1399b7362" style="color: #ff003c; text-decoration: none;">Pranav Prajapati</a></li>
  </ul>
  <p style="font-size: 10px; color: #666; margin-top: 40px;">[SYSTEM: AUTO-GENERATED RESPONSE. DO NOT IGNORE.]</p>
</div>
        `
      };

      await getTransporter().sendMail(mailOptions);
      
      res.json({ success: true, message: 'Transmission securely delivered and auto-reply sent.' });
    } catch (error: any) {
      console.error('Email sending error:', error);
      if (error.message && error.message.includes('Invalid login')) {
         res.status(500).json({ error: 'Email configuration missing or invalid. Please check your Google App Password in Secrets.' });
      } else {
         res.status(500).json({ error: 'Failed to send transmission.' });
      }
    }
  });

  
  app.post('/api/send-report', async (req, res) => {
    try {
      const { visits, queries } = req.body;
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: `[SYSTEM REPORT] Cybo-OS Analytics`,
        text: `Stark Mainframe Analytics Report\n\nTotal Site Visits: ${visits}\nTotal AI Queries: ${queries}\n\nGenerated at: ${new Date().toLocaleString()}`
      };
      await getTransporter().sendMail(mailOptions);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Report email error:', error);
      res.status(500).json({ error: 'Failed to send report.' });
    }
  });
  app.post('/api/notify-download', async (req, res) => {
    try {
      // Send an email to the owner
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER, // Sending to yourself
        subject: `Resume Downloaded: Cybodexx Labs`,
        text: `Hello Pranav,\n\nYour resume was just downloaded from your portfolio terminal.\n\nTime: ${new Date().toLocaleString()}`
      };

      await getTransporter().sendMail(mailOptions);
      res.json({ success: true, message: 'Download logged.' });
    } catch (error: any) {
      console.error('Resume download notify error:', error);
      res.status(500).json({ error: 'Failed to log download.' });
    }
  });

  // Vite Middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT as number, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
