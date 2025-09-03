import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // Here you would add your newsletter subscription logic
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };
  
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <footer className="bg-gradient-to-br from-primary-800 to-primary-900 text-white relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-primary-700 opacity-10"></div>
        <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-primary-600 opacity-10"></div>
        <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-primary-700 opacity-10"></div>
      </div>
      
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-16">
          {/* Brand section */}
          <div className="lg:col-span-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              variants={fadeInUp}
            >
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                <svg width="32" height="32" viewBox="0 0 32 32" className="mr-2">
                  <rect width="32" height="32" rx="8" fill="#3B82F6" />
                  <path d="M8 12H24M8 16H20M8 20H16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
                ezsurveys
              </h3>
              <p className="text-primary-100 mb-6 max-w-md">
                The only survey platform designed exclusively for non-profits. 
                Create surveys, collect responses, and visualize data to 
                demonstrate your organization's impact.
              </p>
              
              <div className="flex space-x-4">
                {[
                  { name: 'twitter', icon: 'M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z' },
                  { name: 'linkedin', icon: 'M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z' },
                  { name: 'instagram', icon: 'M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z' },
                  { name: 'facebook', icon: 'M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z' }
                ].map((social) => (
                  <motion.a 
                    key={social.name} 
                    href={`https://${social.name}.com/ezsurveys`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-primary-700 hover:bg-primary-600 h-10 w-10 rounded-full flex items-center justify-center transition-all"
                    whileHover={{ scale: 1.1, backgroundColor: '#3B82F6' }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={`Visit our ${social.name} page`}
                  >
                    <svg className="h-5 w-5 fill-current text-white" viewBox="0 0 24 24">
                      <path d={social.icon} />
                    </svg>
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </div>
          
          {/* Quick links columns */}
          <div className="lg:col-span-2">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              variants={fadeInUp}
            >
              <h4 className="text-lg font-semibold mb-4 text-white">Platform</h4>
              <ul className="space-y-3">
                {['Features', 'Pricing', 'Testimonials', 'API Documentation'].map((item) => (
                  <li key={item}>
                    <motion.a 
                      href={`#${item.toLowerCase()}`} 
                      className="text-primary-200 hover:text-white transition-colors flex items-center group"
                      whileHover={{ x: 5 }}
                    >
                      <span className="w-0 group-hover:w-2 transition-all duration-200 overflow-hidden mr-0 group-hover:mr-1">
                        <svg className="h-3 w-3 text-primary-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                      {item}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
          
          <div className="lg:col-span-2">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              variants={fadeInUp}
            >
              <h4 className="text-lg font-semibold mb-4 text-white">Non-Profit Resources</h4>
              <ul className="space-y-3">
                {['Blog', 'Impact Measurement', 'Data Guide', 'Success Stories'].map((item) => (
                  <li key={item}>
                    <motion.a 
                      href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} 
                      className="text-primary-200 hover:text-white transition-colors flex items-center group"
                      whileHover={{ x: 5 }}
                    >
                      <span className="w-0 group-hover:w-2 transition-all duration-200 overflow-hidden mr-0 group-hover:mr-1">
                        <svg className="h-3 w-3 text-primary-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                      {item}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
          
          <div className="lg:col-span-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              variants={fadeInUp}
            >
              <h4 className="text-lg font-semibold mb-4 text-white">Subscribe to our Newsletter</h4>
              <p className="text-primary-200 mb-4">
                Get the latest insights on survey best practices and data visualization for non-profits.
              </p>
              
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-grow">
                  <label htmlFor="email-address" className="sr-only">Email address</label>
                  <input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="w-full rounded-lg bg-primary-700/50 border border-primary-600 px-4 py-2 text-white placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="Your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-lg bg-primary-500 hover:bg-primary-400 px-4 py-2 text-white font-medium transition-colors"
                >
                  Subscribe
                </motion.button>
              </form>
              
              {subscribed && (
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-primary-300 text-sm"
                >
                  Thank you for subscribing! Check your inbox soon.
                </motion.p>
              )}
            </motion.div>
          </div>
        </div>
        
        {/* Bottom section with copyright and policies */}
        <div className="pt-8 border-t border-primary-700 md:flex md:items-center md:justify-between">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <p className="text-primary-300 text-sm">
              &copy; {new Date().getFullYear()} ezsurveys. All rights reserved.
            </p>
            <div className="flex space-x-4">
              {['Privacy Policy', 'Terms of Service', 'Data Security'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                  className="text-sm text-primary-300 hover:text-primary-100 transition-colors"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
          
          <div className="mt-4 md:mt-0">
            <a 
              href="#accessibility" 
              className="text-sm text-primary-300 hover:text-primary-100 transition-colors"
            >
              Accessibility Statement
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
