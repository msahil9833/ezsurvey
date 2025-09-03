import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface FadeInViewProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  duration?: number;
  threshold?: number;
  className?: string;
}

const FadeInView: React.FC<FadeInViewProps> = ({
  children,
  delay = 0,
  direction = 'up',
  duration = 0.8,
  threshold = 0.3,
  className = '',
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    
    let x = 0;
    let y = 0;
    
    switch (direction) {
      case 'up':
        y = 50;
        break;
      case 'down':
        y = -50;
        break;
      case 'left':
        x = 50;
        break;
      case 'right':
        x = -50;
        break;
      default:
        break;
    }
    
    gsap.set(element, { 
      autoAlpha: 0,
      x,
      y
    });
    
    ScrollTrigger.create({
      trigger: element,
      start: `top bottom-=${threshold * 100}%`,
      once: true,
      onEnter: () => {
        gsap.to(element, { 
          duration, 
          autoAlpha: 1, 
          x: 0, 
          y: 0, 
          delay, 
          ease: 'power3.out',
          clearProps: 'all'
        });
      }
    });
    
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [delay, direction, duration, threshold]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
};

export default FadeInView;
