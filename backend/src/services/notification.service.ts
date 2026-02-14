import { messaging } from "../config/firebase";
import * as userService from "./user.service";

export async function sendPushToUser(userId: string, title: string, body: string, data?: Record<string, string>) {
  const user = await userService.getUserById(userId);
  if (!user?.fcmToken) return { sent: false, reason: "No FCM token" };

  try {
    const messageId = await messaging.send({
      token: user.fcmToken,
      notification: { title, body },
      data: data || {},
      android: { priority: "high" },
    });
    return { sent: true, messageId };
  } catch (err: any) {
    // Token might be stale — don't crash
    console.error(`FCM send failed for ${userId}:`, err.message);
    return { sent: false, reason: err.message };
  }
}

export async function notifyNewJob(workerId: string, jobSkill: string, city: string, budget: number) {
  return sendPushToUser(workerId, "Naya kaam aaya hai!", `${jobSkill} ka kaam ${city} mein — ₹${budget}`, {
    type: "new_job",
    skill: jobSkill,
    city,
  });
}

export async function notifyJobAccepted(customerId: string, workerName: string, jobSkill: string) {
  return sendPushToUser(customerId, "Worker mil gaya!", `${workerName} ne aapka ${jobSkill} kaam accept kiya`, {
    type: "job_accepted",
  });
}

export async function notifyBookingUpdate(userId: string, status: string, jobSkill: string) {
  const messages: Record<string, string> = {
    worker_enroute: `Worker aa raha hai aapke ${jobSkill} kaam ke liye`,
    in_progress: `${jobSkill} kaam shuru ho gaya`,
    completed: `${jobSkill} kaam complete ho gaya!`,
  };
  return sendPushToUser(userId, "Booking update", messages[status] || `Status: ${status}`, {
    type: "booking_update",
    status,
  });
}

