import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword as fbSignIn, 
  createUserWithEmailAndPassword as fbCreateUser, 
  signOut as fbSignOut, 
  onAuthStateChanged as fbOnAuthStateChange 
} from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "mock-api-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mock-project.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mock-project",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mock-project.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "000000000",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:000:web:000"
};

const isMock = import.meta.env.VITE_MOCK_MODE === "true";

let app;
let auth;
let storage;

if (!isMock) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    storage = getStorage(app);
  } catch (error) {
    console.error("[ERROR] Failed to initialize real Firebase Client SDK:", error);
    console.warn("[WARNING] Falling back to Firebase Mock Client engine.");
  }
}

// ==========================================
// MOCK CLIENT ENGINE FOR AUTH AND STORAGE
// ==========================================
class MockAuthService {
  constructor() {
    this.listeners = [];
    this.currentUser = JSON.parse(localStorage.getItem("mock_user") || "null");
  }

  async signIn(email, password) {
    if (email === "error@example.com") {
      throw new Error("Auth/invalid-credential");
    }
    const user = { uid: "mock-user-123", email, displayName: email.split("@")[0] };
    this.currentUser = user;
    localStorage.setItem("mock_user", JSON.stringify(user));
    localStorage.setItem("mock_token", "mock-token-xyz");
    this._triggerListeners();
    return { user };
  }

  async register(email, password) {
    if (email === "taken@example.com") {
      throw new Error("Auth/email-already-in-use");
    }
    const user = { uid: "mock-user-123", email, displayName: email.split("@")[0] };
    this.currentUser = user;
    localStorage.setItem("mock_user", JSON.stringify(user));
    localStorage.setItem("mock_token", "mock-token-xyz");
    this._triggerListeners();
    return { user };
  }

  async logout() {
    this.currentUser = null;
    localStorage.removeItem("mock_user");
    localStorage.removeItem("mock_token");
    this._triggerListeners();
  }

  onStateChanged(callback) {
    this.listeners.push(callback);
    // Trigger initially
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  _triggerListeners() {
    this.listeners.forEach(cb => cb(this.currentUser));
  }

  async getIdToken() {
    return localStorage.getItem("mock_token") || "mock-token-xyz";
  }
}

const mockAuth = new MockAuthService();

export const loginUser = async (email, password) => {
  if (isMock || !auth) {
    return mockAuth.signIn(email, password);
  }
  return fbSignIn(auth, email, password);
};

export const registerUser = async (email, password) => {
  if (isMock || !auth) {
    return mockAuth.register(email, password);
  }
  return fbCreateUser(auth, email, password);
};

export const logoutUser = async () => {
  if (isMock || !auth) {
    return mockAuth.logout();
  }
  return fbSignOut(auth);
};

export const subscribeToAuth = (callback) => {
  if (isMock || !auth) {
    return mockAuth.onStateChanged(callback);
  }
  return fbOnAuthStateChange(auth, callback);
};

export const getUserToken = async () => {
  if (isMock || !auth) {
    return mockAuth.getIdToken();
  }
  if (auth.currentUser) {
    return auth.currentUser.getIdToken();
  }
  return null;
};

export const uploadFile = async (file) => {
  if (isMock || !storage) {
    // Return a local mock URL
    return `https://firebasestorage.googleapis.com/v0/b/mock-bucket/o/uploads%2Fmock-user-123%2F${Date.now()}_${file.name}?alt=media`;
  }
  const uid = auth.currentUser ? auth.currentUser.uid : "anonymous";
  const storageRef = ref(storage, `uploads/${uid}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
};

export { auth, storage };
export default app;
