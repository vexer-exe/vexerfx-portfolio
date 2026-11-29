import { useState } from 'react';
import { Mail, Plus } from 'lucide-react';
import { ProfileCard } from '../components/ProfileCard';

const FAQ_ITEMS = [
  {
    id: 'timeline',
    question: 'How fast can you deliver a website or video edit?',
    answer:
      'Most high-retention video edits and motion reels are delivered within 3–5 days. Full custom React/Next.js websites and interactive lab builds typically ship in 1–3 weeks depending on scope.',
  },
  {
    id: 'stack',
    question: 'What tools and stack do you build with?',
    answer:
      'For web and lab development I use React, TypeScript, Next.js, GSAP, and Three.js. For video editing, motion graphics, and VFX I work in After Effects, Premiere Pro, and DaVinci Resolve.',
  },
  {
    id: 'revisions',
    question: 'How do revisions and feedback work?',
    answer:
      'Every project includes structured review checkpoints so we lock in pacing, layout, and motion early. Feedback is turned around quickly with clear version updates until you are 100% happy.',
  },
  {
    id: 'bundle',
    question: 'Can I combine web development with video & branding?',
    answer:
      'Yes — most clients pair a custom site build with a launch showreel, product motion clips, and matching graphic assets so the entire brand launches cohesively.',
  },
];

export function FaqSupportSection({ onOpenModal }: { onOpenModal: () => void }) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[3].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="contact" className="fs-section eb-section" aria-label="Support and Frequently Asked Questions">
      <ProfileCard onHireClick={onOpenModal} />

      {/* EcomBold-style 24/7 Support Card */}
      <div className="eb-support-card reveal-card">
        <div className="eb-arc eb-arc-left" aria-hidden="true" />
        <div className="eb-arc eb-arc-right" aria-hidden="true" />

        <div className="eb-envelope eb-envelope-left" aria-hidden="true">
          <Mail size={28} strokeWidth={1.6} />
        </div>
        <div className="eb-envelope eb-envelope-right" aria-hidden="true">
          <Mail size={28} strokeWidth={1.6} />
        </div>

        <div className="eb-support-content">
          <h2 className="eb-support-title">
            24/7
            <br />
            Direct <span className="eb-serif-italic">Support</span>
          </h2>
          <p className="eb-support-desc">
            Share your project brief, ask questions anytime, and get direct updates from VEXERFX.
          </p>
          <button type="button" className="eb-primary-btn" onClick={onOpenModal}>
            Start Now
          </button>
        </div>
      </div>

      {/* EcomBold-style FAQ Accordion */}
      <div className="eb-faq-card reveal-card">
        <h2 className="eb-faq-title">
          Frequently
          <br />
          Asked <span className="eb-serif-italic">Questions</span>
        </h2>

        <div className="eb-faq-list" role="region" aria-label="FAQ items">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const btnId = `faq-btn-${item.id}`;
            return (
              <div key={item.id} className={`eb-faq-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  id={btnId}
                  type="button"
                  className="eb-faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="eb-faq-question">{item.question}</span>
                  <span className={`eb-faq-icon ${isOpen ? 'is-open' : ''}`} aria-hidden="true">
                    <Plus size={16} strokeWidth={2.4} />
                  </span>
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className={`eb-faq-panel-wrap ${isOpen ? 'is-open' : ''}`}
                  aria-hidden={!isOpen}
                >
                  <div className="eb-faq-panel-inner">
                    <div className="eb-faq-panel">
                      <p className="eb-faq-answer">{item.answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
