import React from 'react';
import { Accordion } from 'shadcn';

const faqs = [
  { q: 'Is patient data secure?', a: 'Yes—encryption at rest and in transit, role-based access, and audit logs.' },
  { q: 'Can I migrate my records?', a: 'We provide migration tooling and professional services for onboarding.' },
  { q: 'Do you support multi-clinic organizations?', a: 'Yes—scalable multi-tenant support and role management.' }
];

const FAQ: React.FC = () => {
  return (
    <section id="faq" className="mt-16 py-12">
      <h3 className="text-2xl font-semibold">FAQ</h3>
      <div className="mt-4 space-y-2">
        {faqs.map((f) => (
          <details key={f.q} className="p-4 rounded-2xl bg-white/80 border">
            <summary className="font-medium cursor-pointer">{f.q}</summary>
            <div className="mt-2 text-slate-600">{f.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FAQ;
