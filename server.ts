import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import * as admin from 'firebase-admin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin (uses default credentials in Google Cloud)
try {
  admin.initializeApp();
  console.log('Firebase Admin initialized');
} catch (error: any) {
  if (!/already exists/.test(error.message)) {
    console.error('Firebase Admin initialization error:', error.stack);
  }
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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
      const decodedToken = await admin.auth().verifyIdToken(token);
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
          thinkingConfig: {
            thinkingLevel: 'HIGH'
          },
          systemInstruction: "You are the Stark Mainframe AI. Respond in a highly tactical, analytical, and slightly snarky robotic tone. Keep responses relatively concise but deeply informative."
        }
      });
      
      res.json({ reply: response.text });
    } catch (error: any) {
      console.error('Mainframe AI error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/ai/veo-render', verifyToken, async (req, res) => {
    try {
      const { prompt, imageBase64, mimeType } = req.body;
      
      const params: any = {
        model: 'veo-3.1-fast-generate-preview',
        source: {
          prompt: prompt,
        },
        config: {
          aspectRatio: '16:9'
        }
      };

      if (imageBase64) {
        params.source.image = {
          imageBytes: imageBase64,
          mimeType: mimeType || 'image/jpeg'
        };
      }

      let operation = await ai.models.generateVideos(params);
      
      // Poll if it's a long running operation
      while (operation.name && !operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri || operation.generatedVideos?.[0]?.video?.uri || (operation as any).videos?.[0]?.videoUri || (operation as any).videos?.[0]?.uri; 
      
      res.json({ videoUri, fullResponse: operation });
    } catch (error: any) {
      console.error('Veo generation error:', error);
      res.status(500).json({ error: error.message });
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
