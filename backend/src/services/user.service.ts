import { db } from "../config/firebase";
import { User, WorkerProfile } from "../types";
import admin from "firebase-admin";

const users = db.collection("users");
const workerProfiles = db.collection("worker_profiles");

export async function createUser(uid: string, data: Omit<User, "id" | "createdAt" | "isVerified">) {
  const user = { ...data, isVerified: false, createdAt: admin.firestore.FieldValue.serverTimestamp() };
  await users.doc(uid).set(user);
  return { id: uid, ...user };
}

export async function getUserById(uid: string) {
  const doc = await users.doc(uid).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as User;
}

export async function updateUser(uid: string, data: Partial<User>) {
  await users.doc(uid).update(data);
}

// Worker profile

export async function createWorkerProfile(userId: string, data: Omit<WorkerProfile, "userId" | "ratingAvg" | "totalJobsCompleted" | "totalReviews" | "completionRate" | "repeatHireCount" | "isVerifiedWorker">) {
  const profile: WorkerProfile = {
    userId,
    ...data,
    ratingAvg: 0,
    totalJobsCompleted: 0,
    totalReviews: 0,
    completionRate: 100,
    repeatHireCount: 0,
    isVerifiedWorker: false,
  };
  await workerProfiles.doc(userId).set(profile);
  return profile;
}

export async function getWorkerProfile(userId: string) {
  const doc = await workerProfiles.doc(userId).get();
  if (!doc.exists) return null;
  return doc.data() as WorkerProfile;
}

export async function updateWorkerProfile(userId: string, data: Partial<WorkerProfile>) {
  await workerProfiles.doc(userId).update(data);
}

export async function getWorkerPortfolio(workerId: string) {
  const [user, profile] = await Promise.all([
    getUserById(workerId),
    getWorkerProfile(workerId),
  ]);
  if (!user || !profile) return null;
  return { user, profile };
}

export async function searchWorkers(filters: { skill?: string; city?: string; available?: boolean; limit?: number }) {
  let query: FirebaseFirestore.Query = workerProfiles;

  if (filters.skill) query = query.where("skills", "array-contains", filters.skill);
  if (filters.available !== undefined) query = query.where("availableToday", "==", filters.available);

  const snap = await query.limit(filters.limit || 20).get();
  const results: Array<{ user: User; profile: WorkerProfile }> = [];

  for (const doc of snap.docs) {
    const profile = doc.data() as WorkerProfile;
    const user = await getUserById(doc.id);
    if (!user) continue;
    if (filters.city && user.city !== filters.city) continue;
    results.push({ user, profile });
  }

  // Sort by rating descending
  results.sort((a, b) => b.profile.ratingAvg - a.profile.ratingAvg);
  return results;
}

