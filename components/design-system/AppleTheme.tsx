// Apple-inspired design system theme
export const appleTheme = {
  // Colors
  colors: {
    // Backgrounds
    background: {
      primary: 'linear-gradient(180deg, #000000 0%, #0a0f1c 50%, #111827 100%)',
      secondary: 'rgba(17, 24, 39, 0.6)',
      tertiary: 'rgba(30, 41, 59, 0.8)',
      glass: 'rgba(17, 24, 39, 0.6)',
      glassHover: 'rgba(30, 41, 59, 0.8)',
    },
    
    // Text
    text: {
      primary: '#f3f4f6',
      secondary: '#d1d5db',
      muted: '#6b7280',
      accent: '#94a3b8',
    },
    
    // Borders
    border: {
      default: 'rgba(255, 255, 255, 0.1)',
      hover: 'rgba(255, 255, 255, 0.2)',
      active: 'rgba(255, 255, 255, 0.3)',
    },
    
    // Status
    status: {
      success: '#4caf50',
      warning: '#ff9800',
      error: '#f44336',
      info: '#2196f3',
    },
  },
  
  // Glass morphism styles
  glass: {
    background: 'rgba(17, 24, 39, 0.6)',
    backgroundHover: 'rgba(30, 41, 59, 0.8)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderHover: '1px solid rgba(255, 255, 255, 0.2)',
    shadow: `
      0 4px 6px rgba(0, 0, 0, 0.1),
      0 10px 40px rgba(0, 0, 0, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.1)
    `,
    shadowHover: `
      0 4px 6px rgba(0, 0, 0, 0.1),
      0 10px 40px rgba(0, 0, 0, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.15)
    `,
  },
  
  // Typography
  typography: {
    fontFamily: {
      heading: 'var(--font-space-grotesk), system-ui, sans-serif',
      body: 'var(--font-inter), -apple-system, sans-serif',
      mono: 'var(--font-jetbrains-mono), monospace',
    },
    fontSize: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
      '4xl': '36px',
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  
  // Spacing
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px',
  },
  
  // Border radius
  borderRadius: {
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    '2xl': '24px',
    full: '9999px',
  },
  
  // Transitions
  transitions: {
    fast: '150ms ease',
    normal: '300ms ease-out',
    slow: '600ms ease-out',
    bounce: '600ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
  
  // Animations
  animations: {
    fadeIn: {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
    slideUp: {
      from: { opacity: 0, y: 20 },
      to: { opacity: 1, y: 0 },
    },
    scaleIn: {
      from: { opacity: 0, scale: 0.9 },
      to: { opacity: 1, scale: 1 },
    },
    pulse: {
      '0%, 100%': { opacity: 1 },
      '50%': { opacity: 0.5 },
    },
  },
};

// Helper function to get glass morphism styles
export const getGlassStyles = (isHovered = false) => ({
  background: isHovered ? appleTheme.glass.backgroundHover : appleTheme.glass.background,
  backdropFilter: appleTheme.glass.backdropFilter,
  WebkitBackdropFilter: appleTheme.glass.backdropFilter,
  border: isHovered ? appleTheme.glass.borderHover : appleTheme.glass.border,
  boxShadow: isHovered ? appleTheme.glass.shadowHover : appleTheme.glass.shadow,
});

// Helper function to get text color based on importance
export const getTextColor = (level: 'primary' | 'secondary' | 'muted' | 'accent' = 'primary') => {
  return appleTheme.colors.text[level];
};