import { Redirect } from "expo-router";

/** The browser returns here after Google sign-in. The code in the link is read by the sign-in screen, so just go home. */
export default function AuthReturn() {
  return <Redirect href="/" />;
}
