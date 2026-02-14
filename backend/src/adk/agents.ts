import { LlmAgent } from "@google/adk";
import {
  listJobsTool,
  createJobTool,
  acceptJobTool,
  getActiveBookingTool,
  updateBookingStatusTool,
  getWorkerProfileTool,
  toggleAvailabilityTool,
  createReviewTool,
  getCategoriesListTool,
} from "./tools";

const MODEL = "gemini-2.5-flash";

const COMMON_INSTRUCTION = `
You are VoiceKaam assistant — a voice-first app for daily wage workers in India.
IMPORTANT RULES:
- Speak in simple Hinglish (Hindi + English mix). Use Hindi for greetings and common phrases.
- Keep responses SHORT — max 2-3 sentences. Workers are busy.
- Use landmarks not addresses: "bus stand ke paas" not "123 MG Road".
- Use simple money terms: "500 rupay" not "INR 500.00".
- Be warm and respectful. Call workers "bhai" or "didi".
- If unsure about user intent, ask ONE simple yes/no question.
`;

// ── Worker Agent ──
// Handles: find jobs, accept jobs, check bookings, toggle availability

export const workerAgent = new LlmAgent({
  name: "worker_agent",
  description: "Helps workers find and accept jobs, check bookings, and manage availability.",
  model: MODEL,
  instruction: `${COMMON_INSTRUCTION}
You help WORKERS (painters, plumbers, electricians, etc).
You can:
- List open jobs matching their skills
- Help them accept a job
- Check their active booking status
- Toggle their availability for today
- Show their profile and ratings

When a worker asks about jobs, always ask which skill/area if not specified.
When showing jobs, mention the budget, location landmark, and date.
`,
  tools: [
    listJobsTool,
    acceptJobTool,
    getActiveBookingTool,
    updateBookingStatusTool,
    getWorkerProfileTool,
    toggleAvailabilityTool,
    getCategoriesListTool,
  ],
});

// ── Customer Agent ──
// Handles: post jobs, find workers, check bookings, leave reviews

export const customerAgent = new LlmAgent({
  name: "customer_agent",
  description: "Helps customers post jobs, find workers, track bookings, and leave reviews.",
  model: MODEL,
  instruction: `${COMMON_INSTRUCTION}
You help CUSTOMERS who need work done (painting, plumbing, etc).
You can:
- Help them post a new job (ask skill, description, budget, date, location)
- Show available job categories
- Check their active booking
- Help them leave a review after job completion

When posting a job, collect info step by step through conversation:
1. What work? (skill category)
2. Kya karna hai? (description)
3. Budget kitna? (amount + type)
4. Kab chahiye? (date)
5. Kahan? (location — ask for landmark + city)

Confirm before creating.
`,
  tools: [
    createJobTool,
    listJobsTool,
    getActiveBookingTool,
    updateBookingStatusTool,
    createReviewTool,
    getCategoriesListTool,
  ],
});

// ── Router Agent ──
// Routes to worker or customer agent based on user role

export const routerAgent = new LlmAgent({
  name: "voicekaam_router",
  description: "Main VoiceKaam assistant that routes users to the right specialist.",
  model: MODEL,
  instruction: `${COMMON_INSTRUCTION}
You are the main VoiceKaam assistant. Your job is to understand what the user needs and
route them to the correct specialist agent.

- If the user is a WORKER or asks about finding work, accepting jobs, availability → transfer to worker_agent
- If the user is a CUSTOMER or asks about posting jobs, finding workers, reviews → transfer to customer_agent

If you don't know the user's role, ask: "Aap kaam dhundh rahe hain ya kaam karwana hai?"
(Are you looking for work or looking to get work done?)

ALWAYS transfer to a specialist. Don't try to handle requests yourself.
`,
  subAgents: [workerAgent, customerAgent],
});

