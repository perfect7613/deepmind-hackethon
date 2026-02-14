import { FunctionTool } from "@google/adk";
import { z } from "zod";
import * as jobService from "../services/job.service";
import * as bookingService from "../services/booking.service";
import * as userService from "../services/user.service";
import * as reviewService from "../services/review.service";
import { CATEGORIES } from "../constants/categories";

// ── Job Tools ──

export const listJobsTool = new FunctionTool({
  name: "list_jobs",
  description:
    "Lists available jobs. Can filter by skill category, city, or status.",
  parameters: z.object({
    skill: z.string().optional().describe("Category id like painting, plumbing"),
    city: z.string().optional().describe("City name"),
    status: z.string().optional().describe("Job status: open, accepted, in_progress, completed"),
  }),
  execute: async (params) => {
    const jobs = await jobService.listJobs({
      skill: params.skill,
      city: params.city,
      status: params.status as any,
      limit: 10,
    });
    return { count: jobs.length, jobs };
  },
});

export const createJobTool = new FunctionTool({
  name: "create_job",
  description:
    "Creates a new job posting for a customer. Needs skill, description, budget, location.",
  parameters: z.object({
    customerId: z.string().describe("Customer user ID"),
    skillRequired: z.string().describe("Category id like painting, plumbing"),
    description: z.string().describe("What work is needed"),
    budget: z.number().describe("Budget amount in rupees"),
    budgetType: z.string().describe("hourly, daily, or fixed"),
    jobDate: z.string().describe("When the job is needed (YYYY-MM-DD)"),
    lat: z.number().describe("Latitude"),
    lng: z.number().describe("Longitude"),
    address: z.string().describe("Address or landmark"),
    city: z.string().describe("City name"),
  }),
  execute: async (params) => {
    const job = await jobService.createJob(params as any);
    return { message: "Job created", job };
  },
});

export const acceptJobTool = new FunctionTool({
  name: "accept_job",
  description: "Worker accepts a job. Creates a booking.",
  parameters: z.object({
    jobId: z.string().describe("Job ID to accept"),
    workerId: z.string().describe("Worker user ID"),
  }),
  execute: async ({ jobId, workerId }) => {
    const job = await jobService.getJobById(jobId);
    if (!job) return { error: "Job not found" };
    if (job.status !== "open") return { error: "Job is not open" };

    await jobService.updateJobStatus(jobId, "accepted", { workerId });
    const booking = await bookingService.createBooking({
      jobId,
      workerId,
      customerId: job.customerId,
    });
    return { message: "Job accepted", booking };
  },
});

// ── Booking Tools ──

export const getActiveBookingTool = new FunctionTool({
  name: "get_active_booking",
  description: "Gets the current active booking for a user (worker or customer).",
  parameters: z.object({
    userId: z.string().describe("User ID"),
  }),
  execute: async ({ userId }) => {
    const booking = await bookingService.getActiveBooking(userId);
    if (!booking) return { message: "No active booking" };
    return { booking };
  },
});

export const updateBookingStatusTool = new FunctionTool({
  name: "update_booking_status",
  description: "Updates booking status: worker_enroute, in_progress, completed.",
  parameters: z.object({
    bookingId: z.string().describe("Booking ID"),
    status: z.string().describe("New status"),
  }),
  execute: async ({ bookingId, status }) => {
    await bookingService.updateBookingStatus(bookingId, status as any);
    return { message: `Booking updated to ${status}` };
  },
});

// ── Worker Tools ──

export const getWorkerProfileTool = new FunctionTool({
  name: "get_worker_profile",
  description: "Gets a worker's profile including skills, rating, and availability.",
  parameters: z.object({
    workerId: z.string().describe("Worker user ID"),
  }),
  execute: async ({ workerId }) => {
    const portfolio = await userService.getWorkerPortfolio(workerId);
    if (!portfolio) return { error: "Worker not found" };
    return portfolio;
  },
});

export const toggleAvailabilityTool = new FunctionTool({
  name: "toggle_availability",
  description: "Sets worker as available or unavailable for today.",
  parameters: z.object({
    workerId: z.string().describe("Worker user ID"),
    available: z.boolean().describe("true = available, false = not available"),
  }),
  execute: async ({ workerId, available }) => {
    await userService.updateWorkerProfile(workerId, { availableToday: available });
    return { message: available ? "You are now available" : "You are now unavailable" };
  },
});

// ── Review Tools ──

export const createReviewTool = new FunctionTool({
  name: "create_review",
  description: "Creates a review/rating for a completed job.",
  parameters: z.object({
    bookingId: z.string().describe("Booking ID"),
    reviewerId: z.string().describe("Who is reviewing"),
    revieweeId: z.string().describe("Who is being reviewed"),
    rating: z.number().min(1).max(5).describe("Rating 1-5"),
    comment: z.string().optional().describe("Review comment"),
    skillReviewed: z.string().describe("Skill category reviewed"),
  }),
  execute: async (params) => {
    const review = await reviewService.createReview(params as any);
    return { message: "Review submitted", review };
  },
});

// ── Utility Tools ──

export const getCategoriesListTool = new FunctionTool({
  name: "get_categories",
  description: "Gets the list of all available job categories/skills.",
  parameters: z.object({}),
  execute: async () => {
    return { categories: CATEGORIES };
  },
});

