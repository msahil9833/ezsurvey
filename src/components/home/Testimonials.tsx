import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const Testimonials: React.FC = () => {
  // Duplicate testimonials to create seamless infinite scroll effect
  const testimonials = [
    {
      quote: "EZSurveys has transformed how we collect and analyze feedback from our community programs. The dashboard visualizations make it easy to share impact data with our board and donors.",
      author: "Sarah Chen",
      role: "Program Director",
      org: "Community Forward Initiative",
      avatarColor: "bg-blue-400"
    },
    {
      quote: "As a small environmental non-profit, we needed an affordable survey tool that could grow with us. EZSurveys' free tier gave us exactly what we needed to start, and upgrading was seamless as our needs expanded.",
      author: "Marcus Johnson",
      role: "Executive Director",
      org: "GreenEarth Alliance",
      avatarColor: "bg-emerald-400"
    },
    {
      quote: "The ability to create complex surveys with branching logic has been a game-changer for our needs assessment process. We've increased our response rates by 40% since switching to EZSurveys.",
      author: "Alicia Rodriguez",
      role: "Research Coordinator",
      org: "Education Access Foundation",
      avatarColor: "bg-purple-400"
    },
    {
      quote: "Dashboard integration with R Shiny lets us share impact metrics with donors in real time. This level of transparency has helped us secure three major grants in the past year alone.",
      author: "David Okafor",
      role: "Development Director",
      org: "Global Health Initiative",
      avatarColor: "bg-orange-400"
    },
  ];
  
  // Duplicate testimonials to create seamless infinite scroll
  const allTestimonials = [...testimonials, ...testimonials];
  
  // Ref for scroll container
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Reset scroll position when it reaches the end to create illusion of infinite scrolling
    const handleScroll = () => {
      const element = scrollRef.current;
      if (element) {
        if (element.scrollLeft > element.scrollWidth * 0.75) {
          element.scrollTo({ 
            left: element.scrollWidth * 0.25, 
            behavior: 'auto' 
          });
        }
      }
    };
    
    const element = scrollRef.current;
    element?.addEventListener('scroll', handleScroll);
    
    // Start the automatic scrolling
    const scrollContainer = scrollRef.current;
    let animationId: number;
    
    const scroll = () => {
      if (scrollContainer) {
        scrollContainer.scrollLeft += 1; // Adjust speed here
        animationId = requestAnimationFrame(scroll);
      }
    };
    
    animationId = requestAnimationFrame(scroll);
    
    return () => {
      element?.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <section 
      id="testimonials" 
      className="py-24 bg-gradient-to-br from-blue-50 via-white to-blue-50 overflow-hidden"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <motion.h2 
            className="text-4xl md:text-5xl font-extrabold text-center mb-6 text-primary-700"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            Trusted by Non-Profits Worldwide
          </motion.h2>
          
          <motion.p
            className="text-lg md:text-xl text-center text-gray-600 mb-16 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Join hundreds of organizations using EZSurveys to collect data, measure impact, and drive their mission forward.
          </motion.p>
        </div>
        
        {/* Visual marker for scrolling area */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-6 h-1 bg-primary-500 rounded-full"
            />
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
              className="w-4 h-1 bg-primary-400 rounded-full"
            />
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.6 }}
              className="w-2 h-1 bg-primary-300 rounded-full"
            />
          </div>
        </div>
        
        {/* Testimonial scroll container */}
        <div 
          ref={scrollRef}
          className="flex overflow-x-scroll overflow-y-visible hide-scrollbar py-6 pb-12 px-4 -mx-4"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          <div className="flex space-x-6 md:space-x-10">
            {allTestimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5, boxShadow: "0 12px 30px rgba(59, 130, 246, 0.15)" }}
                className="flex-shrink-0 max-w-md w-80 md:w-96 bg-white rounded-2xl shadow-lg overflow-hidden"
              >
                <div className="p-6 md:p-8 flex flex-col h-full">
                  <div className="mb-6">
                    <svg className="w-10 h-10 text-primary-300" fill="currentColor" viewBox="0 0 32 32">
                      <path d="M10 8c-3.3 0-6 2.7-6 6v10h10V14H8c0-1.1.9-2 2-2V8zm12 0c-3.3 0-6 2.7-6 6v10h10V14h-6c0-1.1.9-2 2-2V8z"/>
                    </svg>
                  </div>
                  
                  <p className="text-gray-700 leading-relaxed mb-6 flex-grow">
                    "{testimonial.quote}"
                  </p>
                  
                  <div className="flex items-center mt-auto pt-4 border-t border-gray-100">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl ${testimonial.avatarColor}`}>
                      {testimonial.author.charAt(0)}
                    </div>
                    <div className="ml-4">
                      <h4 className="font-bold text-lg text-gray-800">{testimonial.author}</h4>
                      <p className="text-gray-600 text-sm">{testimonial.role}</p>
                      <p className="text-primary-600 text-sm font-medium">{testimonial.org}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        
    
      </div>
      
      {/* Custom CSS for hiding scrollbars but keeping functionality */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
};

export default Testimonials;
