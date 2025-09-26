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
      /* Global light theme overrides with proper contrast */
      .dark-theme-wrapper {
        background: ${appleTheme.colors.background.primary};
        color: #1a1a1a;
        min-height: 100vh;
      }
      
      .dark-theme-wrapper * {
        border-color: ${appleTheme.colors.border.light} !important;
      }
      
      .dark-theme-wrapper input,
      .dark-theme-wrapper textarea,
      .dark-theme-wrapper select {
        background: ${appleTheme.colors.background.secondary};
        color: #1a1a1a;
        border: 1px solid ${appleTheme.colors.border.light};
      }
      
      .dark-theme-wrapper button {
        transition: all 0.3s ease;
        color: #1a1a1a;
      }
      
      .dark-theme-wrapper .bg-white {
        background: ${appleTheme.colors.background.secondary} !important;
      }
      
      .dark-theme-wrapper .bg-gray-50 {
        background: ${appleTheme.colors.background.glass} !important;
      }
      
      /* Professional text colors for light backgrounds */
      .dark-theme-wrapper .text-gray-900,
      .dark-theme-wrapper .text-gray-800,
      .dark-theme-wrapper .text-gray-700,
      .dark-theme-wrapper .text-gray-600,
      .dark-theme-wrapper .text-gray-500,
      .dark-theme-wrapper .text-gray-400,
      .dark-theme-wrapper .text-gray-300,
      .dark-theme-wrapper .text-gray-200,
      .dark-theme-wrapper .text-white,
      .dark-theme-wrapper .text-slate-900,
      .dark-theme-wrapper .text-slate-800,
      .dark-theme-wrapper .text-slate-700,
      .dark-theme-wrapper .text-slate-600,
      .dark-theme-wrapper .text-slate-500,
      .dark-theme-wrapper .text-slate-400,
      .dark-theme-wrapper .text-slate-300,
      .dark-theme-wrapper .text-slate-200 {
        color: #1a1a1a !important;
      }
      
      /* Ensure good contrast for headings */
      .dark-theme-wrapper h1,
      .dark-theme-wrapper h2,
      .dark-theme-wrapper h3,
      .dark-theme-wrapper h4,
      .dark-theme-wrapper h5,
      .dark-theme-wrapper h6 {
        color: #1a1a1a !important;
      }
      
      /* Paragraphs and spans */
      .dark-theme-wrapper p,
      .dark-theme-wrapper span,
      .dark-theme-wrapper div {
        color: #1a1a1a !important;
      }
      
      /* Proper contrast for colored backgrounds */
      .dark-theme-wrapper .bg-blue-500,
      .dark-theme-wrapper .bg-blue-600,
      .dark-theme-wrapper .bg-blue-700,
      .dark-theme-wrapper .bg-purple-500,
      .dark-theme-wrapper .bg-purple-600,
      .dark-theme-wrapper .bg-purple-700,
      .dark-theme-wrapper .bg-green-500,
      .dark-theme-wrapper .bg-green-600,
      .dark-theme-wrapper .bg-green-700,
      .dark-theme-wrapper .bg-red-500,
      .dark-theme-wrapper .bg-red-600,
      .dark-theme-wrapper .bg-red-700,
      .dark-theme-wrapper .bg-yellow-500,
      .dark-theme-wrapper .bg-yellow-600,
      .dark-theme-wrapper .bg-indigo-500,
      .dark-theme-wrapper .bg-indigo-600,
      .dark-theme-wrapper .bg-pink-500,
      .dark-theme-wrapper .bg-pink-600,
      .dark-theme-wrapper .bg-cyan-500,
      .dark-theme-wrapper .bg-cyan-600 {
        color: white !important;
      }
      
      /* White text on dark colored backgrounds */
      .dark-theme-wrapper .bg-blue-500 *,
      .dark-theme-wrapper .bg-purple-500 *,
      .dark-theme-wrapper .bg-green-500 *,
      .dark-theme-wrapper .bg-red-500 *,
      .dark-theme-wrapper .bg-indigo-500 *,
      .dark-theme-wrapper .bg-pink-500 *,
      .dark-theme-wrapper .bg-cyan-500 *,
      .dark-theme-wrapper .bg-gray-800 *,
      .dark-theme-wrapper .bg-gray-900 * {
        color: white !important;
      }
      
      /* Dark text on light colored backgrounds */
      .dark-theme-wrapper .bg-blue-100,
      .dark-theme-wrapper .bg-blue-200,
      .dark-theme-wrapper .bg-purple-100,
      .dark-theme-wrapper .bg-purple-200,
      .dark-theme-wrapper .bg-green-100,
      .dark-theme-wrapper .bg-green-200,
      .dark-theme-wrapper .bg-yellow-100,
      .dark-theme-wrapper .bg-yellow-200,
      .dark-theme-wrapper .bg-pink-100,
      .dark-theme-wrapper .bg-pink-200,
      .dark-theme-wrapper .bg-cyan-100,
      .dark-theme-wrapper .bg-cyan-200 {
        color: #1a1a1a !important;
      }
      
      .dark-theme-wrapper .bg-blue-100 *,
      .dark-theme-wrapper .bg-purple-100 *,
      .dark-theme-wrapper .bg-green-100 *,
      .dark-theme-wrapper .bg-yellow-100 *,
      .dark-theme-wrapper .bg-pink-100 *,
      .dark-theme-wrapper .bg-cyan-100 *,
      .dark-theme-wrapper .bg-gray-100 *,
      .dark-theme-wrapper .bg-gray-200 *,
      .dark-theme-wrapper .bg-white *,
      .dark-theme-wrapper .bg-gray-50 * {
        color: #1a1a1a !important;
      }
      
      /* Override specific button states */
      .dark-theme-wrapper .bg-cyan-600:not(:hover) {
        background-color: #0891b2 !important;
        color: white !important;
      }
      
      .dark-theme-wrapper .border-gray-200 {
        border-color: ${appleTheme.colors.border.light} !important;
      }
      
      /* Glass morphism for cards */
      .dark-theme-wrapper .glass-card {
        background: ${appleTheme.colors.background.glass};
        backdrop-filter: ${appleTheme.effects.blur};
        -webkit-backdrop-filter: ${appleTheme.effects.blur};
        border: 1px solid ${appleTheme.colors.border.light};
        box-shadow: ${appleTheme.effects.shadow.md};
      }
      
      .dark-theme-wrapper .glass-card:hover {
        background: ${appleTheme.colors.background.glassHover};
        box-shadow: ${appleTheme.effects.shadow.lg};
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