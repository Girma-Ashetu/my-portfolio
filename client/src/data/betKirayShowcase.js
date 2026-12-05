// Scope checked against the repository and the deployed tenant home screen.
export const betKirayShowcase = {
  title: 'Bet Kiray',
  description: 'A mobile-first Ethiopian rental marketplace with location search, property-type filters, and monthly rent ranges in ETB.',
  long_description: 'Bet Kiray connects rental discovery with tenant, owner, and administration workflows. Built with Flutter and Dart, Riverpod, and Supabase, with English, Afaan Oromoo, and Amharic localization. The Firebase-hosted web demo opens the tenant home screen. The public catalogue currently shows an empty state; the screenshot is an actual iPhone-sized browser capture.',
  technologies: 'Flutter, Dart, Riverpod, Supabase, PostgreSQL, Firebase Hosting',
  link: 'https://github.com/Girma-Ashetu/bet_kiray',
  source_visibility: 'private',
  demo_url: 'https://bet-kiray-4c2f7.web.app/#/tenant/home',
  image_url: 'bet-kiray-iphone.jpg',
  featured: false,
  case_study: {
    problem: 'Help people looking for a rental in Ethiopia narrow their search by location, property type, and monthly budget, while giving owners a structured listing workflow.',
    approach: 'Flutter provides the interface, Riverpod manages application state, and GoRouter separates tenant, owner, and administration routes. The repository includes Supabase authentication, PostgreSQL data access, storage integration, and localized interfaces in three languages.',
    outcome: 'The deployed tenant home screen loads rental search, property-type chips, ETB price ranges, and a clear empty catalogue state. The repository also contains favorites, inquiries, owner listing screens, and administration modules; their authenticated production flows have not been verified here.',
  },
};
