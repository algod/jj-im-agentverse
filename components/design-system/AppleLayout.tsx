'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Home } from 'lucide-react';
import Link from 'next/link';
import { appleTheme, getGlassStyles } from './AppleTheme';

interface AppleLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  showBackButton?: boolean;
  backHref?: string;
}

export function AppleLayout({
  children,
  title,
  subtitle,
  icon: Icon,
  showBackButton = true,
  backHref = '/',
}: AppleLayoutProps) {
  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{ background: appleTheme.colors.background.primary }}
    >
      {/* Ambient background effects */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="p-6"
        >
          <div className="max-w-[1600px] mx-auto">
            {/* Navigation */}
            {showBackButton && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="mb-6"
              >
                <Link href={backHref}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg"
                    style={{
                      ...getGlassStyles(),
                      borderRadius: appleTheme.borderRadius.lg,
                    }}
                  >
                    {backHref === '/' ? (
                      <>
                        <Home size={18} style={{ color: appleTheme.colors.text.primary }} />
                        <span style={{ color: appleTheme.colors.text.primary }}>
                          Home
                        </span>
                      </>
                    ) : (
                      <>
                        <ChevronLeft size={18} style={{ color: appleTheme.colors.text.primary }} />
                        <span style={{ color: appleTheme.colors.text.primary }}>
                          Back
                        </span>
                      </>
                    )}
                  </motion.button>
                </Link>
              </motion.div>
            )}

            {/* Title Section */}
            <div className="flex items-center gap-4">
              {Icon && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="w-16 h-16 rounded-xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)',
                    boxShadow: '0 8px 32px rgba(107, 70, 193, 0.3)',
                  }}
                >
                  <Icon className="w-8 h-8 text-white" />
                </motion.div>
              )}
              
              <div>
                <h1 
                  className="text-4xl font-semibold tracking-tight"
                  style={{ 
                    fontFamily: appleTheme.typography.fontFamily.heading,
                    background: 'linear-gradient(180deg, #ffffff 0%, #94a3b8 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {title}
                </h1>
                {subtitle && (
                  <p 
                    className="text-lg mt-1"
                    style={{ 
                      color: appleTheme.colors.text.secondary,
                      fontFamily: appleTheme.typography.fontFamily.body,
                    }}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="px-6 pb-6"
        >
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </motion.main>
      </div>
    </div>
  );
}

// Simplified layout for nested pages
export function ApplePageLayout({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div 
      className={`min-h-screen relative ${className}`}
      style={{ background: appleTheme.colors.background.primary }}
    >
      {/* Ambient background effects */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}