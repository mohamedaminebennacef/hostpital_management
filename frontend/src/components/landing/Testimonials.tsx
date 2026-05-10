import React from 'react';
import { motion } from 'framer-motion';

const reviews = [
  { name: 'Dr. Maya Patel', role: 'Clinic Director', quote: 'Medisync Santé transformed our scheduling and reduced no-shows by 32%.' },
  { name: 'Carlos Ruiz', role: 'Practice Manager', quote: 'Invoicing and patient records are finally easy and secure.' },
  { name: 'Dr. Linda Chen', role: 'General Practitioner', quote: 'AI notes speed up my charting and reduce admin time.' }
];

const Testimonials: React.FC = () => {
  return (
    <section className="mt-16 py-12">
      <h3 className="text-2xl font-semibold">What clinics say</h3>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((r, i) => (
          <motion.blockquote key={r.name} whileHover={{ y: -6 }} transition={{ type: 'spring' }} className="p-6 rounded-2xl bg-white/80 dark:bg-slate-800/60 border shadow">
            <div className="text-slate-700">“{r.quote}”</div>
            <div className="mt-4 font-semibold">{r.name}</div>
            <div className="text-sm text-slate-500">{r.role}</div>
          </motion.blockquote>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
