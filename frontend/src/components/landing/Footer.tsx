import React from 'react';
import { Mail, Phone } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="mt-12 border-t border-slate-200/40 bg-white/50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="font-semibold">Medisync Santé</div>
          <div className="mt-2 text-sm text-slate-600">Modern clinic management for growing practices.</div>
        </div>
        <div>
          <div className="font-semibold">Quick Links</div>
          <ul className="mt-2 text-sm text-slate-600 space-y-1">
            <li><a href="#features">Features</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold">Contact</div>
          <div className="mt-2 text-sm text-slate-600 flex items-center gap-2"><Mail size={16}/> support@medisync.example</div>
          <div className="mt-1 text-sm text-slate-600 flex items-center gap-2"><Phone size={16}/> +1 (555) 123-4567</div>
        </div>
      </div>
      <div className="text-center py-4 text-sm text-slate-500">© {new Date().getFullYear()} Medisync Santé — Built for clinics</div>
    </footer>
  );
};

export default Footer;
