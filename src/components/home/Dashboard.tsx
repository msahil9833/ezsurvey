import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

const Dashboard: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      // GSAP scroll animation for section
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      });

      tl.from(titleRef.current, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out"
      }).from(cardRef.current, {
        opacity: 0,
        y: 60,
        duration: 1,
        ease: "power3.out"
      }, "-=0.4");

      // Floating data points
      const points = document.querySelectorAll('.data-point');
      points.forEach((point, i) => {
        gsap.to(point, {
          y: `${8 + (i % 4) * 4}px`,
          x: `${3 + (i % 3) * 2}px`,
          duration: 2 + (i % 3),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.2
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="dashboard"
      ref={sectionRef}
      className="py-24 bg-gradient-to-b from-white via-blue-50 to-white overflow-hidden"
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center">
          {/* Left: Text */}
          <div className="lg:w-1/2 mb-12 lg:mb-0 lg:pr-12">
            <h2
              ref={titleRef}
              className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight text-primary-700"
            >
              Transform <span className="text-primary-500">Survey Data</span> Into <span className="text-primary-600">Real Impact</span>
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Instantly visualize your results with interactive dashboards powered by R Shiny. Empower your non-profit to make data-driven decisions, share insights, and showcase your impact to donors and stakeholders.
            </p>
            <ul className="space-y-4">
              {[
                "Live charts & graphs—no coding needed",
                "Export beautiful reports to PDF/Word",
                "Filter by organization, survey, or custom tags",
                "Share dashboards securely with a single link"
              ].map((feature, i) => (
                <li key={i} className="flex items-center">
                  <span className="inline-flex items-center justify-center bg-primary-100 rounded-full w-7 h-7 mr-3">
                    <svg className="w-4 h-4 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Dashboard Card */}
          <div ref={cardRef} className="lg:w-1/2 relative flex justify-center items-center">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              viewport={{ once: true }}
              className="relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-6 w-full max-w-md border border-blue-100"
            >
              {/* Floating Data Points */}
              <div className="data-point absolute top-8 left-8 w-3 h-3 bg-primary-400 rounded-full shadow-md"></div>
              <div className="data-point absolute top-16 right-10 w-2.5 h-2.5 bg-primary-600 rounded-full shadow-md"></div>
              <div className="data-point absolute bottom-10 left-16 w-2 h-2 bg-primary-500 rounded-full shadow-md"></div>
              <div className="data-point absolute bottom-8 right-8 w-3 h-3 bg-primary-700 rounded-full shadow-md"></div>

              {/* Dashboard Mockup */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-500">Completion Rate</span>
                  <span className="text-xs text-gray-500">Responses</span>
                  <span className="text-xs text-gray-500">Avg. Rating</span>
                </div>
                <div className="flex justify-between items-end">
                  <div className="w-1/4 text-center">
                    <div className="text-2xl font-bold text-primary-700">89%</div>
                  </div>
                  <div className="w-1/4 text-center">
                    <div className="text-2xl font-bold text-primary-700">432</div>
                  </div>
                  <div className="w-1/4 text-center">
                    <div className="text-2xl font-bold text-primary-700">8.7</div>
                  </div>
                </div>
              </div>

              {/* Animated Chart SVG */}
              <div className="mb-4">
                <svg width="100%" height="80" viewBox="0 0 300 80" fill="none">
                  <motion.polyline
                    points="0,60 40,40 80,50 120,20 160,30 200,10 240,40 280,20 300,60"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: "easeInOut" }}
                  />
                  {/* Animated dots */}
                  {[40, 80, 120, 160, 200, 240, 280].map((x, i) => (
                    <circle
                      key={i}
                      className="data-point"
                      cx={x}
                      cy={i % 2 === 0 ? 40 : 20}
                      r="6"
                      fill="#3B82F6"
                      opacity="0.7"
                    />
                  ))}
                </svg>
              </div>

              {/* Timeline Chart */}
              <div className="flex space-x-1 h-12 items-end">
                {Array(16).fill(0).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-primary-200 rounded"
                    style={{ height: `${28 + (i % 4) * 10}px` }}
                  ></div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
