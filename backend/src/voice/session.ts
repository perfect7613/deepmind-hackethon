import { Modality, Session, LiveServerMessage, Type, type FunctionCall } from "@google/genai";
import { ai } from "../config/gemini";
import * as jobService from "../services/job.service";
import * as bookingService from "../services/booking.service";
import * as userService from "../services/user.service";
import * as reviewService from "../services/review.service";
import { CATEGORIES } from "../constants/categories";

// ── Active sessions ──

const activeSessions = new Map<string, Session>();

// ── Tool executors (keyed by function name) ──

function createToolExecutors(userId: string) {
  return {
    list_jobs: async (args: any) => {
      const jobs = await jobService.listJobs({ skill: args.skill, city: args.city, status: args.status, limit: 10 });
      return { count: jobs.length, jobs };
    },
    create_job: async (args: any) => {
      const job = await jobService.createJob({ ...args, customerId: userId });
      return { message: "Job created", job };
    },
    accept_job: async (args: any) => {
      const job = await jobService.getJobById(args.jobId);
      if (!job) return { error: "Job not found" };
      if (job.status !== "open") return { error: "Job is no longer open" };
      await jobService.updateJobStatus(args.jobId, "accepted", { workerId: userId });
      const booking = await bookingService.createBooking({ jobId: args.jobId, workerId: userId, customerId: job.customerId });
      return { message: "Job accepted", booking };
    },
    get_active_booking: async () => {
      const booking = await bookingService.getActiveBooking(userId);
      return booking ? { booking } : { message: "No active booking" };
    },
    update_booking_status: async (args: any) => {
      await bookingService.updateBookingStatus(args.bookingId, args.status);
      return { message: `Booking updated to ${args.status}` };
    },
    get_worker_profile: async (args: any) => {
      const portfolio = await userService.getWorkerPortfolio(args.workerId || userId);
      return portfolio || { error: "Worker not found" };
    },
    toggle_availability: async (args: any) => {
      await userService.updateWorkerProfile(userId, { availableToday: args.available });
      return { message: args.available ? "Ab aap available hain" : "Ab aap unavailable hain" };
    },
    create_review: async (args: any) => {
      const review = await reviewService.createReview({ ...args, reviewerId: userId });
      return { message: "Review submitted", review };
    },
    get_categories: async () => ({ categories: CATEGORIES }),
  } as Record<string, (args: any) => Promise<any>>;
}

// ── Gemini tool declarations (JSON schema format) ──

const S = Type.STRING;
const N = Type.NUMBER;
const B = Type.BOOLEAN;
const O = Type.OBJECT;

const TOOLS = [{
  functionDeclarations: [
    { name: "list_jobs", description: "List available jobs. Filter by skill, city, status.", parameters: { type: O, properties: { skill: { type: S, description: "Category id: painting, plumbing, etc" }, city: { type: S }, status: { type: S } } } },
    { name: "create_job", description: "Create a new job posting.", parameters: { type: O, properties: { skillRequired: { type: S }, description: { type: S }, budget: { type: N }, budgetType: { type: S, description: "hourly, daily, or fixed" }, jobDate: { type: S }, lat: { type: N }, lng: { type: N }, address: { type: S }, city: { type: S } }, required: ["skillRequired", "description", "budget", "budgetType", "jobDate", "address", "city"] } },
    { name: "accept_job", description: "Worker accepts an open job.", parameters: { type: O, properties: { jobId: { type: S } }, required: ["jobId"] } },
    { name: "get_active_booking", description: "Get current active booking for this user.", parameters: { type: O, properties: {} } },
    { name: "update_booking_status", description: "Update booking status.", parameters: { type: O, properties: { bookingId: { type: S }, status: { type: S, description: "worker_enroute, in_progress, completed" } }, required: ["bookingId", "status"] } },
    { name: "get_worker_profile", description: "Get worker profile, skills, rating.", parameters: { type: O, properties: { workerId: { type: S, description: "Worker ID (optional, defaults to current user)" } } } },
    { name: "toggle_availability", description: "Set worker available or unavailable.", parameters: { type: O, properties: { available: { type: B } }, required: ["available"] } },
    { name: "create_review", description: "Leave a review for completed job.", parameters: { type: O, properties: { bookingId: { type: S }, revieweeId: { type: S }, rating: { type: N }, comment: { type: S }, skillReviewed: { type: S } }, required: ["bookingId", "revieweeId", "rating", "skillReviewed"] } },
    { name: "get_categories", description: "List all job categories (painting, plumbing, etc).", parameters: { type: O, properties: {} } },
  ],
}];

// ── Create a voice session ──

export interface VoiceCallbacks {
  onAudio: (audioData: string, mimeType: string) => void;
  onText: (text: string) => void;
  onError: (error: string) => void;
  onClose: () => void;
}

export async function createVoiceSession(userId: string, role: string, callbacks: VoiceCallbacks): Promise<void> {
  if (activeSessions.has(userId)) {
    closeVoiceSession(userId);
  }

  const user = await userService.getUserById(userId);
  const lang = user?.preferredLanguage || "hi";
  const name = user?.name || "bhai";

  const executors = createToolExecutors(userId);

  const session = await ai.live.connect({
    model: "gemini-2.5-flash-preview-native-audio-dialog",
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: `You are VoiceKaam voice assistant for Indian daily wage workers.
User: ${name}, Role: ${role}, Language: ${lang}.
Speak in simple Hinglish. Keep answers SHORT (2-3 sentences max).
Use landmarks for locations. Say money as "500 rupay" not "INR 500".
Be warm — call workers "bhai"/"didi". If unsure, ask ONE yes/no question.
${role === "worker" ? "Help find jobs, accept jobs, check bookings, toggle availability." : "Help post jobs, find workers, check bookings, leave reviews."}`,
      tools: TOOLS as any,
    },
    callbacks: {
      onopen: () => console.log(`Voice session started: ${userId}`),
      onmessage: async (message: LiveServerMessage) => {
        // Handle audio response
        const parts = message.serverContent?.modelTurn?.parts;
        if (parts) {
          for (const part of parts) {
            if (part.inlineData?.data) {
              callbacks.onAudio(part.inlineData.data, part.inlineData.mimeType || "audio/pcm");
            }
            if (part.text) {
              callbacks.onText(part.text);
            }
          }
        }

        // Handle tool calls
        if (message.toolCall?.functionCalls) {
          const responses = [];
          for (const fc of message.toolCall.functionCalls) {
            const fnName = fc.name || "unknown";
            console.log(`Tool call: ${fnName}`, fc.args);
            const executor = executors[fnName];
            let result: any;
            try {
              result = executor ? await executor(fc.args || {}) : { error: `Unknown tool: ${fnName}` };
            } catch (err: any) {
              result = { error: err.message };
            }
            responses.push({ id: fc.id, name: fnName, response: result });
          }
          session.sendToolResponse({ functionResponses: responses });
        }
      },
      onerror: (e: ErrorEvent) => {
        console.error(`Voice error [${userId}]:`, e.message);
        callbacks.onError(e.message);
      },
      onclose: () => {
        console.log(`Voice session closed: ${userId}`);
        activeSessions.delete(userId);
        callbacks.onClose();
      },
    },
  });

  activeSessions.set(userId, session);
}

// ── Send audio to session ──

export function sendAudio(userId: string, audioBase64: string, mimeType = "audio/pcm;rate=16000") {
  const session = activeSessions.get(userId);
  if (!session) return false;

  session.sendRealtimeInput({ audio: new Blob([Buffer.from(audioBase64, "base64")], { type: mimeType }) as any });
  return true;
}

// ── Send text to session (for testing without mic) ──

export function sendText(userId: string, text: string) {
  const session = activeSessions.get(userId);
  if (!session) return false;

  session.sendClientContent({ turns: text });
  return true;
}

// ── Close session ──

export function closeVoiceSession(userId: string) {
  const session = activeSessions.get(userId);
  if (session) {
    session.close();
    activeSessions.delete(userId);
  }
}

// ── Check if session exists ──

export function hasActiveSession(userId: string) {
  return activeSessions.has(userId);
}

