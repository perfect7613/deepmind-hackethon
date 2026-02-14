import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { env } from "./config/env";
import routes from "./routes";
import { errorHandler } from "./middleware/error";
import { auth } from "./config/firebase";
import { createVoiceSession, sendAudio, sendText, closeVoiceSession, hasActiveSession } from "./voice/session";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "VoiceKaam API is running" });
});

// All routes under /api
app.use("/api", routes);

// Global error handler
app.use(errorHandler);

// ── Socket.IO voice streaming ──

io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("No token"));
  try {
    const decoded = await auth.verifyIdToken(token);
    socket.data.uid = decoded.uid;
    next();
  } catch {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.uid as string;
  console.log(`Socket connected: ${userId}`);

  socket.on("voice:start", async (data: { role: string }) => {
    try {
      await createVoiceSession(userId, data.role, {
        onAudio: (audioData, mimeType) => {
          socket.emit("voice:audio", { audio: audioData, mimeType });
        },
        onText: (text) => {
          socket.emit("voice:text", { text });
        },
        onError: (error) => {
          socket.emit("voice:error", { error });
        },
        onClose: () => {
          socket.emit("voice:ended");
        },
      });
      socket.emit("voice:ready");
    } catch (err: any) {
      console.error("Voice start error:", err.message);
      socket.emit("voice:error", { error: "Failed to start voice session" });
    }
  });

  socket.on("voice:audio", (data: { audio: string; mimeType?: string }) => {
    sendAudio(userId, data.audio, data.mimeType);
  });

  socket.on("voice:text", (data: { text: string }) => {
    sendText(userId, data.text);
  });

  socket.on("voice:stop", () => {
    closeVoiceSession(userId);
  });

  socket.on("disconnect", () => {
    closeVoiceSession(userId);
    console.log(`Socket disconnected: ${userId}`);
  });
});

httpServer.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`);
});

