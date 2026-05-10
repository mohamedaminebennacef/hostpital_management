import React from 'react';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import TrustedMetrics from '../components/landing/TrustedMetrics';
import Features from '../components/landing/Features';
import DashboardPreview from '../components/landing/DashboardPreview';
import Testimonials from '../components/landing/Testimonials';
import Pricing from '../components/landing/Pricing';
import FAQ from '../components/landing/FAQ';
import CTA from '../components/landing/CTA';
import Footer from '../components/landing/Footer';
import AnimatedBackground from '../components/landing/AnimatedBackground';

const Landing: React.FC = () => {
  return (
    <div className="antialiased text-slate-900 bg-white dark:bg-slate-900">
      <AnimatedBackground />
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-8">
        <Hero />
        <TrustedMetrics />
        <Features />
        <DashboardPreview />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default Landing;
