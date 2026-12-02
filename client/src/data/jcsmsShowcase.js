// Verified against the local JCSMS source; no deployment or adoption inferred.
export const jcsmsShowcase = {
  title: 'JIT Class Schedule Management System',
  description: 'A campus timetable application for organizing courses, instructors, rooms, and published class schedules at Jimma Institute of Technology.',
  long_description: 'JCSMS supports timetable preparation and publication for Jimma Institute of Technology. Scheduler and department workflows organize course offerings, instructors, rooms, academic years, and sections, while students and instructors look up published schedules. Built with React, Express, and MySQL.',
  technologies: 'React, JavaScript, Vite, Node.js, Express, MySQL',
  link: 'https://github.com/Girma-Ashetu/JCSMS',
  demo_url: 'https://results-parties-ratios-pro.trycloudflare.com/',
  image_url: 'jcsms-home.png',
  featured: false,
  case_study: {
    problem: 'Timetable planning needs to coordinate instructors, student sections, course offerings, and available rooms, then provide a clear published schedule for students and staff.',
    approach: 'A React/Vite frontend connects to an Express API and MySQL database. Role-based workflows separate scheduler, department, instructor, and student access. Timetable validation checks competing room, instructor, and section assignments before a schedule is saved.',
    outcome: 'The source includes academic setup, course-offering approval, timetable editing and publication, filtered schedule search and printing, announcements, and feedback. A temporary Cloudflare Tunnel demo is linked. Its availability depends on the tunnel staying online; authenticated deployment workflows have not yet been verified.',
    lessons: 'Architecture takeaway: scheduling requires validation across several resources at once, while draft timetables and published schedules need distinct access rules.',
  },
};
