import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';

const floatingSvgs = [
  <svg key="1" className="floating-element absolute top-[18%] left-[8%] w-20 h-20 opacity-70" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#fff" fillOpacity="0.12" /></svg>,
  <svg key="2" className="floating-element absolute top-[32%] right-[12%] w-28 h-28 opacity-60" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#fff" fillOpacity="0.10" /></svg>,
  <svg key="3" className="floating-element absolute bottom-[22%] left-[18%] w-24 h-24 opacity-50" viewBox="0 0 64 64"><polygon points="32,0 64,64 0,64" fill="#fff" fillOpacity="0.09" /></svg>,
  <svg key="4" className="floating-element absolute top-[60%] right-[22%] w-16 h-16 opacity-40" viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="32" ry="16" fill="#fff" fillOpacity="0.13" /></svg>,
];

const textVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.2 + i * 0.2, duration: 0.7, ease: 'easeOut' as any  }
  }),
};

const Hero: React.FC = () => {
  useEffect(() => {
    // Only floating SVGs animate with GSAP
    const elements = document.querySelectorAll('.floating-element');
    elements.forEach((el, i) => {
      gsap.to(el, {
        y: `${12 + (i % 3) * 7}px`,
        duration: 2.5 + (i % 3),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: i * 0.4
      });
    });
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-800 via-primary-600 to-primary-400 overflow-hidden">
      {/* Animated Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-primary-900/70 via-primary-600/60 to-primary-400/40 pointer-events-none z-0" />

      {/* Floating SVG elements */}
      <div className="absolute w-full h-full z-0">
        {floatingSvgs}
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 text-center z-10">
        <motion.h1
          className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight drop-shadow-lg"
          initial="hidden"
          animate="visible"
          custom={0}
          variants={textVariants}
        >
          Empowering Non-Profits <br className="hidden md:block" />
          With <span className="text-primary-200">Data-Driven</span> Impact
        </motion.h1>
        <motion.p
          className="text-xl md:text-2xl text-white text-opacity-90 mb-8 max-w-2xl mx-auto"
          initial="hidden"
          animate="visible"
          custom={1}
          variants={textVariants}
        >
          The only survey platform <span className="font-semibold text-primary-100">built for NGOs</span>.<br />
          Create, collect, and visualize data—<span className="italic">no tech skills needed</span>.
        </motion.p>
        <motion.div
          className="flex flex-col md:flex-row gap-4 justify-center"
          initial="hidden"
          animate="visible"
          custom={2}
          variants={textVariants}
        >
          <motion.button
            whileHover={{ scale: 1.07, boxShadow: "0 4px 24px 0 rgba(0,0,0,0.10)" }}
            whileTap={{ scale: 0.97 }}
            className="bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 rounded-lg font-bold text-lg transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-primary-400"
          >
            Start Free Trial
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.08)" }}
            whileTap={{ scale: 0.97 }}
            className="border-2 border-white text-white hover:bg-white hover:bg-opacity-10 px-8 py-3 rounded-lg font-semibold text-lg transition-all"
          >
            See How It Works
          </motion.button>
        </motion.div>
        {/* Tagline for trust */}
        <motion.div
          className="mt-8 text-white text-opacity-80 text-sm tracking-wide"
          initial="hidden"
          animate="visible"
          custom={3}
          variants={textVariants}
        >
          Trusted by changemakers. Designed for impact. <span className="inline-block animate-pulse text-primary-100">♥</span>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero;
