export type Role = "worker" | "customer";
export type JobStatus = "open" | "accepted" | "in_progress" | "completed" | "cancelled";
export type BookingStatus = "confirmed" | "worker_enroute" | "in_progress" | "completed" | "disputed";
export type BudgetType = "hourly" | "daily" | "fixed";

export interface User {
  id: string;
  phoneNumber: string;
  name: string;
  role: Role;
  preferredLanguage: string;
  lat: number;
  lng: number;
  city: string;
  fcmToken?: string;
  isVerified: boolean;
  createdAt: FirebaseFirestore.Timestamp;
}

export interface WorkerProfile {
  userId: string;
  skills: string[];
  dailyRate: number;
  hourlyRate: number;
  ratingAvg: number;
  totalJobsCompleted: number;
  totalReviews: number;
  availableToday: boolean;
  experienceYears: number;
  completionRate: number;
  repeatHireCount: number;
  isVerifiedWorker: boolean;
}

export interface Job {
  id: string;
  customerId: string;
  workerId?: string;
  skillRequired: string;
  description: string;
  budget: number;
  budgetType: BudgetType;
  jobDate: string;
  startTime?: string;
  durationHours?: number;
  lat: number;
  lng: number;
  address: string;
  city: string;
  status: JobStatus;
  createdAt: FirebaseFirestore.Timestamp;
  acceptedAt?: FirebaseFirestore.Timestamp;
}

export interface Booking {
  id: string;
  jobId: string;
  workerId: string;
  customerId: string;
  status: BookingStatus;
  confirmedAt: FirebaseFirestore.Timestamp;
  startedAt?: FirebaseFirestore.Timestamp;
  completedAt?: FirebaseFirestore.Timestamp;
  finalAmount?: number;
}

export interface Review {
  id: string;
  bookingId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string;
  skillReviewed: string;
  language?: string;
  createdAt: FirebaseFirestore.Timestamp;
}

// Express request extension
import { Request } from "express";
export interface AuthRequest extends Request {
  user?: { uid: string; role: Role; };
}

