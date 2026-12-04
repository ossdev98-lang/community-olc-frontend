import { Layers, Users, Zap } from 'lucide-react';
import OLCLogo from '../../components/ui/Logo.jsx';
import mascot from '../../assets/3d model/Smiling Ozone Community Mascot.png';

const benefits = [
  { id: 'peers', icon: Users, label: <>Connect<br />with Peers</> },
  { id: 'updates', icon: Layers, label: <>Share<br />Updates</> },
  { id: 'leads', icon: Zap, label: <>Get<br />Business Leads</> },
];

export default function MobileAuthHero({ description, className = '' }) {
  return (
    <div className={`login-mobile-hero mobile-auth-hero ${className} lg:hidden`}>
      <div className="login-mobile-hero-brand mobile-auth-brand">
        <OLCLogo size={36} showText />
        <div className="mobile-auth-community-badge">
          <Users size={15} aria-hidden="true" />
          <span>Computer Shops Community</span>
        </div>
      </div>
      <div className="login-mobile-hero-copy">
        <p className="mobile-auth-eyebrow">WELCOME TO</p>
        <h1>Ozone Lapcare<br /><span>Community</span></h1>
        <p>{description}</p>
        <div className="login-mobile-accent" />
      </div>
      <img className="login-mobile-mascot" src={mascot} alt="Smiling Ozone Community mascot" />
      <div className="mobile-auth-benefits" aria-label="Community benefits">
        {benefits.map(({ id, icon: Icon, label }) => (
          <div className="mobile-auth-benefit" key={id}>
            <span className="mobile-auth-benefit-icon"><Icon size={20} aria-hidden="true" /></span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
