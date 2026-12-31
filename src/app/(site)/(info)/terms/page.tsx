import { BRAND_NAME } from "@/lib/brand";

export const metadata = { title: "Terms of Service", description: `The rules for using ${BRAND_NAME}.` };

export default function Terms() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p className="text-muted">Last updated on 1 January 2027</p>
      <h2>Using the site</h2>
      <p>{BRAND_NAME} is for your own study. Keep your password to yourself, and do not try to break the site, copy its question bank in bulk or get into other people’s accounts.</p>
      <h2>What you upload</h2>
      <p>Upload only material you are allowed to share. Questions read from your files are added to the shared bank, where every student can practise them. We may remove anything that breaks these rules or the law.</p>
      <h2>No promise of results</h2>
      <p>This is an independent study aid. It is not connected to any government body or exam board, and using it does not guarantee marks, selection or a job. Exam patterns change, so always check the latest official notice.</p>
      <h2>AI content</h2>
      <p>Some notes, explanations and questions are written by AI. They can be wrong, so check important facts before you rely on them.</p>
      <h2>Pro plan</h2>
      <p>Practice is free. Pro adds more AI use for the period you pay for, at the price shown on the Pricing page.</p>
      <h2>Changes</h2>
      <p>We may change the site or these terms. The date at the top shows the latest version.</p>
    </>
  );
}
