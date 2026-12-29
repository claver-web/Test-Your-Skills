/** Practice questions for the written and interview stages, in each exam's style. They are not past-year questions. */
export interface PromptSet {
  kind: "written" | "interview";
  /** How many to ask in one sitting, and the minutes for each. */
  ask: number;
  minutes: number;
  /** Target length, shown to the student. */
  words: string;
  marks: number;
  prompts: string[];
}

export const PROMPT_SETS: Record<string, PromptSet> = {
  gs1: {
    kind: "written", ask: 3, minutes: 9, words: "150 to 250 words", marks: 15,
    prompts: [
      "Discuss how the Bhakti movement changed social life in medieval India.",
      "Why did the Non-Cooperation Movement draw people from so many different groups? Explain with examples.",
      "Examine the main features of temple architecture in South India.",
      "How does urbanisation affect family life in India today?",
      "Explain why the Indian monsoon varies from year to year, and what this means for farmers.",
      "What makes the Himalayan region prone to landslides? Suggest ways to reduce the damage.",
      "Has globalisation weakened or strengthened regional cultures in India? Give reasons.",
      "Explain the role of women in the Indian freedom struggle after 1920.",
    ],
  },
  gs2: {
    kind: "written", ask: 3, minutes: 9, words: "150 to 250 words", marks: 15,
    prompts: [
      "How has the basic structure doctrine shaped the powers of Parliament?",
      "Discuss the role of the Finance Commission in keeping a fair balance between the Centre and the states.",
      "Panchayati Raj has given villages elections, but not enough money. Comment.",
      "What are the main challenges in delivering public services through digital platforms?",
      "Examine the importance of parliamentary committees in making laws.",
      "Discuss how the Right to Information Act has changed the way government works.",
      "What should guide India's relations with its neighbours? Illustrate with two examples.",
      "How can primary health care be made stronger in rural India?",
    ],
  },
  gs3: {
    kind: "written", ask: 3, minutes: 9, words: "150 to 250 words", marks: 15,
    prompts: [
      "Why has manufacturing not created enough jobs in India? Suggest measures.",
      "Discuss the benefits and limits of minimum support prices for farmers.",
      "Explain how cyber crime threatens internal security, and how India can respond.",
      "What is inclusive growth? How far has India achieved it?",
      "Discuss the main causes of groundwater depletion in India and the steps needed to stop it.",
      "How can India balance its energy needs with its climate goals?",
      "Explain the role of food processing in raising farm incomes.",
      "What makes disaster preparedness different from disaster relief? Explain with an example.",
    ],
  },
  gs4: {
    kind: "written", ask: 3, minutes: 9, words: "150 to 250 words", marks: 10,
    prompts: [
      "What does integrity mean for a public servant? Explain with an example.",
      "Is it enough for a civil servant to follow the rules? Discuss.",
      "You find that a senior colleague has approved bills for work that was never done. What are your options, and what would you do?",
      "How can emotional intelligence help an officer during a public protest?",
      "You must clear a settlement that stands on flood-prone land. The families have nowhere to go. How would you act?",
      "What is a conflict of interest? How should an officer deal with one?",
    ],
  },
  essay: {
    kind: "written", ask: 1, minutes: 45, words: "600 to 1,000 words", marks: 125,
    prompts: [
      "Education is what remains after we have forgotten what we were taught.",
      "Technology should serve people, not replace them.",
      "A society is known by how it treats its weakest members.",
      "Water will shape the future of India more than oil ever did.",
      "Freedom without responsibility does not last.",
      "Small towns, big dreams: the changing face of India.",
    ],
  },
  bank: {
    kind: "written", ask: 2, minutes: 15, words: "150 to 250 words", marks: 25,
    prompts: [
      "Essay: How has digital payment changed small businesses in India?",
      "Letter: Write to your branch manager asking for a duplicate passbook, and explain how the old one was lost.",
      "Essay: Should banks close branches in areas where few customers visit?",
      "Email: Write to a customer whose loan application has been declined. Explain the reason and what they can do next.",
      "Essay: What can banks do to protect older customers from online fraud?",
      "Letter: Write to a bank's customer service head about a failed transfer that has not been refunded.",
    ],
  },
  civil: {
    kind: "interview", ask: 6, minutes: 2, words: "Answer as you would speak", marks: 10,
    prompts: [
      "Tell us about yourself and the place you come from.",
      "Why do you want to join the civil services?",
      "What is the biggest problem in your home district, and how would you solve it as its Collector?",
      "Your political head asks you to do something that breaks the rules. What will you do?",
      "Two communities in your district are close to violence tonight. What are your first three steps?",
      "Tell us about a decision you regret. What did you learn?",
      "Should social media be regulated? Give us both sides, then your own view.",
      "What recent government policy do you disagree with, and why?",
      "How did your college subject prepare you for administration?",
      "If you are not selected this time, what will you do?",
    ],
  },
  "bank-po": {
    kind: "interview", ask: 6, minutes: 2, words: "Answer as you would speak", marks: 10,
    prompts: [
      "Tell us about yourself.",
      "Why do you want a career in banking?",
      "What is the difference between the repo rate and the reverse repo rate?",
      "A customer is shouting at your counter about a failed transaction. What do you do?",
      "What is a non-performing asset, and why does it matter to a bank?",
      "Your branch is far from meeting its target this month. How would you plan the last week?",
      "How would you explain mutual funds to a first-time investor in a village?",
      "Why should we choose you over the other candidates?",
      "What is KYC, and why do banks insist on it?",
    ],
  },
  ssb: {
    kind: "interview", ask: 6, minutes: 2, words: "Answer as you would speak", marks: 10,
    prompts: [
      "Tell me about your family, your school days and your closest friends.",
      "Why do you want to join the armed forces?",
      "Describe a time you led a group. What went wrong, and what did you do?",
      "What are your strengths and weaknesses? Ask yourself what your friends would say.",
      "How do you spend a normal day, from morning to night?",
      "You are leading a trek and one member is badly hurt far from the road. What do you do?",
      "Which recent event involving India's security did you follow, and what is your view on it?",
      "What do you do to stay fit?",
    ],
  },
};
