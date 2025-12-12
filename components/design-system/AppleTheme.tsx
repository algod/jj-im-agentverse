// Apple-inspired design system theme
export const appleTheme = {
  // Colors
  colors: {
    // Backgrounds
    background: {
      primary: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)',
      secondary: 'rgba(255, 255, 255, 0.8)',
      tertiary: 'rgba(255, 255, 255, 0.9)',
      glass: 'rgba(255, 255, 255, 0.8)',
      glassHover: 'rgba(255, 255, 255, 0.9)',
    },
    
    // Text - Professional contrast colors
    text: {
      primary: '#1a1a1a',      // Very dark for excellent readability
      secondary: '#2d2d2d',    // Dark gray for secondary text  
      muted: '#4a4a4a',        // Medium gray for muted text
      accent: '#1a1a1a',       // Dark for accent text
      light: '#ffffff',        // White for dark backgrounds
    },
    
    // UI Elements
    border: {
      light: 'rgba(0, 0, 0, 0.06)',
      medium: 'rgba(0, 0, 0, 0.1)',
      dark: 'rgba(0, 0, 0, 0.15)',
    },
    
    // Ambient Effects
    ambient: {
      blue: 'bg-blue-200',
      purple: 'bg-purple-200',
      orange: 'bg-orange-200',
      amber: 'bg-amber-200',
      pink: 'bg-pink-200',
    }
  },
  
  // Effects
  effects: {
    blur: 'backdrop-blur-md',
    shadow: {
      sm: '0 2px 4px rgba(0, 0, 0, 0.05)',
      md: '0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 40px rgba(0, 0, 0, 0.1)',
      lg: '0 8px 32px rgba(0, 0, 0, 0.1)'
    }
  },
  
  // Animation
  transitions: {
    default: 'transition-all duration-200',
    slow: 'transition-all duration-300',
  },

  // Border Radius
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
  },

  // Typography
  typography: {
    fontFamily: {
      heading: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      body: 'Open Sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }
  }
};

// Helper function for glass morphism styles
export const getGlassStyles = () => ({
  background: appleTheme.colors.background.glass,
  backdropFilter: 'blur(20px)',
  border: `1px solid ${appleTheme.colors.border.light}`,
  boxShadow: appleTheme.effects.shadow.md
});