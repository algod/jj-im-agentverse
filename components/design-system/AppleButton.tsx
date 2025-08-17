'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';
import { appleTheme, getGlassStyles } from './AppleTheme';

interface AppleButtonProps extends Omit<HTMLMotionProps<"button">, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ElementType;
  iconPosition?: 'left' | 'right';
}

export function AppleButton({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  ...motionProps
}: AppleButtonProps) {
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const variantStyles = {
    primary: {
      background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)',
      color: '#ffffff',
      border: 'none',
    },
    secondary: {
      ...getGlassStyles(),
      color: appleTheme.colors.text.primary,
    },
    ghost: {
      background: 'transparent',
      color: appleTheme.colors.text.secondary,
      border: `1px solid ${appleTheme.colors.border.default}`,
    },
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`
        flex items-center justify-center gap-2 
        rounded-lg font-medium
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      style={{
        ...variantStyles[variant],
        borderRadius: appleTheme.borderRadius.lg,
        fontFamily: appleTheme.typography.fontFamily.body,
        transition: appleTheme.transitions.normal,
      }}
      {...motionProps}
    >
      {Icon && iconPosition === 'left' && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 20 : 18} />}
      {children}
      {Icon && iconPosition === 'right' && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 20 : 18} />}
    </motion.button>
  );
}

// Icon-only button variant
export function AppleIconButton({
  icon: Icon,
  variant = 'secondary',
  size = 'md',
  className = '',
  ...motionProps
}: Omit<AppleButtonProps, 'children' | 'fullWidth'> & { icon: React.ElementType }) {
  const sizeStyles = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  return (
    <AppleButton
      variant={variant}
      className={`!p-0 ${sizeStyles[size]} ${className}`}
      {...motionProps}
    >
      <Icon size={iconSizes[size]} />
    </AppleButton>
  );
}