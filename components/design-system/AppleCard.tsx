'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';
import { appleTheme, getGlassStyles } from './AppleTheme';

interface AppleCardProps extends Omit<HTMLMotionProps<"div">, 'children'> {
  children: ReactNode;
  variant?: 'default' | 'hover' | 'active';
  noPadding?: boolean;
  className?: string;
}

export function AppleCard({ 
  children, 
  variant = 'default',
  noPadding = false,
  className = '',
  ...motionProps 
}: AppleCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`relative overflow-hidden ${noPadding ? '' : 'p-4'} ${className}`}
      style={{
        ...getGlassStyles(variant === 'hover'),
        borderRadius: appleTheme.borderRadius.xl,
      }}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}

// Specialized card for agent pages
export function AgentCard({ 
  children, 
  className = '',
  ...props 
}: AppleCardProps) {
  return (
    <AppleCard
      className={`min-h-[200px] ${className}`}
      {...props}
    >
      {children}
    </AppleCard>
  );
}

// Card header component
export function CardHeader({ 
  title, 
  subtitle, 
  icon: Icon,
  color 
}: { 
  title: string; 
  subtitle?: string; 
  icon?: any;
  color?: { primary: string; dark: string };
}) {
  return (
    <div className="flex items-center gap-3 mb-4">
      {Icon && (
        <motion.div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{
            background: color 
              ? `linear-gradient(135deg, ${color.primary}, ${color.dark})`
              : appleTheme.colors.background.secondary,
          }}
        >
          <Icon className="w-6 h-6 text-white" />
        </motion.div>
      )}
      <div>
        <h3 
          className="text-lg font-semibold"
          style={{ 
            color: appleTheme.colors.text.primary,
            fontFamily: appleTheme.typography.fontFamily.heading 
          }}
        >
          {title}
        </h3>
        {subtitle && (
          <p 
            className="text-sm"
            style={{ color: appleTheme.colors.text.secondary }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

// Card section component
export function CardSection({ 
  children, 
  className = '' 
}: { 
  children: ReactNode; 
  className?: string;
}) {
  return (
    <div 
      className={`pt-3 border-t ${className}`}
      style={{ borderColor: appleTheme.colors.border.default }}
    >
      {children}
    </div>
  );
}