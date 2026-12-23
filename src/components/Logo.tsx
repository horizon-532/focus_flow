import { motion } from 'framer-motion';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function FocusFlowLogo({ size = 'md', className = '' }: LogoProps) {
  const iconDim = size === 'sm' ? 24 : size === 'lg' ? 36 : 28;
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <motion.svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        whileHover={{ rotate: 18, scale: 1.05 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ff-grad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#456BFF" />
            <stop offset="0.6" stopColor="#7C8BFF" />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill="url(#ff-grad)" />
        <circle cx="18" cy="18" r="9" stroke="white" strokeOpacity="0.35" strokeWidth="2.4" />
        <motion.path
          d="M18 9 A9 9 0 1 1 9.5 21"
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          initial={{ pathLength: 0.85 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx="18" cy="18" r="2.6" fill="white" />
      </motion.svg>
      <span className={`font-display font-bold tracking-tight text-slate-900 dark:text-white ${textSize}`}>
        FocusFlow
      </span>
    </span>
  );
}
