import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CookiePopup,
  GradualScrollBlur,
  Loader,
  Navbar,
  ProjectBriefModal,
  Sidetab,
} from './components/Chrome';
import { SiteSettingsProvider } from './lib/siteStore';
import { AdminDashboard } from './pages/AdminDashboard';
import { ClientDeliveryPage } from './pages/ClientDeliveryPage';
import { HeroBentoSection } from './sections/HeroBentoSection';
import { ServicesSection } from './sections/ServicesSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { GithubIntroSection } from './sections/GithubIntroSection';
import { StoriesSection } from './sections/StoriesSection';
import { KpiSection } from './sections/KpiSection';
import { StarburstSection } from './sections/StarburstSection';
import { FaqSupportSection } from './sections/FaqSupportSection';
import { FooterSection } from './sections/GlobeFooterSections';

gsap.registerPlugin(ScrollTrigger);

function getDeliveryToken() {
  const hash = window.location.hash;
  if (hash.startsWith('#delivery=')) {
    return decodeURIComponent(hash.slice('#delivery='.length)).trim();
  }
  if (window.location.pathname.startsWith('/delivery/')) {
    return decodeURIComponent(window.location.pathname.slice('/delivery/'.length)).trim();
  }
  return '';
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(
    () => window.location.pathname === '/admin' || window.location.hash === '#admin'
  );
  const [deliveryToken, setDeliveryToken] = useState(getDeliveryToken);

  useEffect(() => {
    const syncRoute = () => {
      setIsAdmin(
        window.location.pathname === '/admin' || window.location.hash === '#admin'
      );
      setDeliveryToken(getDeliveryToken());
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
          window.history.pushState({}, '', '/');
          setIsAdmin(false);
        } else {
          window.location.hash = 'admin';
          setIsAdmin(true);
        }
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (deliveryToken) {
    return (
      <SiteSettingsProvider>
        <div className="light-rays is-global" aria-hidden="true">
          <div className="light-rays-grid" />
          <div className="light-ray light-ray-1" />
          <div className="light-ray light-ray-2" />
          <div className="light-ray light-ray-3" />
        </div>
        <ClientDeliveryPage token={deliveryToken} />
      </SiteSettingsProvider>
    );
  }

  if (isAdmin) {
    return (
      <SiteSettingsProvider>
        <div className="light-rays is-global" aria-hidden="true">
          <div className="light-rays-grid" />
          <div className="light-ray light-ray-1" />
          <div className="light-ray light-ray-2" />
          <div className="light-ray light-ray-3" />
        </div>
        <AdminDashboard />
      </SiteSettingsProvider>
    );
  }

  return (
    <SiteSettingsProvider>
      <PortfolioHome />
    </SiteSettingsProvider>
  );
}

function PortfolioHome() {
  const [loaderDone, setLoaderDone] = useState(false);
  const [navReady, setNavReady] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (modalOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [modalOpen]);

  useEffect(() => {
    const loaderTimer = window.setTimeout(() => {
      setLoaderDone(true);
      setNavReady(true);
    }, 1250);

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      gsap.from('.reveal-hero', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 1.2,
      });

      gsap.utils.toArray<HTMLElement>('.reveal-text').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });
    });

    return () => {
      window.clearTimeout(loaderTimer);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <>
      <div className="light-rays is-global" aria-hidden="true">
        <div className="light-rays-grid" />
        <div className="light-ray light-ray-1" />
        <div className="light-ray light-ray-2" />
        <div className="light-ray light-ray-3" />
      </div>
      <Loader done={loaderDone} />
      <Navbar ready={navReady} onOpenModal={() => setModalOpen(true)} />
      <Sidetab onOpenModal={() => setModalOpen(true)} />
      <CookiePopup />
      <ProjectBriefModal open={modalOpen} onClose={() => setModalOpen(false)} />

      <main style={{ position: 'relative', zIndex: 1 }}>
        <HeroBentoSection onOpenModal={() => setModalOpen(true)} />
        <div className="fs-spacer" />
        <ServicesSection onOpenModal={() => setModalOpen(true)} />
        <div className="fs-spacer" />
        <ProjectsSection />
        <div className="fs-spacer" />
        <GithubIntroSection />
        <div className="fs-spacer" />
        <StoriesSection onOpenModal={() => setModalOpen(true)} />
        <div className="fs-spacer" />
        <KpiSection />
        <div className="fs-spacer" />
        <StarburstSection />
        <div className="fs-spacer" />
        <FaqSupportSection onOpenModal={() => setModalOpen(true)} />
        <div className="fs-spacer" />
        <FooterSection />
      </main>
      <GradualScrollBlur />
    </>
  );
}
