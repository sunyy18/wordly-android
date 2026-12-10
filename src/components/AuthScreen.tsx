import { useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";

type AuthMode = "signin" | "signup";

export function AuthScreen({ onGuest }: { onGuest: () => void }) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!auth || !isFirebaseConfigured) {
      setError("Firebase is not configured yet. Follow FIREBASE_SETUP_GUIDE.md, or continue as a guest for now.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setError("Enter the name you want to use in Wordly.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(credential.user, { displayName: name.trim() });
        await sendEmailVerification(credential.user);
        setNotice("Your account is ready. Check your email to verify your address.");
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't complete that request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setError("");
    setNotice("");
    if (!auth || !isFirebaseConfigured) {
      setError("Firebase is not configured yet. Follow FIREBASE_SETUP_GUIDE.md.");
      return;
    }
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-in couldn't start. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function sendPasswordReset() {
    setError("");
    setNotice("");
    if (!auth || !isFirebaseConfigured) {
      setError("Connect Firebase first to enable password recovery.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter your account email first.");
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setNotice("Password reset instructions have been sent to your email, if an account exists for it.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't send the reset email.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="worldly-auth-screen">
    <div className="worldly-auth-content">
      <header className="worldly-auth-brand"><span className="worldly-auth-mark">w</span><span>wordly</span></header>
      <section className="worldly-auth-intro">
        <p className="worldly-kicker">A LITTLE BETTER, EVERY DAY</p>
        <h1>Your words.<br />Your world.</h1>
        <p>Sign in to keep your vocabulary, practice and progress together wherever you learn.</p>
      </section>
      <section className="worldly-auth-panel" aria-label={mode === "signin" ? "Sign in" : "Create account"}>
        <div className="worldly-auth-tabs" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "is-active" : ""} onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "is-active" : ""} onClick={() => { setMode("signup"); setError(""); setNotice(""); }}>Create account</button>
        </div>
        <form className="worldly-auth-form" onSubmit={submit}>
          {mode === "signup" && <label className="worldly-auth-field"><span>Your name</span><span className="worldly-auth-input-wrap"><UserRound size={17} /><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="What should we call you?" maxLength={30} /></span></label>}
          <label className="worldly-auth-field"><span>Email address</span><span className="worldly-auth-input-wrap"><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></span></label>
          <label className="worldly-auth-field"><span>Password</span><span className="worldly-auth-input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /></span></label>
          {mode === "signup" && <label className="worldly-auth-field"><span>Confirm password</span><span className="worldly-auth-input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter the password again" /></span></label>}
          {mode === "signin" && <button type="button" className="worldly-auth-forgot" onClick={sendPasswordReset} disabled={busy}>Forgot password?</button>}
          {error && <p className="worldly-auth-message is-error" role="alert">{error}</p>}
          {notice && <p className="worldly-auth-message is-notice" role="status">{notice}</p>}
          <button className="worldly-auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create my account"}<ArrowRight size={18} /></button>
        </form>
        <div className="worldly-auth-divider"><span>OR</span></div>
        <button type="button" className="worldly-auth-google" onClick={signInWithGoogle} disabled={busy}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.65 5.94c4.47-4.13 7.12-10.21 7.12-17.59Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.86l-7.65-5.94c-2.13 1.43-4.85 2.28-8.21 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
          Continue with Google
        </button>
        <button type="button" className="worldly-auth-guest" onClick={onGuest}>Continue as guest <ArrowRight size={16} /></button>
      </section>
      <p className="worldly-auth-footnote"><ShieldCheck size={15} /> Your account is private. Your learning data is linked to your own account.</p>
      {!isFirebaseConfigured && <p className="worldly-auth-config-note"><Sparkles size={14} /> Account login activates after the Firebase connection steps are completed.</p>}
    </div>
  </main>;
}
