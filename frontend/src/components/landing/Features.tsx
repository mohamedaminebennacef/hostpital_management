import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, FileText, CreditCard, Bell, Cpu, BarChart2, Users } from 'lucide-react';

const features = [
  { icon: <Calendar />, title: 'Appointment scheduling', desc: 'Smart booking, conflict detection and reminders.' },
  { icon: <FileText />, title: 'Patient records', desc: 'Secure EHR-style records and document uploads.' },
  { icon: <CreditCard />, title: 'Billing & invoices', desc: 'Clean invoicing, payment tracking and reports.' },
  { icon: <Bell />, title: 'Notifications', desc: 'Automated reminders & alerts for staff and patients.' },
  { icon: <Cpu />, title: 'AI assistance', desc: 'Clinical notes, coding suggestions and triage helpers.' },
  { icon: <BarChart2 />, title: 'Analytics', desc: 'Dashboards and reports for clinic performance.' },
  { icon: <Users />, title: 'Role management', desc: 'Fine-grained access and team collaboration.' }
];

const Features: React.FC = () => {
  return (
    <section id="features" className="mt-14 py-12">
      <h3 className="text-2xl font-semibold">Everything your clinic needs</h3>
      <p className="mt-2 text-slate-600 max-w-2xl">A unified platform that brings operations, clinical workflows, and billing together.</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div key={f.title} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300 }} className="rounded-2xl p-5 bg-white/70 dark:bg-slate-800/60 border border-slate-200/40 shadow hover:shadow-lg">
            <div className="w-12 h-12 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">{f.icon}</div>
            <div className="mt-3 font-semibold">{f.title}</div>
            <div className="mt-1 text-sm text-slate-600">{f.desc}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Features;
