// Stack and scope checked against the local PHMS source. No production-use claims.
export const phmsShowcase = {
  title: 'Photo House Management System',
  description: 'A staff workspace for photography studios, connecting customer orders, payments, production files, equipment, and branch operations.',
  long_description: 'PHMS brings photography-studio workflows into one staff application: taking an order, tracking payments, coordinating editing and deliverables, and managing equipment and branch administration. Built with Angular, NestJS, and PostgreSQL. A deployed web demo is available.',
  technologies: 'Angular, TypeScript, NestJS, PostgreSQL, TypeORM, Tailwind CSS',
  link: 'https://github.com/Girma-Ashetu/PHMS',
  source_visibility: 'private',
  demo_url: 'https://phms-delta.vercel.app/',
  image_url: 'phms-dashboard.png',
  featured: false,
  case_study: {
    problem: 'Photography work spans bookings, pricing, customer payments, media handovers, editing, delivery, and equipment custody. PHMS organizes these related workflows within a branch-based staff workspace.',
    approach: 'An Angular client connects to a NestJS API with TypeORM and PostgreSQL. The source separates order, production, and payment states, with staff permissions, branch-scoped operations, and transaction-based payment workflows.',
    outcome: 'The source contains modules for customers and orders, catalogue pricing, payment recording and reversals, production file tracking, equipment checkout and returns, field allowances, and HR. A deployed web demo is available; authenticated end-to-end workflows still need deployment verification.',
    lessons: 'Architecture takeaway: commercial progress, production progress, and payment status need separate models. Financial corrections and equipment movements also need traceable records rather than silently replacing history.',
  },
};
