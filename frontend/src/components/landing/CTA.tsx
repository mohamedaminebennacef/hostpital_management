import React from 'react';
import { motion } from 'framer-motion';

const CTA: React.FC = () => {
  return (
    <section className="mt-20 py-12 rounded-2xl text-center bg-gradient-to-r from-sky-600 to-cyan-400 text-white">
      <div className="max-w-3xl mx-auto px-6">
        <motion.h2 initial={{ y: 8, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} className="text-3xl font-bold">Start managing your clinic smarter</motion.h2>
        <motion.p className="mt-3">Powerful scheduling, secure records, and AI assistance—built for modern clinics.</motion.p>
        <div className="mt-6 flex justify-center gap-4">
          <a href="/register" className="px-6 py-3 rounded-full bg-white text-sky-600 font-semibold">Get Started</a>
          <a href="#demo" className="px-6 py-3 rounded-full border border-white/30">Book Demo</a>
        </div>
      </div>
    </section>
  );
};

export default CTA;
