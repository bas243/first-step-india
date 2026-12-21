import { SITE_CONFIG } from '../config/site';

export interface ProductRecord {
  id: string;
  slug: string;
  collectionSlug: string;
  title: string;
  shortBenefit: string;
  description: string;
  formatLabel: string;
  pagesLabel: string;
  questionCount: number;
  fileSizeLabel: string;
  status: 'available' | 'coming_soon';
  priceInr: number | null;
  originalPriceInr: number | null;
  tag: string;
  highlights: string[];
  sectionsInside: {
    number: string;
    title: string;
    summary: string;
    count: string;
    sampleQuestion?: string;
  }[];
  whoIsItFor: string[];
  whoIsItNotFor: string[];
  samplePages: {
    id: string;
    label: string;
    eyebrow: string;
    heading: string;
    body: string;
    note: string;
    pageNumber: string;
  }[];
  productFaqs: { id: string; question: string; answer: string }[];
}

export interface SampleQuestionCard {
  id: string;
  category: string;
  shortLabel: string;
  question: string;
  answer: string;
  tip: string;
}

export const SAMPLE_QUESTIONS: SampleQuestionCard[] = [
  {
    id: 'tell-me-about-yourself',
    category: 'Introduction',
    shortLabel: 'Tell me about yourself',
    question: 'Tell me about yourself.',
    answer:
      'I am a final-year B.Com graduate from Pune interested in operations and customer coordination. During college, I managed schedules and vendor follow-ups for our annual fest of 400 students. I also finished a short internship helping with Excel tracking. I am now looking for an entry-level role where I can learn fast and be dependable for a team.',
    tip: 'Keep it around 60 seconds using Present, Past, and Future. Skip family history or school percentages unless asked.',
  },
  {
    id: 'why-should-we-hire-you',
    category: 'Company fit',
    shortLabel: 'Why should we hire you?',
    question: 'Why should we hire you when you have no full-time experience?',
    answer:
      'What I lack in years of experience, I make up for in preparation, coachability, and consistency. In my college project group, I took responsibility for tracking deadlines and reviewing our final presentation, which helped us submit two days early with zero errors. I ask clear questions instead of guessing and follow checklists carefully.',
    tip: 'Never apologise for being a fresher. Pair one specific proof from college with two steady work habits.',
  },
  {
    id: 'biggest-weakness',
    category: 'Self-awareness',
    shortLabel: 'What is your biggest weakness?',
    question: 'What is your biggest weakness?',
    answer:
      'Earlier, I used to say yes to too many tasks at once because I wanted to be helpful. During our fest, that left me rushing a small design update. Now I write every task down with a priority order and realistic time estimate. If two deadlines clash, I flag it early instead of staying quiet.',
    tip: 'Skip clichés like "I am a perfectionist." Share one minor real habit and spend most of your answer on the fix.',
  },
  {
    id: 'gap-or-backlog',
    category: 'Tricky question',
    shortLabel: 'Explain a gap or backlog',
    question: 'Can you explain this study gap or backlog?',
    answer:
      'I had a backlog in my third semester when I struggled to balance family responsibilities with exam prep. Once I noticed cramming was not working, I built a weekly study plan, cleared the paper on the next attempt, and kept steady marks after that. It taught me to ask for help earlier and plan my weeks calmly.',
    tip: 'Use three quiet steps: brief honest reason, what changed, proof you moved forward. No blaming others.',
  },
  {
    id: 'where-in-three-years',
    category: 'Career clarity',
    shortLabel: 'Where in three years?',
    question: 'Where do you see yourself in three years?',
    answer:
      'In the first year, I want to learn the basics of this role so well that my manager rarely has to double-check my work. Over the next two years, I hope to take on larger ownership — such as handling a small account or helping onboard new freshers. I want strong fundamentals in one field rather than switching jobs every few months.',
    tip: 'Balance ambition with patience. Managers value freshers who want to learn properly before asking for rapid jumps.',
  },
  {
    id: 'salary-expectation',
    category: 'Compensation',
    shortLabel: 'What salary do you expect?',
    question: 'What are your salary expectations as a fresher?',
    answer:
      'As a fresher, my first priority is learning the role well inside a supportive team. I checked typical starting ranges for this position in our city and I am comfortable with the standard fresher band your company offers. Could you share the range budgeted for this role?',
    tip: 'Research local starting ranges beforehand so you stay calm and flexible without sounding unprepared.',
  },
];

export const PRODUCTS: ProductRecord[] = [
  {
    id: 'fresher-interview-question-bank',
    slug: 'fresher-interview-question-bank',
    collectionSlug: 'interview-prep',
    title: 'Interview Mastery Book',
    shortBenefit:
      '265 interview questions with sample answers, plus 5 frameworks, 30 GD topics and a 14-day plan.',
    description:
      'A complete 79+ page PDF for Indian freshers in any field or industry. Every one of the 265 questions includes why interviewers ask it, a natural sample answer, and a mistake to avoid — alongside 5 answer frameworks, a Story Bank worksheet, a Group Discussion guide with 30 topics, mock interview scorecards, a 14-day plan, a hiring glossary, and job scam warnings.',
    formatLabel: 'PDF Book · Instant download',
    pagesLabel: '79+ pages',
    questionCount: 265,
    fileSizeLabel: '~216 KB PDF',
    status: 'available',
    priceInr: SITE_CONFIG.flagshipPriceInr,
    originalPriceInr: SITE_CONFIG.flagshipOriginalPriceInr,
    tag: 'Flagship',
    highlights: [
      '265 questions: why they ask it, sample answer & mistake to avoid',
      '110 field-specific questions across 10 fields (commerce, media, science, MBA, HR, sales & more)',
      '5 answer frameworks, Story Bank worksheet, salary/offers & scam warnings',
      'Group Discussion guide (30 topics), mock scorecards, power phrases & 14-day plan',
    ],
    sectionsInside: [
      {
        number: '01',
        title: 'Foundations, Frameworks & Story Bank',
        summary:
          'How to use this book, how interviews work in India, what interviewers really score, five answer frameworks, your Story Bank worksheet, and before/during/after guides.',
        count: 'Pages 4–9',
        sampleQuestion: 'How do interviewers score fresher answers?',
      },
      {
        number: '02',
        title: 'Part A · Core Interview Questions',
        summary:
          'Introductions, motivation, strengths, weaknesses, and classic fresher questions — each with why they ask, sample answer, and mistake to avoid.',
        count: '63 questions · p. 10',
        sampleQuestion: 'Tell me about yourself.',
      },
      {
        number: '03',
        title: 'Part B · Behavioural Questions',
        summary:
          'Teamwork, deadlines, disagreements, and ownership prompts built around college projects, fests, and everyday life.',
        count: '40 questions · p. 22',
        sampleQuestion: 'Tell me about a time a group task went wrong.',
      },
      {
        number: '04',
        title: 'Part C · Situational Questions',
        summary:
          'Calm, practical ways to think aloud under pressure, conflicting priorities, and unfamiliar workplace scenarios.',
        count: '30 questions · p. 31',
        sampleQuestion: 'What would you do if two deadlines clashed?',
      },
      {
        number: '05',
        title: 'Part D · Field-Specific Questions',
        summary:
          'Role-ready questions spanning 10 fields: commerce, media, science, MBA, HR, sales, and more.',
        count: '110 questions · p. 37',
        sampleQuestion: 'How would you approach a real problem in your field?',
      },
      {
        number: '06',
        title: 'Part E · Phone, Video & Virtual Interviews',
        summary:
          'Camera presence, audio clarity, remote etiquette, and answering confidently on screening calls.',
        count: '10 questions · p. 60',
        sampleQuestion: 'How do you handle a sudden lag or interruption on a video call?',
      },
      {
        number: '07',
        title: 'Part F · Salary, Offers & Negotiation',
        summary:
          'Calm, respectful answers for CTC expectations, offer evaluation, joining timelines, and fresher negotiation.',
        count: '12 questions · p. 63',
        sampleQuestion: 'What are your salary expectations?',
      },
      {
        number: '08',
        title: 'GD Guide, Mock Toolkit & 14-Day Plan',
        summary:
          'Group Discussion guide with 30 topics (p. 66), mock interview scorecards & log (p. 72), 14-day preparation plan (p. 74), hiring glossary (p. 75), job scam awareness & power phrases (p. 76), final checklist (p. 78), and full question index (p. 79).',
        count: 'Pages 66–79+',
        sampleQuestion: 'How do I speak up politely in a Group Discussion?',
      },
    ],
    whoIsItFor: [
      'Indian freshers from any field or industry preparing for their first interviews',
      'Students across commerce, media, science, MBA, HR, sales, and general non-tech tracks',
      'Candidates facing phone/video screenings, Group Discussions, or salary questions for the first time',
      'Graduates who want structured frameworks, mock scorecards, and scam warnings in one book',
    ],
    whoIsItNotFor: [
      'Software engineers looking specifically for DSA, live coding, or system design drills',
      'Senior executives with 5+ years of experience preparing for C-suite panels',
      'Anyone expecting to memorise scripts blindly instead of adapting answers with their own stories',
    ],
    samplePages: [
      {
        id: 'pg-frameworks',
        label: '5 frameworks',
        eyebrow: 'Foundations · Answer structures',
        heading: 'Five answer frameworks + Story Bank worksheet.',
        body: 'Learn how interviews actually work in India, what interviewers score, and how to turn college projects, fests, and everyday responsibilities into crisp structured answers using five repeatable frameworks.',
        note: 'Pages 4–9 · Includes a fillable Story Bank worksheet and before/during/after guide.',
        pageNumber: 'Page 07',
      },
      {
        id: 'pg-core',
        label: 'Core Qs (63)',
        eyebrow: 'Part A · Core Interview Questions',
        heading: 'Every question shows why they ask, a sample answer & what to avoid.',
        body: '“I am a final-year B.Com graduate from Pune interested in operations and customer coordination. During college, I managed schedules and vendor follow-ups for our annual fest of 400 students…”',
        note: 'Part A opens the 265-question bank (Core 63 · Behavioural 40 · Situational 30 · Field 110 · Virtual 10 · Salary 12).',
        pageNumber: 'Page 10',
      },
      {
        id: 'pg-gd',
        label: 'GD + 30 topics',
        eyebrow: 'Group Discussion guide',
        heading: 'Speak clearly and lead calmly in Group Discussions.',
        body: 'Covers how to enter a crowded discussion without interrupting, structure your points concisely, handle disagreement respectfully, and practise across 30 current fresher GD topics.',
        note: 'Page 66 · Paired with the mock interview toolkit, scorecards, and practice log (p. 72).',
        pageNumber: 'Page 66',
      },
      {
        id: 'pg-plan',
        label: '14-day plan',
        eyebrow: 'Action toolkit & reference',
        heading: '14-day plan, hiring glossary, scam warnings & power phrases.',
        body: 'Follow a calm two-week schedule instead of last-night cramming. Includes a hiring glossary (p. 75), job scam awareness so you spot fake offers early (p. 76), power phrases (p. 76), a final checklist (p. 78), and a complete question index (p. 79).',
        note: 'Everything indexed for fast last-minute revision on your phone.',
        pageNumber: 'Page 74',
      },
    ],
    productFaqs: [
      {
        id: 'pfaq-1',
        question: 'Is this a physical book or a PDF download?',
        answer:
          'It is a 79+ page downloadable PDF book (~216 KB). You get instant access right after payment on the confirmation page, plus an email copy for safekeeping.',
      },
      {
        id: 'pfaq-2',
        question: 'Which fields are covered inside the 110 field-specific questions?',
        answer:
          'Part D covers 10 fields including commerce, media, science, MBA, HR, sales, and more — alongside 155 universal core, behavioural, situational, video, and salary questions.',
      },
      {
        id: 'pfaq-3',
        question: 'Can I read it comfortably on a normal Android phone?',
        answer:
          'Yes. It is a lightweight ~216 KB PDF formatted with clean hierarchy and an indexed question list (page 79) so you can jump straight to any topic offline.',
      },
      {
        id: 'pfaq-4',
        question: 'What if I have payment trouble or do not receive the link?',
        answer:
          'Message us on WhatsApp (+91 6006584894) or email support@firststepindia.site with your payment reference ID. We verify and re-send your download link directly.',
      },
    ],
  },
  {
    id: 'ats-resume-template-guide',
    slug: 'ats-resume-template-guide',
    collectionSlug: 'resume-and-cv',
    title: 'ATS Resume Template + Guide',
    shortBenefit:
      '10 Word resume templates, 10 filled sample PDFs, a 13-page Start Here guide, and 3 bonus sheets in one ready-to-edit ZIP.',
    description:
      'A complete 24-file pack built for Indian freshers across 10 non-tech and general fields. Pick the editable Word template matching your stream, follow the 13-page Start Here guide and fictional sample PDFs, and check everything with the printable one-page checklist before applying.',
    formatLabel: 'ZIP Pack (24 files) · Instant download',
    pagesLabel: '24 files',
    questionCount: 0,
    fileSizeLabel: '~390 KB ZIP',
    status: 'available',
    priceInr: SITE_CONFIG.atsResumePriceInr,
    originalPriceInr: null,
    tag: 'Available now',
    highlights: [
      '13-page Start Here PDF guide + worksheet & 12 bullet upgrades',
      '10 editable Word (.docx) templates across Indian fresher fields',
      '10 filled sample PDFs (one per template, fictional examples)',
      'Bonus: 120 action verbs, 200 keywords & printable checklist',
    ],
    sectionsInside: [
      {
        number: '01',
        title: 'Start Here Guide (13-page PDF)',
        summary:
          'How ATS screening works, choosing the right template, writing every section, an India-specific choices table, a 5-minute self-test, a brain-dump worksheet, and 12 before/after bullet upgrades.',
        count: '1 PDF · 13 pages',
      },
      {
        number: '02',
        title: '10 Editable Word (.docx) Templates',
        summary:
          'Clean single-column layouts for Universal Fresher, Commerce/Finance, Arts/Media, Science, MBA, HR/Operations, Sales/Marketing, Healthcare, Teaching, and Government/PSU.',
        count: '10 DOCX files',
      },
      {
        number: '03',
        title: '10 Filled Sample PDFs',
        summary:
          'One completed example per template created for fictional candidates and clearly marked as samples, so you can see ideal spacing, tone, and bullet length.',
        count: '10 PDF files',
      },
      {
        number: '04',
        title: 'Bonus Reference Pack',
        summary:
          '120 strong action verbs, 200 field-specific ATS keywords spread across all 10 tracks, and a one-page printable pre-send checklist.',
        count: '3 Bonus files',
      },
    ],
    whoIsItFor: [
      'Indian college students and freshers creating their first single-page ATS-safe resume',
      'Graduates across Commerce, Arts, Science, MBA, HR, Marketing, Healthcare, Teaching, or PSU tracks',
      'Anyone tired of Canva graphics that break inside automated job portals',
      'Freshers who want real editable Word files plus filled sample PDFs to compare side by side',
    ],
    whoIsItNotFor: [
      'Experienced professionals seeking executive multi-page CV redesigns',
      'People looking for a done-for-you custom resume writing service',
      'Design-heavy portfolios requiring multi-column illustrations or graphics',
    ],
    samplePages: [
      {
        id: 'ats-guide',
        label: 'Start Here guide',
        eyebrow: 'Inside the 13-page PDF',
        heading: 'India-specific resume choices, explained plainly.',
        body: 'Includes a side-by-side table answering the questions freshers worry about most: whether to add a photo, date of birth, declaration, CGPA vs percentage, languages, and college fests — plus a 5-minute self-test before you hit upload.',
        note: 'Also contains a brain-dump worksheet and 12 before/after bullet upgrades.',
        pageNumber: 'Guide · 13 pages',
      },
      {
        id: 'ats-templates',
        label: '10 Word templates',
        eyebrow: 'Editable .docx files',
        heading: 'One layout tailored for each major stream.',
        body: 'Universal Fresher · Commerce/Finance · Arts/Media · Science · MBA · HR/Operations · Sales/Marketing · Healthcare · Teaching · Government/PSU. Standard fonts and clean single-column headings keep every file safe for ATS parsers.',
        note: 'Opens cleanly in Microsoft Word, Google Docs, and LibreOffice.',
        pageNumber: '10 DOCX files',
      },
      {
        id: 'ats-samples',
        label: '10 sample PDFs',
        eyebrow: 'Fictional completed examples',
        heading: 'See exactly how a finished page should look.',
        body: 'Every single Word template comes paired with a filled sample PDF built for a fictional graduate and clearly marked as a sample — giving you realistic phrasing for projects, internships, certifications, and college activities.',
        note: 'Read on Android, iOS, or laptop while drafting your own copy.',
        pageNumber: '10 Sample PDFs',
      },
      {
        id: 'ats-bonus',
        label: 'Bonus sheets',
        eyebrow: 'Quick-reference extras',
        heading: '120 verbs, 200 keywords & a printable checklist.',
        body: 'Swap weak phrases like "responsible for" using the 120 action verbs list, check your draft against 200 ATS keywords organised across 10 fields, and tick off formatting details using the one-page printable checklist.',
        note: 'All 24 files come neatly grouped inside one ~390 KB ZIP folder.',
        pageNumber: '3 Bonus files',
      },
    ],
    productFaqs: [
      {
        id: 'ats-faq-1',
        question: 'What software do I need to edit the templates?',
        answer:
          'All 10 templates are standard Word (.docx) files. You can edit them in Microsoft Word, upload them to free Google Docs, or open them in LibreOffice, then export as PDF when finished.',
      },
      {
        id: 'ats-faq-2',
        question: 'Can I open the ZIP file on an Android phone?',
        answer:
          'Yes. Modern Android Files and Google Drive apps unzip small folders (~390 KB) in seconds. For easiest editing of Word files, we recommend Google Docs on mobile or a laptop.',
      },
      {
        id: 'ats-faq-3',
        question: 'Are the 10 sample PDFs real people’s resumes?',
        answer:
          'No. Every sample PDF uses fictional details and is clearly marked as a sample so you can learn structure and tone safely without copying anyone’s real information.',
      },
      {
        id: 'ats-faq-4',
        question: 'How do I receive the pack after paying?',
        answer:
          'Right after Razorpay confirms payment, you get instant access to download FirstStep_ATS_Resume_Template_Pack.zip along with backup support by email or WhatsApp if you ever need it re-sent.',
      },
    ],
  },
  {
    id: 'career-roadmap-guide',
    slug: 'career-roadmap-guide',
    collectionSlug: 'career-roadmaps',
    title: 'Career Roadmap Guide',
    shortBenefit: 'Realistic breakdowns of entry-level non-tech paths across Indian companies.',
    description:
      'Understand what operations, HR, marketing, sales, finance, and customer success roles actually look like day to day before you apply blindly.',
    formatLabel: 'PDF workbook',
    pagesLabel: 'Coming soon',
    questionCount: 0,
    fileSizeLabel: 'TBA',
    status: 'coming_soon',
    priceInr: null,
    originalPriceInr: null,
    tag: 'Coming soon',
    highlights: [
      'Side-by-side fresher role comparison',
      'Practical first-90-day learning priorities',
    ],
    sectionsInside: [],
    whoIsItFor: [],
    whoIsItNotFor: [],
    samplePages: [],
    productFaqs: [],
  },
  {
    id: 'job-search-kit',
    slug: 'job-search-kit',
    collectionSlug: 'bundles',
    title: 'Job Search Kit',
    shortBenefit: 'Outreach messages, follow-up emails, and a calm weekly application tracker.',
    description:
      'Stop sending resumes into silence. Use straightforward LinkedIn, email, and WhatsApp outreach scripts alongside a simple follow-up system.',
    formatLabel: 'Templates + tracker kit',
    pagesLabel: 'Coming soon',
    questionCount: 0,
    fileSizeLabel: 'TBA',
    status: 'coming_soon',
    priceInr: null,
    originalPriceInr: null,
    tag: 'Coming soon',
    highlights: [
      'Outreach & referral message templates',
      'Weekly application follow-up tracker',
    ],
    sectionsInside: [],
    whoIsItFor: [],
    whoIsItNotFor: [],
    samplePages: [],
    productFaqs: [],
  },
];

export function getFlagshipProduct(): ProductRecord {
  return PRODUCTS[0];
}

export function getProductBySlug(slug: string): ProductRecord | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCollection(slug: string): ProductRecord[] {
  if (slug === 'all') return PRODUCTS;
  return PRODUCTS.filter((p) => p.collectionSlug === slug);
}
