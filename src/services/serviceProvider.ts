import { FirebaseAuthAdapter } from './firebase/firebaseAuthAdapter';
import {
  FirebaseStudyAdapter,
  FirebaseFeedbackAdapter,
  FirebaseAdminAdapter,
} from './firebase/firebaseStudyAndAdminAdapter';

// Kelajakda Node.js REST API yozilganda bu yerda RestAdapter ulanadi
const USE_REST_API = process.env.NEXT_PUBLIC_USE_REST_API === 'true';

export const services = {
  auth: USE_REST_API ? new FirebaseAuthAdapter() : new FirebaseAuthAdapter(),
  study: USE_REST_API ? new FirebaseStudyAdapter() : new FirebaseStudyAdapter(),
  feedback: USE_REST_API ? new FirebaseFeedbackAdapter() : new FirebaseFeedbackAdapter(),
  admin: USE_REST_API ? new FirebaseAdminAdapter() : new FirebaseAdminAdapter(),
};