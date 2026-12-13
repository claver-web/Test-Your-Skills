export type Level = 1 | 2 | 3;
export const LEVEL_NAME: Record<Level, string> = { 1: "Basic", 2: "Intermediate", 3: "Advanced" };
export const LEVEL_BLURB: Record<Level, string> = {
  1: "Foundation: start here, even if you are rusty",
  2: "Exam-ready: the core question types",
  3: "Topper level: tricky and multi-step problems",
};

export interface Chapter {
  id: string;
  track: string;
  title: string;
  emoji: string;
  level: Level;
  blurb: string;
  /** keyword used to find matching questions in the student's own PDF bank */
  keyword: string;
}

export interface Track {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  /** subject name used by the question bank */
  bankSubject: string;
  chapters: Chapter[];
}

type Row = [slug: string, title: string, emoji: string, blurb: string, keyword?: string];

function track(id: string, title: string, emoji: string, tagline: string, bankSubject: string, levels: [Row[], Row[], Row[]]): Track {
  const chapters: Chapter[] = [];
  levels.forEach((rows, li) =>
    rows.forEach(([slug, t, e, blurb, keyword]) =>
      chapters.push({ id: `${id}-${slug}`, track: id, title: t, emoji: e, level: (li + 1) as Level, blurb, keyword: keyword ?? t.split(/[&:(]/)[0].trim().toLowerCase() }),
    ),
  );
  return { id, title, emoji, tagline, bankSubject, chapters };
}

export const TRACKS: Track[] = [
  track("maths", "Maths", "🧮", "From tables to time & work. Every number trick you need.", "Quantitative Aptitude", [
    [
      ["tables", "Tables & Mental Multiplication", "✖️", "Tables 1–20 and the tricks that make you fast.", "multiplication"],
      ["squares", "Squares, Cubes & Roots", "🔲", "Memorise squares to 30 and cubes to 15 the smart way.", "square"],
      ["numbers", "Number System: Types of Numbers", "🔢", "Natural, whole, prime, even, odd, rational: sorted out.", "number system"],
      ["divisibility", "Divisibility Rules & Factors", "➗", "Check divisibility by 2–13 in seconds.", "divisib"],
      ["hcf-lcm", "HCF & LCM", "🤝", "Find common factors and multiples; solve word problems.", "hcf"],
      ["fractions", "Fractions & Decimals", "🍕", "Add, compare and convert fractions and decimals.", "fraction"],
      ["bodmas", "BODMAS & Simplification", "🧩", "The order of operations, without mistakes.", "simplif"],
    ],
    [
      ["percentage", "Percentage", "💯", "The most useful chapter in all exams.", "percent"],
      ["ratio", "Ratio & Proportion", "⚖️", "Compare quantities and split them fairly.", "ratio"],
      ["average", "Average", "📊", "Mean, weighted mean and changing averages.", "average"],
      ["profit-loss", "Profit, Loss & Discount", "🏷️", "Cost price, selling price, marked price.", "profit"],
      ["interest", "Simple & Compound Interest", "🏦", "Money growing over time.", "interest"],
      ["ages", "Problems on Ages", "🎂", "Turn age stories into equations.", "age"],
      ["mixture", "Mixture & Alligation", "🥛", "Mix two things and find the ratio fast.", "alligation"],
      ["partnership", "Partnership", "🤜", "Share profits by investment and time.", "partnership"],
    ],
    [
      ["time-work", "Time & Work", "🛠️", "Work rate, efficiency and teams.", "work"],
      ["pipes", "Pipes & Cisterns", "🚰", "Filling and emptying tanks.", "cistern"],
      ["tsd", "Time, Speed & Distance", "🚗", "Relative speed, average speed and more.", "speed"],
      ["trains", "Trains & Boats", "🚆", "Train crossing and upstream/downstream.", "train"],
      ["algebra", "Algebra & Equations", "🔤", "Linear equations and identities.", "algebra"],
      ["geometry", "Geometry: Lines, Triangles, Circles", "📐", "Angles, theorems and properties.", "triangle"],
      ["mensuration", "Mensuration", "🧊", "Area, perimeter, surface area and volume.", "mensuration"],
      ["trigonometry", "Trigonometry", "📏", "Ratios, identities and heights & distances.", "trigonometr"],
      ["probability", "Permutation, Combination & Probability", "🎲", "Counting methods and chance.", "probabilit"],
      ["di", "Data Interpretation", "📈", "Tables, bar graphs, pie charts and caselets.", "data interpretation"],
    ],
  ]),
  track("reasoning", "Reasoning", "🧠", "Think sharp: patterns, logic and puzzles.", "Reasoning", [
    [
      ["series", "Number & Alphabet Series", "🔠", "Spot the pattern and find what comes next.", "series"],
      ["analogy", "Analogy & Classification", "🔗", "Find relationships and the odd one out.", "analogy"],
      ["coding", "Coding-Decoding", "🔐", "Crack letter and number codes.", "coding"],
      ["alphabet-test", "Alphabet & Word Position", "🔡", "Rank from left and right, positions and gaps.", "alphabet"],
    ],
    [
      ["blood-relations", "Blood Relations", "👨‍👩‍👧", "Family trees made simple.", "blood relation"],
      ["direction", "Direction Sense", "🧭", "Turns, shadows and distances.", "direction"],
      ["ranking", "Ranking & Order", "🏅", "Positions in a line, top and bottom.", "ranking"],
      ["calendar-clock", "Calendar & Clock", "🕒", "Odd days, angles and mirror images.", "calendar"],
      ["syllogism", "Syllogism", "🧷", "Statements and conclusions with Venn diagrams.", "syllogism"],
      ["venn", "Venn Diagrams", "⭕", "Overlapping groups and counting.", "venn"],
    ],
    [
      ["seating", "Seating Arrangement", "🪑", "Linear and circular arrangements.", "seating"],
      ["puzzles", "Puzzles & Scheduling", "🧩", "Multi-condition puzzles step by step.", "puzzle"],
      ["input-output", "Input-Output & Machine", "⚙️", "Decode the machine's rule.", "input"],
      ["statements", "Statement & Assumption / Argument", "💬", "Critical reasoning for Banking and CSAT.", "assumption"],
      ["data-sufficiency", "Data Sufficiency", "🔍", "Is the data enough to answer?", "sufficiency"],
    ],
  ]),
  track("english", "English", "📖", "Grammar, vocabulary and comprehension, step by step.", "English", [
    [
      ["parts-of-speech", "Parts of Speech", "🏷️", "Nouns, verbs, adjectives and the rest.", "parts of speech"],
      ["tenses", "Tenses", "⏳", "Past, present and future, all twelve.", "tense"],
      ["articles", "Articles", "🅰️", "A, an, the and when to use none.", "article"],
      ["prepositions", "Prepositions", "📍", "In, on, at, by, with and more.", "preposition"],
      ["subject-verb", "Subject-Verb Agreement", "🤝", "Make the verb match.", "subject-verb"],
    ],
    [
      ["vocab", "Synonyms & Antonyms", "📚", "Build vocabulary with word families.", "synonym"],
      ["one-word", "One Word Substitution", "🎯", "Say it in one word.", "one word"],
      ["idioms", "Idioms & Phrases", "💬", "Meanings and usage.", "idiom"],
      ["voice", "Active & Passive Voice", "🔄", "Convert any sentence.", "passive"],
      ["narration", "Direct & Indirect Speech", "🗣️", "Change speech safely.", "indirect"],
      ["error-spotting", "Spotting the Error", "🕵️", "Find the mistake in the sentence.", "error"],
    ],
    [
      ["sentence-improvement", "Sentence Improvement", "✍️", "Choose the best replacement.", "improvement"],
      ["para-jumbles", "Para Jumbles", "🧵", "Rearrange sentences logically.", "jumble"],
      ["cloze", "Cloze Test & Fillers", "🕳️", "Fill the blanks in passages.", "cloze"],
      ["rc", "Reading Comprehension", "📰", "Read fast, answer accurately.", "comprehension"],
    ],
  ]),
  track("polity", "Polity", "🏛️", "The Constitution and how India is governed.", "Polity", [
    [
      ["making", "Making of the Constitution", "📜", "Constituent Assembly and key sources.", "constituent assembly"],
      ["preamble", "Preamble & Salient Features", "🪪", "Words that define the nation.", "preamble"],
      ["union-territory", "Union & Its Territory", "🗺️", "Articles 1–4 and state formation.", "union territory"],
    ],
    [
      ["fundamental-rights", "Fundamental Rights", "⚖️", "Articles 12–35.", "fundamental right"],
      ["dpsp", "DPSP & Fundamental Duties", "🎯", "Guiding principles and duties.", "directive principle"],
      ["parliament", "Parliament", "🏢", "Lok Sabha, Rajya Sabha and procedures.", "parliament"],
      ["president-pm", "President, PM & Council of Ministers", "👤", "The executive.", "president"],
      ["judiciary", "Judiciary", "🔨", "Supreme Court, High Courts and writs.", "supreme court"],
    ],
    [
      ["federalism", "Centre-State Relations", "🤝", "Legislative, administrative and financial.", "centre-state"],
      ["amendments", "Constitutional Amendments", "✏️", "Article 368 and landmark amendments.", "amendment"],
      ["local-govt", "Panchayati Raj & Municipalities", "🏘️", "73rd and 74th amendments.", "panchayat"],
      ["bodies", "Constitutional & Statutory Bodies", "🏦", "EC, CAG, UPSC, Finance Commission.", "commission"],
      ["emergency", "Emergency Provisions", "🚨", "Articles 352, 356 and 360.", "emergency"],
    ],
  ]),
  track("history", "History", "🏺", "Ancient, medieval and modern India in one story.", "History", [
    [
      ["prehistory", "Stone Age & Indus Valley", "🪨", "The first cities of India.", "indus"],
      ["vedic", "Vedic Age & Mahajanapadas", "🔥", "Rig Vedic and Later Vedic periods.", "vedic"],
      ["mauryan", "Mauryan & Post-Mauryan Empires", "🦁", "Chandragupta, Ashoka and after.", "maurya"],
      ["gupta", "Gupta Age & Harsha", "🌟", "The classical age.", "gupta"],
    ],
    [
      ["sultanate", "Delhi Sultanate", "🕌", "Five dynasties, administration and architecture.", "sultanate"],
      ["mughals", "The Mughal Empire", "👑", "Babur to Aurangzeb.", "mughal"],
      ["bhakti-sufi", "Bhakti & Sufi Movements", "🎶", "Saints and social change.", "bhakti"],
      ["regional", "Vijayanagara, Marathas & Regional Powers", "🏰", "South and regional kingdoms.", "maratha"],
    ],
    [
      ["british", "British Expansion & Policies", "⛵", "Plassey to Governor-Generals.", "british"],
      ["revolt-1857", "Revolt of 1857", "🔥", "Causes, leaders and results.", "1857"],
      ["reforms", "Social & Religious Reform Movements", "🕯️", "Raja Ram Mohan Roy to Phule.", "reform"],
      ["freedom", "Freedom Struggle: INC to 1947", "🇮🇳", "Moderates, extremists, Gandhi era and independence.", "gandhi"],
    ],
  ]),
  track("geography", "Geography", "🌍", "Earth, climate and India's physical and economic map.", "Geography", [
    [
      ["earth", "Universe, Solar System & Earth", "🪐", "Planets, rotation and revolution.", "solar system"],
      ["lat-long", "Latitudes, Longitudes & Time", "📍", "Locate any place; calculate time.", "latitude"],
      ["rocks-landforms", "Rocks & Landforms", "⛰️", "Types of rocks and how mountains form.", "rock"],
    ],
    [
      ["atmosphere", "Atmosphere & Winds", "🌬️", "Layers, pressure and wind systems.", "atmosphere"],
      ["oceans", "Oceans & Currents", "🌊", "Tides, currents and marine features.", "ocean"],
      ["india-physical", "India: Physiography & Drainage", "🏔️", "Mountains, plateaus and rivers.", "river"],
      ["climate", "Indian Climate & Monsoon", "🌧️", "Seasons and rainfall.", "monsoon"],
    ],
    [
      ["soils-agri", "Soils, Crops & Agriculture", "🌾", "Soil types and crop patterns.", "soil"],
      ["resources", "Minerals, Energy & Industries", "⛏️", "Where India's resources are.", "mineral"],
      ["population", "Population & Settlements", "👥", "Census concepts and trends.", "census"],
    ],
  ]),
  track("economy", "Economy", "💰", "How the economy works, from GDP to the Budget.", "Economy", [
    [
      ["basics", "Basic Economic Concepts", "🧺", "Needs, demand, supply and sectors.", "demand"],
      ["income", "National Income & GDP", "📊", "GDP, GNP, NNP and growth.", "gdp"],
    ],
    [
      ["inflation", "Money & Inflation", "🎈", "Price rise, CPI, WPI and control.", "inflation"],
      ["banking", "Banking & RBI", "🏦", "Monetary policy, CRR, SLR and repo.", "rbi"],
      ["budget", "Budget & Taxation", "🧾", "Fiscal deficit, GST and subsidies.", "budget"],
    ],
    [
      ["planning", "Planning, NITI Aayog & Poverty", "🗂️", "Five-year plans and development.", "niti"],
      ["external", "External Sector: Trade, BoP, WTO", "🚢", "Exports, imports, forex and global bodies.", "trade"],
    ],
  ]),
  track("science", "General Science", "🔬", "Physics, chemistry and biology: the exam essentials.", "General Science", [
    [
      ["motion", "Physics: Motion, Force & Energy", "🚀", "Newton's laws, work and power.", "newton"],
      ["matter", "Chemistry: Matter & Atoms", "⚗️", "States of matter, atoms and the periodic table.", "atom"],
      ["cell", "Biology: Cell & Tissues", "🧫", "Building blocks of life.", "cell"],
    ],
    [
      ["light-sound", "Light & Sound", "💡", "Reflection, refraction and waves.", "light"],
      ["electricity", "Electricity & Magnetism", "⚡", "Ohm's law, circuits and units.", "electric"],
      ["acids-metals", "Acids, Bases, Metals & Carbon", "🧪", "Reactions and everyday chemistry.", "acid"],
      ["human-body", "Human Body & Nutrition", "🫀", "Systems, vitamins and diseases.", "vitamin"],
    ],
    [
      ["plants", "Plants, Genetics & Evolution", "🌱", "Photosynthesis, heredity and biotech.", "photosynthesis"],
      ["tech", "Everyday Science & Technology", "🛰️", "Space, defence tech and recent innovations.", "isro"],
    ],
  ]),
  track("environment", "Environment", "🌿", "Ecology, biodiversity and climate.", "Environment", [
    [["ecosystem", "Ecosystem & Food Chains", "🍃", "Energy flow and ecological terms.", "ecosystem"]],
    [
      ["biodiversity", "Biodiversity & Conservation", "🐅", "Hotspots, parks and protected areas.", "biodiversity"],
      ["pollution", "Pollution & Climate Change", "🏭", "Causes, effects and policies.", "pollution"],
    ],
    [["conventions", "Environmental Conventions & Acts", "🌐", "Kyoto, Paris, Ramsar and Indian laws.", "convention"]],
  ]),
  track("computer", "Computer", "💻", "Computer awareness for SSC, Banking and Railway.", "Computer", [
    [
      ["basics", "Computer Basics & Hardware", "🖥️", "Parts, memory and generations.", "hardware"],
      ["software", "Software, OS & Networking", "🌐", "Operating systems, internet and security.", "operating system"],
    ],
    [["office", "MS Office & Shortcuts", "⌨️", "Word, Excel, PowerPoint and key shortcuts.", "excel"]],
    [["security", "Cyber Security & Digital India", "🔒", "Threats, safety and government initiatives.", "cyber"]],
  ]),
];

export const ALL_CHAPTERS: Chapter[] = TRACKS.flatMap((t) => t.chapters);
export const getChapter = (id: string) => ALL_CHAPTERS.find((c) => c.id === id);
export const getTrack = (id: string) => TRACKS.find((t) => t.id === id);

/** The chapter before this one in its track (used to recommend order). */
export function previousChapter(c: Chapter): Chapter | undefined {
  const t = getTrack(c.track)!;
  const i = t.chapters.findIndex((x) => x.id === c.id);
  return i > 0 ? t.chapters[i - 1] : undefined;
}
