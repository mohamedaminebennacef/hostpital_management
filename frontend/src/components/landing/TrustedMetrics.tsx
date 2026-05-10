import React from 'react';
import { motion } from 'framer-motion';

const metrics = [
  { label: 'Clinics managed', value: '1,200+' },
  { label: 'Appointments processed', value: '45k/mo' },
  { label: 'Patient records secured', value: '3M+' },
  { label: 'Avg satisfaction', value: '98%' }
];

const TrustedMetrics: React.FC = () => {
  return (
    <section className="mt-12 py-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <motion.div key={m.label} initial={{ y: 8, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08 }} className="bg-white/80 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-200/40 shadow-sm">
            <div className="text-xs text-slate-500">{m.label}</div>
            <div className="mt-1 text-xl font-bold">{m.value}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default TrustedMetrics;
