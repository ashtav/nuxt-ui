const withOpacity = (cssVar) =>
  `color-mix(in srgb, var(${cssVar}) calc(<alpha-value> * 100%), transparent)`

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'theme-app': withOpacity('--bg-app'),
        'theme-card': withOpacity('--bg-card'),
        'theme-hover': withOpacity('--bg-hover'),
        'theme-input': withOpacity('--bg-input'),
        'theme-border': withOpacity('--border-default'),
        'theme-border-input': withOpacity('--border-input'),
        'theme-range-bg': withOpacity('--date-range-bg'),
        'theme-range-text': withOpacity('--date-range-text'),
        'theme-primary': withOpacity('--primary'),
        'theme-primary-hover': withOpacity('--primary-hover'),
        'theme-primary-soft': withOpacity('--primary-soft')
      },
      borderColor: {
        'theme-border': withOpacity('--border-default'),
        'theme-default': withOpacity('--border-default'),
        'theme-card': withOpacity('--border-default'),
        'theme-input': withOpacity('--border-input')
      },
      divideColor: {
        'theme-border': withOpacity('--border-default'),
        'theme-default': withOpacity('--border-default'),
        'theme-card': withOpacity('--border-default'),
        'theme-input': withOpacity('--border-input')
      },
      borderRadius: {
        'sm': 'calc(var(--radius, 0.75rem) - 4px)',
        'md': 'calc(var(--radius, 0.75rem) - 2px)',
        'lg': 'var(--radius, 0.75rem)',
        'xl': 'calc(var(--radius, 0.75rem) + 4px)',
        '2xl': 'calc(var(--radius, 0.75rem) + 8px)',
        '3xl': 'calc(var(--radius, 0.75rem) + 16px)',
        'theme': 'var(--radius, 0.75rem)',
        'theme-card': 'calc(var(--radius, 0.75rem) + 4px)',
        'theme-input': 'var(--radius, 0.75rem)',
        'theme-btn': 'var(--radius, 0.75rem)'
      }
    }
  }
}
