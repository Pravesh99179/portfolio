import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import AsideLeft from "./components/AsideLeft";
import AsideRight from "./components/AsideRight";
import GridOverlay from "./components/GridOverlay";
import Header from "./components/Header";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const Work = lazy(() => import("./pages/Work"));
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const Experience = lazy(() => import("./pages/Experience"));
const About = lazy(() => import("./pages/About"));
const ContactPage = lazy(() => import("./pages/Contact"));
const SystemPage = lazy(() => import("./pages/System"));

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <div className="layout" data-home={pathname === "/" || undefined}>
        <AsideLeft />
        <main id="main" className="main">
          {/* Keyed by path so every route change replays the page-enter animation. */}
          <div key={pathname} className="page-enter">
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/work" element={<Work />} />
                <Route path="/work/:slug" element={<CaseStudy />} />
                <Route path="/experience" element={<Experience />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/system" element={<SystemPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
        </main>
        <AsideRight />
      </div>
      <GridOverlay />
    </>
  );
}
