'use client';

import { ReactNode, useEffect } from 'react';
import { appleTheme } from './AppleTheme';

interface DarkThemeWrapperProps {
  children: ReactNode;
  className?: string;
}

export function DarkThemeWrapper({ children, className = '' }: DarkThemeWrapperProps) {
  useEffect(() => {
    // Apply dark theme styles globally
    const style = document.createElement('style');
    style.innerHTML = `
      /* Global dark theme overrides */
      .dark-theme-wrapper {
        background: ${appleTheme.colors.background.primary};
        color: ${appleTheme.colors.text.primary};
        min-height: 100vh;
      }
      
      .dark-theme-wrapper * {
        border-color: ${appleTheme.colors.border.default} !important;
      }
      
      .dark-theme-wrapper input,
      .dark-theme-wrapper textarea,
      .dark-theme-wrapper select {
        background: ${appleTheme.colors.background.secondary};
        color: ${appleTheme.colors.text.primary};
        border: 1px solid ${appleTheme.colors.border.default};
      }
      
      .dark-theme-wrapper button {
        transition: all 0.3s ease;
      }
      
      .dark-theme-wrapper .bg-white {
        background: ${appleTheme.colors.background.secondary} !important;
      }
      
      .dark-theme-wrapper .bg-gray-50 {
        background: ${appleTheme.colors.background.glass} !important;
      }
      
      .dark-theme-wrapper .text-gray-900 {
        color: ${appleTheme.colors.text.primary} !important;
      }
      
      .dark-theme-wrapper .text-gray-700 {
        color: ${appleTheme.colors.text.secondary} !important;
      }
      
      .dark-theme-wrapper .text-gray-500 {
        color: ${appleTheme.colors.text.muted} !important;
      }
      
      .dark-theme-wrapper .border-gray-200 {
        border-color: ${appleTheme.colors.border.default} !important;
      }
      
      /* Glass morphism for cards */
      .dark-theme-wrapper .glass-card {
        background: ${appleTheme.glass.background};
        backdrop-filter: ${appleTheme.glass.backdropFilter};
        -webkit-backdrop-filter: ${appleTheme.glass.backdropFilter};
        border: ${appleTheme.glass.border};
        box-shadow: ${appleTheme.glass.shadow};
      }
      
      .dark-theme-wrapper .glass-card:hover {
        background: ${appleTheme.glass.backgroundHover};
        box-shadow: ${appleTheme.glass.shadowHover};
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className={`dark-theme-wrapper ${className}`}>
      {/* Ambient background effects */}
      <div className="fixed inset-0 opacity-30 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

// Helper HOC to wrap any component with dark theme
export function withDarkTheme<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> {
  return function DarkThemedComponent(props: P) {
    return (
      <DarkThemeWrapper>
        <Component {...props} />
      </DarkThemeWrapper>
    );
  };
}