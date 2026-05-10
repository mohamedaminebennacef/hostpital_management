import React from 'react';

const AnimatedBackground: React.FC = () => {
  return (
    <div aria-hidden className="fixed inset-0 -z-10">
      <div className="absolute -top-40 left-1/4 w-[45rem] h-[45rem] rounded-full bg-gradient-to-tr from-cyan-300 to-sky-500 opacity-20 blur-3xl transform-gpu animate-blob"></div>
      <div className="absolute -bottom-40 right-1/3 w-[35rem] h-[35rem] rounded-full bg-gradient-to-br from-indigo-300 to-cyan-500 opacity-12 blur-2xl transform-gpu animate-blob animation-delay-2000"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-white/0 via-slate-50/40 to-white/0 pointer-events-none" />
    </div>
  );
};

export default AnimatedBackground;
