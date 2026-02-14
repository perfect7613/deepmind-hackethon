import admin from "firebase-admin";
import { env } from "./env";

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: env.firebase.projectId,
    privateKey: env.firebase.privateKey,
    clientEmail: env.firebase.clientEmail,
  }),
});

export const db = admin.firestore();
export const auth = admin.auth();
export const messaging = admin.messaging();

