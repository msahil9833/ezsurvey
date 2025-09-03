import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WaitlistModal from './WaitlistModal';

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        setDrawerOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const navItems = ['Features', 'Pricing', 'About', 'Contact'];

  return (
    <div className="fixed w-full flex justify-center z-50 px-4 pt-4 md:pt-6">
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`w-[90%] md:w-[80%] lg:w-[70%] rounded-xl transition-all duration-300 backdrop-blur-md ${
          scrolled 
            ? 'bg-white/80 shadow-lg py-2' 
            : 'bg-white/10 py-3 border border-white/20'
        }`}
      >
        <div className="container mx-auto px-4 flex justify-between items-center">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex items-center"
          >
            <span
              className={`font-extrabold text-2xl md:text-3xl tracking-wide ${
                scrolled ? 'text-primary-600' : 'text-white'
              }`}
            >
              <span className="flex items-center">
                <svg className="w-7 h-7 mr-2" viewBox="0 0 32 32">
                  <rect width="32" height="32" rx="8" fill={scrolled ? "#3B82F6" : "#ffffff"} />
                  <path d="M8 12H24M8 16H20M8 20H16" stroke={scrolled ? "#ffffff" : "#3B82F6"} strokeWidth="2.5" strokeLinecap="round" />
                </svg>
                ezsurveys
              </span>
            </span>
          </motion.div>

          {/* Desktop Navigation Links */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="hidden md:flex space-x-6"
          >
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={`relative font-medium hover:text-primary-400 transition-colors ${
                  scrolled ? 'text-gray-700' : 'text-white'
                } group`}
              >
                {item}
                <span className={`absolute -bottom-1 left-0 w-0 h-0.5 ${scrolled ? 'bg-primary-500' : 'bg-white'} transition-all duration-300 group-hover:w-full`}></span>
              </a>
            ))}
          </motion.div>

          {/* Desktop CTA Button */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="hidden md:block"
          >
            <motion.button
                    onClick={() => setModalOpen(true)} 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`${
                scrolled
                  ? 'bg-primary-500 text-white hover:bg-primary-600'
                  : 'bg-white text-primary-600 hover:bg-gray-100'
              } px-5 py-2 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg`}
            >
              Get Started
            </motion.button>
          </motion.div>

          {/* Mobile Menu Hamburger Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setDrawerOpen(!drawerOpen)}
              className={`p-2 rounded-lg ${scrolled ? 'text-primary-600' : 'text-white'}`}
              aria-label="Toggle navigation menu"
            >
              <motion.div
                className="w-6 h-5 flex flex-col justify-between"
                animate={drawerOpen ? "open" : "closed"}
              >
                <motion.span 
                  className={`w-6 h-0.5 rounded-full block ${scrolled ? 'bg-primary-600' : 'bg-white'}`}
                  variants={{
                    open: { rotate: 45, y: 9 },
                    closed: { rotate: 0, y: 0 }
                  }}
                  transition={{ duration: 0.3 }}
                />
                <motion.span 
                  className={`w-6 h-0.5 rounded-full block ${scrolled ? 'bg-primary-600' : 'bg-white'}`}
                  variants={{
                    open: { opacity: 0 },
                    closed: { opacity: 1 }
                  }}
                  transition={{ duration: 0.3 }}
                />
                <motion.span 
                  className={`w-6 h-0.5 rounded-full block ${scrolled ? 'bg-primary-600' : 'bg-white'}`}
                  variants={{
                    open: { rotate: -45, y: -9 },
                    closed: { rotate: 0, y: 0 }
                  }}
                  transition={{ duration: 0.3 }}
                />
              </motion.div>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div 
            ref={drawerRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed top-0 right-0 h-full w-[80%] bg-white/90 backdrop-blur-md shadow-xl z-50 rounded-l-2xl"
          >
            <div className="p-6 flex flex-col h-full">
              <div className="flex justify-between items-center mb-8">
                <span className="font-extrabold text-2xl text-primary-600 flex items-center">
                  <svg className="w-6 h-6 mr-2" viewBox="0 0 32 32">
                    <rect width="32" height="32" rx="8" fill="#3B82F6" />
                    <path d="M8 12H24M8 16H20M8 20H16" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  ezsurveys
                </span>
                <button 
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 text-primary-600"
                  aria-label="Close menu"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="flex flex-col space-y-4 mt-4">
                {navItems.map((item) => (
                  <motion.a
                    key={item}
                    href={`#${item.toLowerCase()}`}
                    className="py-3 px-4 text-lg font-medium text-gray-700 hover:text-primary-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center"
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {item}
                  </motion.a>
                ))}
              </div>
              
              <div className="mt-auto py-4">
                <motion.button
                  onClick={() => setModalOpen(true)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full bg-primary-500 text-white hover:bg-primary-600 py-3 px-5 rounded-lg font-semibold transition-all shadow-md"
                >
                  Get Started
                </motion.button>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-center space-x-4">
                  {['twitter', 'facebook', 'linkedin'].map((social) => (
                    <a
                      key={social}
                      href={`#${social}`}
                      className="text-gray-500 hover:text-primary-600 transition-colors"
                      aria-label={`Visit our ${social} page`}
                    >
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        {social === 'twitter' && <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />}
                        {social === 'facebook' && <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />}
                        {social === 'linkedin' && <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />}
                      </svg>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
            <WaitlistModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />

    </div>
  );
};

export default Navbar;
