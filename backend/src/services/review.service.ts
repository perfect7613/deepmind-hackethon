import { db } from "../config/firebase";
import { Review } from "../types";
import admin from "firebase-admin";

const reviews = db.collection("reviews");
const workerProfiles = db.collection("worker_profiles");

export async function createReview(data: Omit<Review, "id" | "createdAt">) {
  const review = { ...data, createdAt: admin.firestore.FieldValue.serverTimestamp() };
  const ref = await reviews.add(review);

  // Update worker's average rating
  await recalculateRating(data.revieweeId);

  return { id: ref.id, ...review };
}

export async function getReviewsByUser(userId: string, limit = 20) {
  const snap = await reviews
    .where("revieweeId", "==", userId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
}

async function recalculateRating(userId: string) {
  const snap = await reviews.where("revieweeId", "==", userId).get();
  if (snap.empty) return;

  const total = snap.docs.reduce((sum, d) => sum + (d.data().rating || 0), 0);
  const avg = total / snap.size;

  await workerProfiles.doc(userId).update({
    ratingAvg: Math.round(avg * 10) / 10,
    totalReviews: snap.size,
  });
}

