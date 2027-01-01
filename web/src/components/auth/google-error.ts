const FAILED =
  "Google sign-in did not go through. Try again, or use your email and password.";

// Keyed by the `error` code the Google callback puts on the redirect.
const MESSAGES = new Map([
  ["google-oauth-failed", FAILED],
  ["google-profile-missing", FAILED],
  [
    "google-email-unverified",
    "That Google account's email is not verified yet. Verify it with Google, then try again.",
  ],
  [
    "google-oauth-disabled",
    "Google sign-in is not available right now. Use your email and password.",
  ],
]);

export function googleErrorMessage(code: string | null): string | null {
  return (code && MESSAGES.get(code)) || null;
}
