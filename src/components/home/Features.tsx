import React from 'react';
import { motion } from 'framer-motion';

const features = [
  {
    title: "Advanced Survey Builder",
    description:
      "Design powerful surveys with 13+ question types, logic branching, and reusable templates. No coding needed—just drag, drop, and launch.",
    icon: (
      <svg width="48" height="48" fill="none" viewBox="0 0 48 48">
        <rect x="6" y="10" width="36" height="28" rx="4" fill="#3B82F6" fillOpacity="0.12"/>
        <rect x="12" y="16" width="24" height="4" rx="2" fill="#2563EB"/>
        <rect x="12" y="24" width="16" height="4" rx="2" fill="#2563EB"/>
        <rect x="12" y="32" width="8" height="4" rx="2" fill="#2563EB"/>
      </svg>
    ),
  },
  {
    title: "Real-time Dashboards",
    description:
      "Visualize responses instantly with interactive dashboards powered by R Shiny. Export insights to PDF/Word and share with your team.",
    icon: (
      <svg width="48" height="48" fill="none" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="20" fill="#3B82F6" fillOpacity="0.12"/>
        <rect x="16" y="20" width="6" height="12" rx="2" fill="#2563EB"/>
        <rect x="26" y="14" width="6" height="18" rx="2" fill="#2563EB"/>
      </svg>
    ),
  },
  {
    title: "Team Collaboration",
    description:
      "Invite your whole organization. Assign roles (Admin, Editor, Viewer) and collaborate securely with role-based access control.",
    icon: (
      <svg width="48" height="48" fill="none" viewBox="0 0 48 48">
        <circle cx="16" cy="20" r="6" fill="#2563EB" fillOpacity="0.7"/>
        <circle cx="32" cy="20" r="6" fill="#2563EB" fillOpacity="0.4"/>
        <ellipse cx="24" cy="34" rx="14" ry="6" fill="#3B82F6" fillOpacity="0.12"/>
      </svg>
    ),
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.7, ease: 'easeOut' as any } 
  },
};


const Features: React.FC = () => {
  return (
    <section
      id="features"
      className="py-20 bg-gradient-to-b from-white via-blue-50 to-white"
      aria-labelledby="features-heading"
    >
      <div className="container mx-auto px-4">
        <motion.h2
          id="features-heading"
          className="text-4xl md:text-5xl font-extrabold text-center mb-16 text-primary-700"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          Powerful Features for Non-Profits
        </motion.h2>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              whileHover={{
                scale: 1.04,
                boxShadow: "0 8px 32px 0 rgba(59,130,246,0.10)",
                transition: { duration: 0.25 },
              }}
              className="group bg-white p-8 rounded-2xl shadow-lg border border-blue-100 transition-all cursor-pointer focus-within:ring-2 focus-within:ring-primary-400"
              tabIndex={0}
              aria-label={feature.title}
            >
              <div className="mb-6 flex items-center justify-center">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-primary-700 group-hover:text-primary-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
