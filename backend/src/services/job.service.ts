import { db } from "../config/firebase";
import { Job, JobStatus } from "../types";
import admin from "firebase-admin";

const jobs = db.collection("jobs");

export async function createJob(data: Omit<Job, "id" | "createdAt" | "status">) {
  const job = {
    ...data,
    status: "open" as JobStatus,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const ref = await jobs.add(job);
  return { id: ref.id, ...job };
}

export async function getJobById(id: string) {
  const doc = await jobs.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Job;
}

export async function listJobs(filters: {
  skill?: string;
  status?: JobStatus;
  city?: string;
  limit?: number;
}) {
  let query: FirebaseFirestore.Query = jobs;

  if (filters.skill) query = query.where("skillRequired", "==", filters.skill);
  if (filters.status) query = query.where("status", "==", filters.status);
  if (filters.city) query = query.where("city", "==", filters.city);

  query = query.orderBy("createdAt", "desc").limit(filters.limit || 20);

  const snap = await query.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Job));
}

export async function getJobsByUser(userId: string, role: "worker" | "customer") {
  const field = role === "customer" ? "customerId" : "workerId";
  const snap = await jobs.where(field, "==", userId).orderBy("createdAt", "desc").get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Job));
}

export async function updateJobStatus(id: string, status: JobStatus, extra: Record<string, any> = {}) {
  await jobs.doc(id).update({ status, ...extra });
}

