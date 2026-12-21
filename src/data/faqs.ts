import { SITE_CONFIG } from '../config/site';

export type FaqCategory =
  | 'Buying'
  | 'Payment'
  | 'Delivery and files'
  | 'Refunds'
  | 'Using the book';

export interface FaqEntry {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Buying',
  'Payment',
  'Delivery and files',
  'Refunds',
  'Using the book',
];

export const ALL_FAQS: FaqEntry[] = [
  // Buying
  {
    id: 'b-1',
    category: 'Buying',
    question: 'Is this a physical book or a PDF download?',
    answer:
      'It is a digital PDF download (plus an optional editable ZIP pack for the ATS Resume Template + Guide). Nothing is shipped by courier. You can download straight to your phone or laptop seconds after payment and print a copy for personal use if you like.',
  },
  {
    id: 'b-2',
    category: 'Buying',
    question: 'Do I need to create an account before buying?',
    answer:
      'No account or password is required. Simply tap "Buy now", complete payment on the secure checkout page, and enter your email address so we can send your backup copy.',
  },
  {
    id: 'b-3',
    category: 'Buying',
    question: 'Is this a one-time payment or a monthly subscription?',
    answer:
      'It is strictly a one-time payment. There are no auto-renewals, hidden upsells, or recurring charges.',
  },
  {
    id: 'b-4',
    category: 'Buying',
    question: 'Can I preview the quality before paying?',
    answer:
      'Yes. Visit the Free sample page to download 5 complete questions with sample answers and tips before you decide to buy the full 265-question Interview Mastery Book.',
  },

  // Payment
  {
    id: 'p-1',
    category: 'Payment',
    question: 'Can I pay using UPI (Google Pay, PhonePe, Paytm)?',
    answer:
      'Yes. UPI is the fastest and primary payment method on our hosted checkout page, alongside debit cards, credit cards, and net banking.',
  },
  {
    id: 'p-2',
    category: 'Payment',
    question: 'Is paying on this website safe?',
    answer: `All payments are processed directly through ${SITE_CONFIG.paymentGatewayName}, a trusted hosted checkout gateway. We never see, handle, or store your UPI PIN, card number, or CVV.`,
  },
  {
    id: 'p-3',
    category: 'Payment',
    question: 'Are there any extra or hidden charges at checkout?',
    answer: `The product price is shown clearly in Indian Rupees (INR). Applicable tax details are noted transparently (${SITE_CONFIG.taxesNote}). No surprise platform fees are added by us.`,
  },
  {
    id: 'p-4',
    category: 'Payment',
    question: 'What if money was deducted from my bank but the payment failed?',
    answer:
      'If a UPI or card payment fails after debiting your account, banks usually reverse the amount automatically within a few working days. If you still need help, email or WhatsApp us with your transaction reference ID.',
  },

  // Delivery and files
  {
    id: 'd-1',
    category: 'Delivery and files',
    question: 'When will I receive the PDF after paying?',
    answer: `Immediately. You are taken to the confirmation page with a direct download button, and a backup email is sent within ${SITE_CONFIG.refundTimeline.emailDeliveryMinutes} minutes.`,
  },
  {
    id: 'd-2',
    category: 'Delivery and files',
    question: 'I did not see the email in my inbox. What should I do?',
    answer:
      'First check your Spam, Junk, or Promotions tab for our brand name. If it still is not there, send us your payment ID via email or WhatsApp and we will re-send your download link directly.',
  },
  {
    id: 'd-3',
    category: 'Delivery and files',
    question: 'Can I read the PDF on a mid-range Android phone?',
    answer:
      'Yes. The layout is designed with comfortable text sizes, clean contrast, and lightweight file size so it opens smoothly in Google Drive, Adobe Acrobat, or your phone’s built-in PDF viewer.',
  },
  {
    id: 'd-4',
    category: 'Delivery and files',
    question: 'Can I share the PDF with my college friends or Telegram group?',
    answer:
      'No. Each purchase grants one personal, non-transferable licence for your own preparation. You can print a copy for yourself and save it on your own phone and laptop, but please do not redistribute or upload it.',
  },

  // Refunds
  {
    id: 'r-1',
    category: 'Refunds',
    question: 'What is your refund and cancellation policy?',
    answer:
      'Because our guides are instant-download digital files, cancellations are not possible after delivery. However, duplicate payments, failed deliveries, or corrupted files are always fixed or refunded. Read our full Refund and Cancellation Policy page for exact timelines.',
  },
  {
    id: 'r-2',
    category: 'Refunds',
    question: 'What if I accidentally paid twice for the same guide?',
    answer: `Write to us with both payment reference IDs. We verify duplicate charges and initiate a refund within ${SITE_CONFIG.refundTimeline.refundWorkingDays} working days to the original payment method.`,
  },
  {
    id: 'r-3',
    category: 'Refunds',
    question: 'How quickly do you reply to support or refund requests?',
    answer: `We aim to respond to all emails and WhatsApp messages within ${SITE_CONFIG.refundTimeline.responseHours} on working days.`,
  },

  // Using the book
  {
    id: 'u-1',
    category: 'Using the book',
    question: 'Which fields does the Interview Mastery Book cover?',
    answer:
      'It is built for freshers in any field or industry. Part D includes 110 field-specific questions across 10 fields (commerce, media, science, MBA, HR, sales, and more), alongside 155 universal core, behavioural, situational, video, and salary questions.',
  },
  {
    id: 'u-2',
    category: 'Using the book',
    question: 'Does it help if I have zero internships, a study gap, or a backlog?',
    answer:
      'Yes. The foundations section includes a Story Bank worksheet to turn college fests and projects into strong answers, and Part A & Part B cover calm, honest responses for tricky background questions.',
  },
  {
    id: 'u-3',
    category: 'Using the book',
    question: 'Should I memorise the sample answers word for word?',
    answer:
      'No. Treat every sample answer as a clear structure to adapt using your own degree, college examples, and natural speaking tone. Every question also notes why interviewers ask it and what mistake to avoid.',
  },
  {
    id: 'u-4',
    category: 'Using the book',
    question: 'Does buying this guide guarantee me a job?',
    answer:
      'No honest guide can guarantee a job offer. Hiring depends on your background, preparation, communication, and the employer. This book gives you calm structure, better answers, GD practice, scam warnings, and a 14-day plan so you perform at your best.',
  },
  {
    id: 'u-5',
    category: 'Using the book',
    question: 'Can I ask for a custom bundle or a new feature?',
    answer:
      'Yes, we love hearing from you. Whether you want a custom bundle for your field, a guide for your college placement batch, or a change on this website, visit our Tell us what you need page (/request). A real person reads every message, and we always give you an honest reply.',
  },
];

export function filterFaqs(
  faqs: FaqEntry[],
  category: FaqCategory | 'All',
  query: string
): FaqEntry[] {
  const q = query.trim().toLowerCase();
  return faqs.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}
