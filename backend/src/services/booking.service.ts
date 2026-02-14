import { db } from "../config/firebase";
import { Booking, BookingStatus } from "../types";
import admin from "firebase-admin";

const bookings = db.collection("bookings");

export async function createBooking(data: { jobId: string; workerId: string; customerId: string }) {
  const booking = {
    ...data,
    status: "confirmed" as BookingStatus,
    confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const ref = await bookings.add(booking);
  return { id: ref.id, ...booking };
}

export async function getBookingById(id: string) {
  const doc = await bookings.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Booking;
}

export async function getActiveBooking(userId: string) {
  const activeStatuses: BookingStatus[] = ["confirmed", "worker_enroute", "in_progress"];
  // Check as worker
  let snap = await bookings
    .where("workerId", "==", userId)
    .where("status", "in", activeStatuses)
    .limit(1)
    .get();
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() } as Booking;

  // Check as customer
  snap = await bookings
    .where("customerId", "==", userId)
    .where("status", "in", activeStatuses)
    .limit(1)
    .get();
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() } as Booking;

  return null;
}

export async function updateBookingStatus(id: string, status: BookingStatus, extra: Record<string, any> = {}) {
  await bookings.doc(id).update({ status, ...extra });
}

export async function getBookingsByUser(userId: string, limit = 20) {
  // Check as worker
  const asWorker = await bookings.where("workerId", "==", userId).orderBy("confirmedAt", "desc").limit(limit).get();
  // Check as customer
  const asCustomer = await bookings.where("customerId", "==", userId).orderBy("confirmedAt", "desc").limit(limit).get();

  const map = new Map<string, Booking>();
  for (const doc of [...asWorker.docs, ...asCustomer.docs]) {
    if (!map.has(doc.id)) map.set(doc.id, { id: doc.id, ...doc.data() } as Booking);
  }
  return Array.from(map.values());
}

