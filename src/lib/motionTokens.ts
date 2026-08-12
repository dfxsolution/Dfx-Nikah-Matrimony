// Centralized Framer Motion Tokens for DFX Nikah Premium Experience

export const transitionSpring = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

export const transitionSmooth = {
  type: 'tween',
  ease: [0.25, 0.1, 0.25, 1],
  duration: 0.3,
};

export const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: transitionSmooth },
  exit: { opacity: 0, y: -10, transition: transitionSmooth },
};

export const cardHoverVariants = {
  initial: { y: 0, boxShadow: 'var(--shadow-md)' },
  hover: { 
    y: -4, 
    boxShadow: 'var(--shadow-hover)',
    transition: transitionSpring
  },
};

export const buttonTapVariants = {
  initial: { scale: 1 },
  tap: { scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 17 } },
};

export const listStaggerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export const listItemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: transitionSpring },
};

export const shimmerAnimation = {
  initial: { backgroundPosition: '-200% 0' },
  animate: { 
    backgroundPosition: '200% 0',
    transition: {
      repeat: Infinity,
      duration: 1.5,
      ease: 'linear'
    }
  }
};
