import React from 'react';
import Features from '../components/home/Features';
import Hero from '../components/home/Hero';
import Dashboard from '../components/home/Dashboard';
import Testimonials from '../components/home/Testimonials';
import Pricing from '../components/home/Pricing';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

const HomePage: React.FC = () => {
  return (
    <main>
      <Navbar/>
      <Hero />
      <Features />
      <Dashboard />
      <Pricing />
      <Testimonials />
      <Footer/>
    </main>
  );
};

export default HomePage;
