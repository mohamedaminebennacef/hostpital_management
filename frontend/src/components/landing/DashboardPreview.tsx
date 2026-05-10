import React from 'react';
import { motion } from 'framer-motion';

const DashboardPreview: React.FC = () => {
  return (
    <section id="demo" className="mt-16 py-12">
      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-white to-slate-50 border border-slate-200/40 shadow-2xl">
        <div className="md:flex">
          <div className="p-6 md:w-1/3 bg-white/60">
            <div className="text-sm text-slate-500">Today</div>
            <div className="mt-2 text-3xl font-bold">42 Appointments</div>
            <div className="mt-4 text-sm text-slate-600">Active patients: 128</div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white border">Open tasks<br/><strong>6</strong></div>
              <div className="p-3 rounded-xl bg-white border">Pending bills<br/><strong>12</strong></div>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="p-6 md:flex-1">
            <div className="h-64 md:h-72 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200/40 shadow-inner p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-500">Appointments</div>
                <div className="text-xs text-slate-400">Updated 2m ago</div>
              </div>
              <div className="mt-4 h-40 bg-white/30 rounded-md" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPreview;
