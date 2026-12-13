/** Where the Next.js backend lives, as this phone sees it. Set EXPO_PUBLIC_API_URL in .env (see .env.example). */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000").replace(/\/+$/, "");
