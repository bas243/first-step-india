export interface CollectionItem {
  slug: string;
  number: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  status: 'available' | 'coming_soon';
  productCountLabel: string;
  seoTitle: string;
  seoDescription: string;
}

export const COLLECTIONS: CollectionItem[] = [
  {
    slug: 'interview-prep',
    number: '01',
    name: 'Interview Prep',
    shortDescription: '265 fresher questions, sample answers, frameworks, GD topics, and 14-day plans.',
    longDescription:
      'Calm, practical interview handbooks built for Indian freshers in any field or industry — covering commerce, media, science, MBA, HR, sales, and more.',
    status: 'available',
    productCountLabel: '1 book available',
    seoTitle: 'Interview Prep Guides for Indian Freshers',
    seoDescription:
      'Interview Mastery Book PDF with 265 questions, sample answers, 5 frameworks, 30 GD topics, mock scorecards, and a 14-day preparation plan.',
  },
  {
    slug: 'resume-and-cv',
    number: '02',
    name: 'Resume & CV',
    shortDescription: 'Clean, single-page ATS-safe resume templates for zero-experience graduates.',
    longDescription:
      'Templates and writing guides built to turn college fests, group projects, and short internships into honest, recruiter-friendly resumes.',
    status: 'available',
    productCountLabel: '1 pack available',
    seoTitle: 'ATS Resume Templates & Guide for Freshers',
    seoDescription:
      '10 editable Word resume templates, 10 filled sample PDFs, a 13-page Start Here guide, and bonus checklists for Indian freshers.',
  },
  {
    slug: 'career-roadmaps',
    number: '03',
    name: 'Career Roadmaps',
    shortDescription: 'Clear role comparisons across non-tech fresher tracks in India.',
    longDescription:
      'Short, plain-English guides comparing entry-level roles in operations, HR, marketing, sales, finance, and client success.',
    status: 'coming_soon',
    productCountLabel: 'Coming soon',
    seoTitle: 'Career Roadmaps for Non-Tech Freshers (Coming Soon)',
    seoDescription:
      'Honest breakdowns of realistic entry-level career tracks for Indian college graduates.',
  },
  {
    slug: 'bundles',
    number: '04',
    name: 'Bundles',
    shortDescription: 'Complete fresher prep kits combining interviews, resumes, and outreach.',
    longDescription:
      'Once our resume and roadmap kits launch, we will offer them together at a lower combined price.',
    status: 'coming_soon',
    productCountLabel: 'Coming soon',
    seoTitle: 'Fresher Career Prep Bundles (Coming Soon)',
    seoDescription:
      'Combined digital prep kits bringing together interview answers, resume templates, and job search trackers.',
  },
];

export function getCollectionBySlug(slug: string): CollectionItem | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}
