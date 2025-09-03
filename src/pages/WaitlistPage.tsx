import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import axios from 'axios';

const WaitlistPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const backgroundRef = useRef(null);
  const formRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // GSAP animation for background gradient movement
    gsap.to(backgroundRef.current, {
      backgroundPosition: '200% 50%',
      duration: 15,
      repeat: -1,
      ease: 'power1.inOut',
      yoyo: true
    });

    // Handle scroll for navbar effects
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);
 
   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      // Replace with your actual API endpoint
      const response = await axios.post('https://ezsurveys-backend.vercel.app/api/waitlist/join', { name, email });
      setMessage(response.data.message || 'Thank you for joining our waitlist!');
      setSubmitted(true);
      setName('');
      setEmail('');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        setMessage(error.response.data.message);
      } else {
        setMessage('Error submitting waitlist form. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Text variants for animation
  const textVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i:number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.15,
        duration: 0.8,
        ease: "easeOut"
      }
    })
  } as any ;
  
  const openWaitlistModal = () => {
    // Scroll to waitlist form section
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
 
  
  // Form animation
  const formVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        delay: 0.6,
        duration: 0.8,
        ease: "easeOut" as any 
      }
    }
  };

  return (
    <div 
      ref={backgroundRef}
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-hidden"
      style={{
        background: 'linear-gradient(-45deg, #13547a, #80d0c7, #4158D0, #2231ac)',
        backgroundSize: '400% 400%',
        position: 'relative'
      }}
    >
      {/* Floating Navbar */}
      <div className="fixed top-0 left-0 w-full flex justify-center z-50 px-4 pt-4 md:pt-6">
        <motion.nav
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`w-full max-w-7xl rounded-xl transition-all duration-300 backdrop-blur-lg ${
            scrolled 
              ? 'bg-white/80 shadow-lg py-2' 
              : 'bg-white/10 py-3 border border-white/20'
          }`}
        >
          <div className="container mx-auto px-4 flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center">
              <span
                className={`font-bold text-2xl md:text-3xl tracking-tight ${
                  scrolled ? 'text-blue-600' : 'text-white'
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
            </div>

            {/* Coming Soon Text */}
            <div className="flex items-center">
              <span 
                className={`mr-3 font-medium hidden sm:block ${
                  scrolled ? 'text-gray-600' : 'text-white/90'
                }`}
              >
                Coming Soon
              </span>
              <motion.button
                onClick={openWaitlistModal} 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`${
                  scrolled
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-white text-blue-600 hover:bg-gray-100'
                } px-3 md:px-4 py-1.5 md:py-2 text-sm rounded-lg font-medium transition-all shadow-md hover:shadow-lg`}
              >
                Join Waitlist
              </motion.button>
            </div>
          </div>
        </motion.nav>
      </div>

      {/* Floating shapes */}
      <motion.div
        className="absolute"
        animate={{
          rotate: [0, 360],
          x: ['-10vw', '10vw'],
          y: ['-5vh', '5vh']
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: 'reverse'
        }}
        style={{
          width: '25vmax',
          height: '25vmax',
          borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
          background: 'rgba(255, 255, 255, 0.1)',
          top: '10%',
          left: '10%',
          filter: 'blur(8px)'
        }}
      />
      
      <motion.div
        className="absolute"
        animate={{
          rotate: [360, 0],
          x: ['5vw', '-5vw'],
          y: ['5vh', '-5vh']
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          repeatType: 'reverse'
        }}
        style={{
          width: '20vmax',
          height: '20vmax',
          borderRadius: '63% 37% 54% 46% / 55% 48% 52% 45%',
          background: 'rgba(255, 255, 255, 0.08)',
          bottom: '10%',
          right: '15%',
          filter: 'blur(8px)'
        }}
      />
      
      <div className="container max-w-6xl mx-auto text-center z-10 backdrop-blur-sm bg-white/10 rounded-3xl p-10 shadow-2xl mt-24">
        <div className="max-w-2xl mx-auto">
          <motion.h1 
            custom={0} 
            initial="hidden" 
            animate="visible" 
            variants={textVariants}
            className="text-5xl md:text-6xl font-bold mb-4 text-white"
          >
            ezsurveys<span className="text-yellow-300">.com</span>
          </motion.h1>
          
          <motion.h2 
            custom={1}
            initial="hidden" 
            animate="visible" 
            variants={textVariants}
            className="text-2xl md:text-3xl font-medium mb-6 text-white/90"
          >
            Surveys Made Simple for Non-Profits
          </motion.h2>
          
          <motion.p 
            custom={2} 
            initial="hidden" 
            animate="visible" 
            variants={textVariants}
            className="text-lg text-white/80 mb-8"
          >
            Create surveys, collect responses, and visualize data with real-time dashboards. Our platform is designed specifically for non-profit organizations.
          </motion.p>
          
          <motion.div
            ref={formRef}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            className="bg-white/20 backdrop-blur-md p-8 rounded-xl shadow-xl"
          >
            {submitted ? (
              <div className="text-center py-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                >
                  <svg className="w-20 h-20 mx-auto text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </motion.div>
                <h3 className="text-2xl font-bold text-white mt-4">Thank You!</h3>
                <p className="text-white/80 mt-2">We'll notify you when we launch.</p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-bold text-white mb-6">Join Our Waitlist</h3>
                
                {message && (
                  <div className={`mb-4 p-3 rounded-lg text-sm ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                  </div>
                )}
                
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      required
                      className="w-full px-4 py-3 rounded-lg bg-white/30 backdrop-blur-sm border border-white/20 focus:border-white text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                    />
                  </div>
                  
                  <div className="mb-6">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your Email"
                      required
                      className="w-full px-4 py-3 rounded-lg bg-white/30 backdrop-blur-sm border border-white/20 focus:border-white text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                    />
                  </div>
                  
                  <motion.button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-6 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-medium shadow-lg transition duration-300 overflow-hidden relative"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="relative z-10">
                      {loading ? 'Submitting...' : 'Join Waitlist'}
                    </span>
                    <motion.div
                      className="absolute inset-0 bg-white"
                      initial={{ x: "-100%", opacity: 0.1 }}
                      animate={{ x: "100%" }}
                      transition={{
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: 2,
                        ease: "linear"
                      }}
                    />
                  </motion.button>
                </form>
              </>
            )}
          </motion.div>
          
          <motion.p 
            custom={4} 
            initial="hidden" 
            animate="visible" 
            variants={textVariants}
            className="text-sm text-white/60 mt-8"
          >
            Coming soon - Launch date: July 2025
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default WaitlistPage;
