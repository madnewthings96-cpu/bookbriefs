import React, { useId } from 'react';

export interface Ta7leelLogoProps {
  variant?: 'light' | 'dark';
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_STYLES = {
  sm: {
    icon: 'h-6 w-auto',
    wordmark: 'text-[20px]',
    gap: 'gap-2.5',
  },
  md: {
    icon: 'h-7 sm:h-8 w-auto',
    wordmark: 'text-[23px] sm:text-[25px]',
    gap: 'gap-2.5 sm:gap-3',
  },
  lg: {
    icon: 'h-9 sm:h-10 w-auto',
    wordmark: 'text-[28px] sm:text-[31px]',
    gap: 'gap-3.5',
  },
} as const;

const BOOK_PATH =
  'M 13 0 C 29.5 5.2, 41.5 13.5, 50.2 23.2 C 54.5 19.2, 57.5 16.5, 59.8 16.5 H 78.2 C 68.5 19.2, 60.2 23.8, 53.8 30.2 V 68.6 L 46.2 84.5 C 33.5 76.2, 18.5 70.5, 0 67.6 V 8.2 L 8.5 10.6 V 60.6 C 20.5 63.0, 31.5 66.8, 40.2 71.8 C 32.8 64.2, 23.5 58.8, 13 55.2 Z M 21.2 10.8 V 50.0 C 30.8 53.8, 39.2 59.6, 46.0 67.6 V 29.6 C 39.8 21.6, 31.8 15.2, 21.2 10.8 Z';

const SEVEN_PATH = 'M 50.2 0 H 100 V 11.8 L 65.4 84.5 H 51.6 L 86.2 12.2 H 50.2 Z';

const Ta7leelLogo: React.FC<Ta7leelLogoProps> = ({
  variant = 'light',
  iconOnly = false,
  size = 'md',
  className = '',
}) => {
  const gradientId = useId();
  const inkColor = variant === 'dark' ? '#FAF8F3' : '#123D2F';
  const brassStart = variant === 'dark' ? '#DEB26B' : '#D2A158';
  const brassMid = '#C49552';
  const brassEnd = variant === 'dark' ? '#B38340' : '#A87837';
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
        viewBox="0 0 100 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${styles.icon} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="50" y1="0" x2="86" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={brassStart} />
            <stop offset="55%" stopColor={brassMid} />
            <stop offset="100%" stopColor={brassEnd} />
          </linearGradient>
        </defs>

        <path d={BOOK_PATH} fill={inkColor} fillRule="evenodd" />
        <path d={SEVEN_PATH} fill={`url(#${gradientId})`} />
      </svg>

      {!iconOnly && (
        <span
          className={`font-display font-semibold leading-none tracking-[-0.035em] ${styles.wordmark}`}
          style={{
            color: inkColor,
            fontFeatureSettings: '"ss01" 1, "cv01" 1, "kern" 1',
          }}
        >
          <span className="inline-block tracking-[-0.055em]">Ta</span>
          <span
            className="inline-block font-bold"
            style={{
              color: variant === 'dark' ? '#D6A65C' : brassMid,
              marginInlineStart: '-0.02em',
              marginInlineEnd: '-0.03em',
            }}
          >
            7
          </span>
          <span className="inline-block tracking-[-0.03em]">leel</span>
        </span>
      )}
    </span>
  );
};

export default Ta7leelLogo;
