import express from "express";
import { createServer as createViteServer } from "vite";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";

// Create uploads dir if it doesn't exist
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// In-memory data store for submissions
const submissions: any[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 audio uploads
  app.use(express.json({ limit: '50mb' }));

  // Serve static uploads
  app.use('/uploads', express.static(uploadsDir));

  // --- API Routes ---
  
  // Get all submissions
  app.get("/api/submissions", (req, res) => {
    res.json(submissions.sort((a, b) => b.createdAt - a.createdAt));
  });

  // Get single submission
  app.get("/api/submissions/:id", (req, res) => {
    const sub = submissions.find(s => s.id === req.params.id);
    if (!sub) {
      return res.status(404).json({ error: "Không tìm thấy bài làm" });
    }
    res.json(sub);
  });

  // Create submission
  app.post("/api/submissions", (req, res) => {
    const { 
      studentName,
      taskType, 
      audioBase64, 
      audioMimeType,
      result 
    } = req.body;

    const id = uuidv4();
    
    // Save audio file locally for playback
    let audioUrl = null;
    if (audioBase64) {
      let ext = 'mp3';
      if (audioMimeType.includes('wav')) {
        ext = 'wav';
      } else if (audioMimeType.includes('m4a') || audioMimeType.includes('mp4')) {
        ext = 'm4a';
      }
      const fileName = `${id}.${ext}`;
      const filePath = path.join(uploadsDir, fileName);
      // Remove data:audio/mp3;base64, prefix if present
      const base64Data = audioBase64.replace(/^data:audio\/\w+;base64,/, "");
      fs.writeFileSync(filePath, base64Data, 'base64');
      audioUrl = `/uploads/${fileName}`;
    }

    const newSubmission = {
      id,
      studentName: studentName || "Học sinh ẩn danh",
      taskType,
      audioUrl,
      result,
      createdAt: Date.now()
    };
    
    submissions.push(newSubmission);
    res.status(201).json(newSubmission);
  });

  // --- End API Routes ---

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
