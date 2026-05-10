import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

const stats = [
  { label: 'Clinics', value: '1,200+' },
  { label: 'Appointments / mo', value: '45k+' },
  { label: 'Records Secured', value: '3M+' },
  { label: 'Satisfaction', value: '98%' }
];

const Hero: React.FC = () => {
  return (
    <section className="pt-28 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <motion.h1 initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }} className="text-4xl sm:text-5xl font-bold leading-tight">
            Simplify clinic management with AI-powered workflow
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mt-4 text-lg text-slate-600 max-w-xl">
            Medisync Santé brings scheduling, records, billing, and clinical tools into one elegant platform—secure, fast, and built for modern clinics.
          </motion.p>

          <div className="mt-6 flex items-center gap-4">
            <a href="/register" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-sky-600 text-white shadow-lg hover:scale-105 transform transition">Get Started</a>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.08 }} className="flex items-center gap-3 bg-white/70 dark:bg-slate-800/60 border rounded-2xl px-4 py-3 shadow-sm">
                <CheckCircle className="text-sky-600" />
                <div>
                  <div className="text-sm text-slate-500">{s.label}</div>
                  <div className="font-semibold">{s.value}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative">
          <motion.div initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }} className="rounded-2xl overflow-hidden shadow-2xl border border-white/30 bg-gradient-to-br from-white to-slate-50">
            <img src="/login-photo.png" alt="clinic" className="w-full h-80 object-cover md:h-[420px]" />
          </motion.div>

        
        </div>
      </div>
    </section>
  );
};

export default Hero;
