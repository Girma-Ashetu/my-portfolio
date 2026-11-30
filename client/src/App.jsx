import { lazy, Suspense, useEffect, useRef } from 'react';
import { createBrowserRouter, RouterProvider, Routes, Route, useLocation, Link, Navigate } from 'react-router-dom';
import SideRail from './components/SideRail';
import AmbientBackground from './components/AmbientBackground';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import { ThemeProvider } from './context/ThemeContext';
const Projects = lazy(() => import('./pages/Projects'));
const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const About = lazy(() => import('./pages/About'));
const Skills = lazy(() => import('./pages/Skills'));
const Education = lazy(() => import('./pages/Education'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
function PageFocus() {
 const { pathname } = useLocation();
 const previous = useRef(pathname);
 useEffect(() => {
   if (previous.current === pathname) return;
   previous.current = pathname;
   const heading = document.querySelector('#main-content h1');
   if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
 }, [pathname]);
 return null;
}
function Content() {
 const { pathname } = useLocation();
 useEffect(() => { window.scrollTo(0, 0); if (/^\/projects\/.+/.test(pathname)) return; const titles = { '/': 'Software Developer', '/about': 'About', '/projects': 'Selected Work', '/skills': 'Skills & Learning', '/education': 'Education', '/contact': 'Contact', '/admin': 'Portfolio Studio' }; document.title = (titles[pathname] || 'Portfolio') + ' | Girma Ashetu Asefa'; }, [pathname]);
 return <><AmbientBackground /><a className="studio-skip" href="#main-content">Skip to content</a><Navbar /><SideRail /><main id="main-content" tabIndex={-1}><Suspense fallback={<div className="studio-loading" role="status">Loading page…</div>}><Routes>
 <Route path="/" element={<Home />} /><Route path="/projects" element={<Projects />} /><Route path="/projects/:slug" element={<ProjectPage />} />
 <Route path="/about" element={<About />} /><Route path="/skills" element={<Skills />} /><Route path="/education" element={<Education />} /><Route path="/contact" element={<Contact />} /><Route path="/admin" element={<Admin />} /><Route path="/certifications" element={<Navigate to="/education" replace />} /><Route path="/experience" element={<Navigate to="/education" replace />} /><Route path="/achievements" element={<Navigate to="/education" replace />} />
 <Route path="*" element={<section className="studio-container studio-project-page"><h1>Page not found</h1><Link to="/">Return home</Link></section>} />
 </Routes><PageFocus /></Suspense></main><Footer /></>;
}
const router = createBrowserRouter([{ path: '*', element: <Content /> }]);
export default function App() { return <ThemeProvider><RouterProvider router={router} /></ThemeProvider>; }
