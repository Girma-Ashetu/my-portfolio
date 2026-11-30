// Synced with the verified public showcase. Source-backed implementation details; no adoption metrics inferred.
export const studentShowcase = {
  "title": "SOS Student Record System",
  "description": "A school management web application with student registration, role-specific dashboards, attendance, grading, reporting, and messaging.",
  "long_description": "An academic team project for a secondary-school management workflow. The application brings student registration, academic records, attendance, grades, timetables, and communication into one web interface. A public staging demo is available.",
  "technologies": "JavaScript, HTML, CSS, Bootstrap, Node.js, Express, MySQL, Socket.IO",
  "link": "https://github.com/Girma-Ashetu/SOS-SRS",
  "demo_url": "https://srs-staging.vercel.app/",
  "image_url": "srs-login.jpg",
  "featured": true,
  "case_study": {
    "role": "Full-stack implementation for an academic team project. I implemented the application across the frontend, Express backend, and MySQL data layer.",
    "problem": "Bring student enrolment and academic record workflows into one school-focused application, with distinct screens for administrative staff, registry staff, teachers, students, and parents.",
    "approach": "Built with HTML, CSS, JavaScript, and Bootstrap, backed by Node.js/Express APIs and MySQL. A central implementation challenge is keeping related user, student, and parent records consistent: registration begins a database transaction and commits the related writes together, rolling back on failure. The source also includes bcrypt password hashing, JWT authentication, role checks, Socket.IO notifications, and English/Amharic/Oromo translation.",
    "outcome": "Implemented modules for student registration, classes, attendance, grading, reports, timetables, messaging, and school events. The public staging homepage is reachable; authenticated workflows still need a full end-to-end deployment check.",
    "lessons": "Technical takeaway: multi-record registration needs a single transaction, and role-specific interfaces need server-side authorization as well as frontend controls. The next verification step is to test registration failures and each role end to end on staging. The public homepage is reachable; this case study does not claim measured school adoption or operational improvements."
  }
};
