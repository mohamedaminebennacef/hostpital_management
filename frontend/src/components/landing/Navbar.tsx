import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, User, Hospital } from 'lucide-react';

const Navbar: React.FC = () => {
  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-x-0 top-0 z-50 backdrop-blur-md bg-white/60 dark:bg-slate-900/60 border-b border-slate-200/40"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-sky-600 shadow-md flex items-center justify-center text-white font-bold">
              <Hospital className="w-5 h-5" />
            </div>
            <div className="font-semibold text-lg">Medisync Santé</div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-700">
            <a href="#features" className="hover:underline">Features</a>
            <a href="#faq" className="hover:underline">FAQ</a>
            <a href="#faq" className="hover:underline">About us</a>
            <a href="/login" className="px-4 py-2 rounded-full bg-sky-600 text-white shadow hover:scale-105 transform transition">Get Started</a>
          </nav>
          <div className="md:hidden" />
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;
