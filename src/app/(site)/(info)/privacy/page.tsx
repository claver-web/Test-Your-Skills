import { BRAND_NAME } from "@/lib/brand";

export const metadata = { title: "Privacy Policy", description: `What ${BRAND_NAME} keeps about you and why.` };

export default function Privacy() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p className="text-muted">Last updated on 1 January 2027</p>
      <h2>What we keep</h2>
      <ul>
        <li><strong>Your account:</strong> your name and email address, and your profile picture if you sign in with Google. If you choose a password, we keep only a scrambled (hashed) form of it.</li>
        <li><strong>Your study record:</strong> answers, test results, bookmarks, notes and lesson progress.</li>
        <li><strong>What you add:</strong> files you upload and the questions read from them.</li>
        <li><strong>Payments:</strong> if you buy Pro, the order and payment reference. Razorpay handles your card or UPI details. We never see them.</li>
        <li><strong>Messages:</strong> what you send with the contact form, with your name and email address, so that we can answer.</li>
      </ul>
      <h2>How we use it</h2>
      <p>We use it to sign you in, save your progress, show your results and run the features you ask for.</p>
      <h2>What others can see</h2>
      <p>Questions you add join the shared bank, and other students see them with your first name. Your email address, answers and results are not shown to other students.</p>
      <h2>Services we rely on</h2>
      <ul>
        <li><strong>Google</strong>, if you choose to sign in with it.</li>
        <li><strong>AI providers</strong> (Google Gemini or Anthropic), which receive the text, files and messages needed to answer when you use an AI feature. Please do not put private details in them.</li>
        <li><strong>Vercel</strong> and our database provider, which host the site and its data.</li>
        <li><strong>Razorpay</strong>, for payments.</li>
      </ul>
      <h2>Cookies</h2>
      <p>We use the cookies needed to keep you signed in.</p>
    </>
  );
}
