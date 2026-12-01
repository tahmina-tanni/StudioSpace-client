import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  fetchOptions: {
    credentials: "include"
  }
});

export const { signIn, signUp, signOut, useSession } = authClient;

const OAUTH_ERROR_MESSAGES = {
  account_not_linked:
    "An account with this email already exists. Please sign in using your email and password.",
  access_denied: "Google sign-in was cancelled. Please try again.",
  state_mismatch: "Your Google sign-in session expired. Please try again.",
  state_not_found: "Your Google sign-in session expired. Please try again."
};

export function getOAuthErrorMessage(errorCode) {
  return (
    OAUTH_ERROR_MESSAGES[errorCode] ||
    "Google sign-in could not be completed. Please try again or sign in using your email and password."
  );
}

export function handleOAuthErrorFromParams({ searchParams, pathname, router, handledRef, notify }) {
  const oauthError = searchParams.get("error");
  if (!oauthError) {
    handledRef.current = null;
    return;
  }
  if (handledRef.current === oauthError) return;

  handledRef.current = oauthError;
  notify.error(getOAuthErrorMessage(oauthError));

  const nextParams = new URLSearchParams(searchParams.toString());
  nextParams.delete("error");
  nextParams.delete("error_description");
  const nextQuery = nextParams.toString();
  router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
}
