import React from 'react';
import { motion } from 'framer-motion';

const plans = [
  { name: 'Starter', price: '$49', bullets: ['Up to 2 clinics', 'Basic scheduling', 'Email support'] },
  { name: 'Pro', price: '$149', bullets: ['Unlimited clinics', 'Advanced analytics', 'Priority support'], popular: true },
  { name: 'Enterprise', price: 'Contact', bullets: ['Custom SLA', 'Onboarding & training', 'Dedicated account'] }
];

const Pricing: React.FC = () => {
  return (
    <section id="pricing" className="mt-16 py-12">
      <h3 className="text-2xl font-semibold">Pricing</h3>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <motion.div key={p.name} whileHover={{ scale: 1.03 }} className={`p-6 rounded-2xl border ${p.popular ? 'bg-sky-600 text-white shadow-xl' : 'bg-white/80'}`}>
            {p.popular && <div className="text-xs uppercase bg-white/20 px-2 py-1 rounded-full inline-block mb-2">Most Popular</div>}
            <div className="text-lg font-semibold">{p.name}</div>
            <div className="mt-2 text-3xl font-bold">{p.price}</div>
            <ul className="mt-4 space-y-2 text-sm">
              {p.bullets.map((b) => <li key={b}>• {b}</li>)}
            </ul>
            <div className="mt-6">
              <a className={`inline-block px-4 py-2 rounded-full ${p.popular ? 'bg-white text-sky-600' : 'bg-sky-600 text-white'}`}>{p.popular ? 'Start Pro' : 'Choose'}</a>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Pricing;
