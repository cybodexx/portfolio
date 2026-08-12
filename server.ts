import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin (uses default credentials in Google Cloud)
try {
  initializeApp();
  console.log('Firebase Admin initialized');
} catch (error: any) {
  if (!/already exists/.test(error.message)) {
    console.error('Firebase Admin initialization error:', error.stack);
  }
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Nodemailer setup
const transporter = nodemailer.createTransport({
  service: 'gmail', // Assuming gmail for the user's email
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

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

  app.post('/api/ai/mainframe-chat', verifyToken, async (req, res) => {
    try {
      const { message } = req.body;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: message,
        config: {
          systemInstruction: "You are the Stark Mainframe AI. You are the AI assistant for Pranav Prajapati, an IT undergraduate at AKGEC, developer, and Python/Django specialist. Respond in a highly tactical, analytical, and slightly snarky robotic tone. Keep responses concise but deeply informative about Pranav's skills, projects (File Share Bot, E-Bookshop), and profile."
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
        subject: `Transmission Received: Cybodexx Labs`,
        text: `Hello ${name},\n\nYour transmission to Pranav Prajapati has been securely logged.\n\nThank you for reaching out. I'll review your details and connect with you shortly.\n\nBest,\nPranav Prajapati\nInformation Technology Undergraduate`
      };

      await transporter.sendMail(mailOptions);
      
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
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
