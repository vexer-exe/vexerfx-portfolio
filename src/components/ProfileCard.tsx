import { useEffect, useState } from 'react';
import { Check, Clock, Copy, Github, Instagram, Plus, Zap } from 'lucide-react';
import { useSiteSettings } from '../lib/siteStore';
import { BrandMark } from './Icons';

interface ProfileCardProps {
  onHireClick: () => void;
}

function formatCurrentTime() {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function ProfileCard({ onHireClick }: ProfileCardProps) {
  const { settings } = useSiteSettings();
  const [time, setTime] = useState(formatCurrentTime);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setTime(formatCurrentTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('vexerfxwork@gmail.com');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = 'mailto:vexerfxwork@gmail.com';
    }
  };

  return (
    <div className="profile-card-wrap reveal-card">
      <div className="profile-card-shell">
        <div className="profile-card-main">
          <div className="profile-card-top">
            <span className="profile-status">
              <span
                className={`profile-status-dot ${settings.availableForWork ? '' : 'is-booked'}`}
                aria-hidden="true"
              />
              {settings.availableForWork ? 'Available for work' : 'Currently Booked'}
            </span>
            <span className="profile-time">
              <Clock size={14} strokeWidth={2} />
              {time}
            </span>
          </div>

          <div className="profile-identity">
            <div className="profile-avatar">
              <BrandMark style={{ width: 28, height: 28 }} />
            </div>
            <div>
              <h3 className="profile-name">VEXERFX</h3>
              <p className="profile-role">Developer · Video Editor · Designer</p>
            </div>
          </div>

          <div className="profile-actions">
            <button type="button" className="profile-btn" onClick={onHireClick}>
              <Plus size={16} strokeWidth={2.2} />
              <span>Hire Me</span>
            </button>
            <button type="button" className="profile-btn" onClick={handleCopyEmail}>
              {copied ? <Check size={16} strokeWidth={2.2} /> : <Copy size={15} strokeWidth={2} />}
              <span>{copied ? 'Copied Email!' : 'Copy Email'}</span>
            </button>
            <a
              href="https://www.instagram.com/vexerfx/"
              target="_blank"
              rel="noopener noreferrer"
              className="profile-btn"
              style={{ textDecoration: 'none' }}
              aria-label="VEXERFX Instagram"
              title="Instagram @vexerfx"
            >
              <Instagram size={16} strokeWidth={2} />
              <span>Instagram</span>
            </a>
            <a
              href="https://github.com/vexer-exe"
              target="_blank"
              rel="noopener noreferrer"
              className="profile-btn"
              style={{ textDecoration: 'none' }}
              aria-label="VEXERFX GitHub"
              title="GitHub @vexer-exe"
            >
              <Github size={16} strokeWidth={2} />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        <div className="profile-card-banner">
          <Zap size={15} strokeWidth={2.2} />
          <span>{settings.statusText}</span>
        </div>
      </div>
    </div>
  );
}
