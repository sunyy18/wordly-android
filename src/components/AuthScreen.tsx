import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { GOOGLE_WEB_CLIENT_ID, WordlyGoogleAuth, isNativeGoogleAuthConfigured } from "@/lib/native-engagement";

type AuthMode = "signin" | "signup";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getAuthErrorMessage(caught: unknown, fallback: string): string {
  const code = caught && typeof caught === "object" && "code" in caught
    ? String((caught as { code?: unknown }).code ?? "")
    : "";
  switch (code) {
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in.";
    case "auth/weak-password":
      return "Choose a stronger password (at least 6 characters).";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a moment and try again.";
    case "auth/network-request-failed":
      return "No internet connection. Check your network and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for sign-in yet.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    default:
      return caught instanceof Error && caught.message ? caught.message : fallback;
  }
}

export function AuthScreen({
  onGuest,
  onNotify,
  animateFromSplash = false,
}: {
  onGuest: () => void;
  onNotify?: (message: string, kind: "success" | "error") => void;
  animateFromSplash?: boolean;
}) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busyAction, setBusyAction] = useState<"email" | "google" | "reset" | null>(null);
  const [banner, setBanner] = useState<{ text: string; kind: "error" | "success" } | null>(null);
  const [bannerLeaving, setBannerLeaving] = useState(false);
  const bannerTimerRef = useRef<number | null>(null);
  const busy = busyAction !== null;

  useEffect(() => {
    const handleOAuthClosed = () => setBusyAction(null);
    window.addEventListener("wordly-oauth-closed", handleOAuthClosed);
    if (!auth || !isFirebaseConfigured) {
      return () => {
        window.removeEventListener("wordly-oauth-closed", handleOAuthClosed);
        if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
      };
    }
    let cancelled = false;
    void getRedirectResult(auth)
      .then((result) => {
        if (!cancelled && result?.user) {
          onNotify?.("Signed in with Google", "success");
        }
      })
      .catch((caught) => {
        if (cancelled) return;
        const msg = getAuthErrorMessage(caught, "Google sign-in failed. Please try again.");
        showBanner(msg, "error");
      });
    return () => {
      cancelled = true;
      window.removeEventListener("wordly-oauth-closed", handleOAuthClosed);
      if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    };
  }, [onNotify]);

  function clearBannerSmooth() {
    if (!banner) return;
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    setBannerLeaving(true);
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner(null);
      setBannerLeaving(false);
      bannerTimerRef.current = null;
    }, 180);
  }

  function showBanner(text: string, kind: "error" | "success") {
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    setBannerLeaving(false);
    setBanner({ text, kind });
    if (kind === "error") {
      bannerTimerRef.current = window.setTimeout(() => {
        setBannerLeaving(true);
        bannerTimerRef.current = window.setTimeout(() => {
          setBanner(null);
          setBannerLeaving(false);
          bannerTimerRef.current = null;
        }, 200);
      }, 4000);
    }
  }

  function reportError(message: string) {
    showBanner(message, "error");
  }

  function reportSuccess(message: string) {
    showBanner(message, "success");
    onNotify?.(message, "success");
  }

  function switchMode(nextMode: AuthMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    clearBannerSmooth();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearBannerSmooth();
    if (!auth || !isFirebaseConfigured) {
      reportError("Sign-in is currently unavailable. Continue as guest.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
      reportError("Enter a valid email address.");
      return;
    }
    if (!password) {
      reportError("Enter your password.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      reportError("Password must be at least 6 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      reportError("Passwords do not match.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      reportError("Enter your name.");
      return;
    }

    setBusyAction("email");
    try {
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        try {
          await updateProfile(credential.user, { displayName: name.trim() });
        } catch {
          // Display name update is non-blocking
        }
        try {
          await sendEmailVerification(credential.user);
        } catch {
          // Verification email rate-limit should not fail account creation
        }
        reportSuccess("Account created. Welcome to Wordly.");
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        reportSuccess("Signed in successfully.");
      }
    } catch (caught) {
      reportError(getAuthErrorMessage(caught, "Could not sign in. Please try again."));
    } finally {
      setBusyAction(null);
    }
  }

  async function signInWithGoogle() {
    clearBannerSmooth();
    if (!auth || !isFirebaseConfigured) {
      reportError("Sign-in is currently unavailable.");
      return;
    }
    setBusyAction("google");
    try {
      // On Android, show the native system Google account picker listing every Gmail account on the phone.
      if (isNativeGoogleAuthConfigured()) {
        try {
          const nativeResult = await WordlyGoogleAuth.signIn({ serverClientId: GOOGLE_WEB_CLIENT_ID });
          if (nativeResult.cancelled) {
            return;
          }
          if (nativeResult.idToken) {
            const credential = GoogleAuthProvider.credential(nativeResult.idToken);
            await signInWithCredential(auth, credential);
            reportSuccess("Signed in with Google.");
            return;
          }
        } catch (nativeErr) {
          const nativeCode = nativeErr && typeof nativeErr === "object" && "code" in nativeErr
            ? String((nativeErr as { code?: unknown }).code ?? "")
            : "";
          if (nativeCode === "CANCELLED") {
            return;
          }
          // Fall back gracefully to in-app sign-in if the device lacks Play Services or Firebase SHA-1 isn't linked yet.
        }
      }

      await signInWithPopup(auth, googleProvider);
      reportSuccess("Signed in with Google.");
    } catch (caught) {
      const code = caught && typeof caught === "object" && "code" in caught
        ? String((caught as { code?: unknown }).code ?? "")
        : "";
      const isCapacitorNative = typeof window !== "undefined" && Boolean((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());
      if (!isCapacitorNative && code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          reportError(getAuthErrorMessage(redirectError, "Google sign-in failed. Try email instead."));
        }
      } else {
        reportError(getAuthErrorMessage(caught, "Google sign-in failed. Please try again."));
      }
    } finally {
      setBusyAction(null);
    }
  }

  async function sendPasswordReset() {
    clearBannerSmooth();
    if (!auth || !isFirebaseConfigured) {
      reportError("Sign-in is currently unavailable.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
      reportError("Enter your email address first.");
      return;
    }
    setBusyAction("reset");
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      reportSuccess("Password reset link sent to your email.");
    } catch (caught) {
      reportError(getAuthErrorMessage(caught, "Could not send reset email."));
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <main className={`worldly-auth-screen worldly-auth-minimal ${animateFromSplash ? "is-from-splash" : ""}`}>
      {animateFromSplash && <div className="worldly-auth-splash-veil" aria-hidden="true" />}
      <div className="worldly-auth-content">
        <header className="worldly-auth-brand worldly-auth-brand-lift"><span>wordly</span></header>
        <div className="worldly-auth-reveal">
          <div className="worldly-auth-tabs" role="tablist" aria-label="Account access">
            <span
              className="worldly-auth-tab-indicator"
              aria-hidden="true"
              style={{ transform: mode === "signup" ? "translate3d(100%, 0, 0)" : "translate3d(0, 0, 0)" }}
            />
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "is-active" : ""} onClick={() => switchMode("signin")}>
              Sign in
            </button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "is-active" : ""} onClick={() => switchMode("signup")}>
              Sign up
            </button>
          </div>
          <section className="worldly-auth-intro worldly-auth-switch" key={`intro-${mode}`}>
            <h1>{mode === "signin" ? "Welcome back" : "Create account"}</h1>
            <p>{mode === "signin" ? "Sign in to sync your words and streak." : "Keep your vocabulary synced across devices."}</p>
          </section>
          <section className="worldly-auth-panel worldly-auth-borderless" aria-label={mode === "signin" ? "Sign in" : "Create account"}>
            <form className="worldly-auth-form worldly-auth-switch" key={`form-${mode}`} onSubmit={submit} noValidate>
              {mode === "signup" && (
                <label className="worldly-auth-field">
                  <span>Name</span>
                  <span className="worldly-auth-input-wrap">
                    <UserRound size={17} strokeWidth={1.8} />
                    <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" maxLength={30} />
                  </span>
                </label>
              )}
              <label className="worldly-auth-field">
                <span>Email</span>
                <span className="worldly-auth-input-wrap">
                  <Mail size={17} strokeWidth={1.8} />
                  <input type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                </span>
              </label>
              <label className="worldly-auth-field">
                <span>Password</span>
                <span className="worldly-auth-input-wrap">
                  <LockKeyhole size={17} strokeWidth={1.8} />
                  <input type={showPassword ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "signup" ? "Min 6 characters" : "Your password"} />
                  <button type="button" className="worldly-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)}>
                    {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                  </button>
                </span>
              </label>
              {mode === "signup" && (
                <label className="worldly-auth-field">
                  <span>Confirm password</span>
                  <span className="worldly-auth-input-wrap">
                    <LockKeyhole size={17} strokeWidth={1.8} />
                    <input type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Repeat password" />
                    <button type="button" className="worldly-password-toggle" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} onClick={() => setShowConfirmPassword((v) => !v)}>
                      {showConfirmPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                    </button>
                  </span>
                </label>
              )}
              {mode === "signin" && (
                <button type="button" className="worldly-auth-forgot" onClick={sendPasswordReset} disabled={busy}>
                  Forgot password?
                </button>
              )}
              {banner && (
                <div
                  className={`worldly-inline-banner is-${banner.kind} ${bannerLeaving ? "is-leaving" : ""}`}
                  role={banner.kind === "error" ? "alert" : "status"}
                  onClick={clearBannerSmooth}
                >
                  <span className="worldly-inline-banner-icon">
                    {banner.kind === "error" ? <AlertCircle size={15} strokeWidth={2} /> : <CheckCircle2 size={15} strokeWidth={2} />}
                  </span>
                  <span>{banner.text}</span>
                </div>
              )}
              <button className={`worldly-auth-submit ${busyAction === "email" ? "is-loading" : ""}`} type="submit" disabled={busy}>
                {busyAction === "email" ? (
                  <span className="worldly-btn-pulse-loader" aria-label="Signing in">
                    <span /><span /><span />
                  </span>
                ) : (
                  <>
                    <span>{mode === "signin" ? "Continue" : "Create account"}</span>
                    <ArrowRight size={17} strokeWidth={2} />
                  </>
                )}
              </button>
            </form>
            <div className="worldly-auth-divider"><span>or</span></div>
            <button type="button" className={`worldly-auth-google ${busyAction === "google" ? "is-loading" : ""}`} onClick={signInWithGoogle} disabled={busy}>
              {busyAction === "google" ? (
                <span className="worldly-btn-pulse-loader is-muted" aria-label="Connecting with Google">
                  <span /><span /><span />
                </span>
              ) : (
                <>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.65 5.94c4.47-4.13 7.12-10.21 7.12-17.59Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.86l-7.65-5.94c-2.13 1.43-4.85 2.28-8.21 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>
            <button type="button" className="worldly-auth-guest-link" onClick={onGuest} disabled={busy}>Continue as guest</button>
          </section>
        </div>
      </div>
    </main>
  );
}
