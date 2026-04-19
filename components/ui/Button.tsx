'use client';

import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

type Variant = 'primary' | 'ghost';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  asChild?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = 'primary', children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(variant === 'primary' ? 'btn-primary' : 'btn-ghost', className)}
      {...rest}
    >
      {children}
    </button>
  );
});
