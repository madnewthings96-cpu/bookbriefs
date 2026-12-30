import React, { useId } from 'react';

export interface Ta7leelLogoProps {
  variant?: 'light' | 'dark';
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_STYLES = {
  sm: {
    icon: 'h-7 w-auto',
    wordmark: 'text-[21px]',
    gap: 'gap-2',
  },
  md: {
    icon: 'h-8 sm:h-9 w-auto',
    wordmark: 'text-[24px] sm:text-[26px]',
    gap: 'gap-2.5',
  },
  lg: {
    icon: 'h-10 w-auto',
    wordmark: 'text-[28px]',
    gap: 'gap-3',
  },
} as const;

const Ta7leelLogo: React.FC<Ta7leelLogoProps> = ({
  variant = 'light',
  iconOnly = false,
  size = 'md',
  className = '',
}) => {
  const gradientId = useId();
  const inkColor = variant === 'dark' ? '#FAF8F3' : '#123D2F';
  const brassStart = variant === 'dark' ? '#E4BE7E' : '#D5A760';
  const brassMid = '#C49552';
  const brassEnd = variant === 'dark' ? '#B3823F' : '#A67838';
  const styles = SIZE_STYLES[size];

  return (
    <span
      dir="ltr"
      data-brand="ta7leel-logo"
      data-variant={variant}
      role={iconOnly ? 'img' : undefined}
      aria-label={iconOnly ? 'Ta7leel' : undefined}
      className={`inline-flex items-center select-none ${iconOnly ? '' : styles.gap} ${className}`}
    >
      <svg
        viewBox="0 0 128 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${styles.icon} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="48" y1="22" x2="78" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={brassStart} />
            <stop offset="52%" stopColor={brassMid} />
            <stop offset="100%" stopColor={brassEnd} />
          </linearGradient>
        </defs>

        {/* Left Mind-Leaf Wing */}
        <g fill={inkColor}>
          <path d="M52 83 C52 63, 47 50, 39 39 C34 32, 36 24, 43 19 C49 15, 49 7, 41 4 C31 1, 19 10, 17 24 C15 37, 23 47, 35 55 C44 61, 50 71, 52 83 Z" />
          <path d="M13 24 C9 38, 15 50, 29 59 C40 66, 48 74, 51 86 C43 76, 33 73, 20 71 C6 69, 1 56, 3 42 C4.5 33, 8.5 27, 13 24 Z" />
          <circle cx="21" cy="79.5" r="5.2" />
          <circle cx="13.5" cy="88.5" r="3.1" />
        </g>

        {/* Right Mind-Leaf Wing */}
        <g transform="translate(128 0) scale(-1 1)" fill={inkColor}>
          <path d="M52 83 C52 63, 47 50, 39 39 C34 32, 36 24, 43 19 C49 15, 49 7, 41 4 C31 1, 19 10, 17 24 C15 37, 23 47, 35 55 C44 61, 50 71, 52 83 Z" />
          <path d="M13 24 C9 38, 15 50, 29 59 C40 66, 48 74, 51 86 C43 76, 33 73, 20 71 C6 69, 1 56, 3 42 C4.5 33, 8.5 27, 13 24 Z" />
          <circle cx="21" cy="79.5" r="5.2" />
          <circle cx="13.5" cy="88.5" r="3.1" />
        </g>

        {/* Sculptural Brass 7 */}
        <path
          d="M49 22 H78 C82.5 22, 84.5 26, 82.4 31.2 L61 83.2 C59.8 85.8, 57.6 85.2, 57.6 82.2 C57.6 70.5, 58.6 62.5, 62.4 51.5 L68.8 35 H49 C45.5 35, 44 32.2, 44 28.5 C44 24.8, 45.5 22, 49 22 Z"
          fill={`url(#${gradientId})`}
        />
      </svg>

      {!iconOnly && (
        <span
          className={`font-display font-extrabold leading-none tracking-[-0.04em] ${styles.wordmark}`}
          style={{ color: inkColor }}
        >
          Ta<span style={{ color: brassMid }}>7</span>leel
        </span>
      )}
    </span>
  );
};

export default Ta7leelLogo;
