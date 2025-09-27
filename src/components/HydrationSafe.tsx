/**
 * Hydration-safe form components
 * Prevents hydration mismatch caused by browser extensions
 */
'use client';

import { useState, useEffect } from 'react';
import { forwardRef } from 'react';

interface HydrationSafeInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  // All standard input props are supported
}

interface HydrationSafeTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  // All standard textarea props are supported
}

// Hydration-safe input component
export const HydrationSafeInput = forwardRef<HTMLInputElement, HydrationSafeInputProps>(
  ({ className = '', ...props }, ref) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    // Ensure proper text colors for inputs
    const inputClassName = `${className} text-gray-900 placeholder-gray-500`.trim();

    // Always suppress hydration warnings for form inputs to prevent browser extension conflicts
    return (
      <input
        ref={ref}
        className={inputClassName}
        suppressHydrationWarning={true}
        {...props}
      />
    );
  }
);

HydrationSafeInput.displayName = 'HydrationSafeInput';

// Hydration-safe textarea component
export const HydrationSafeTextarea = forwardRef<HTMLTextAreaElement, HydrationSafeTextareaProps>(
  ({ className = '', ...props }, ref) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    // Ensure proper text colors for textareas
    const textareaClassName = `${className} text-gray-900 placeholder-gray-500`.trim();

    return (
      <textarea
        ref={ref}
        className={textareaClassName}
        suppressHydrationWarning={true}
        {...props}
      />
    );
  }
);

HydrationSafeTextarea.displayName = 'HydrationSafeTextarea';

interface HydrationSafeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

// Hydration-safe button component
export const HydrationSafeButton = forwardRef<HTMLButtonElement, HydrationSafeButtonProps>(
  ({ className, children, ...props }, ref) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    return (
      <button
        ref={ref}
        className={className}
        suppressHydrationWarning={true}
        {...props}
      >
        {children}
      </button>
    );
  }
);

HydrationSafeButton.displayName = 'HydrationSafeButton';

interface HydrationSafeFormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode;
}

// Hydration-safe form component
export const HydrationSafeForm = forwardRef<HTMLFormElement, HydrationSafeFormProps>(
  ({ className, children, ...props }, ref) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    return (
      <form
        ref={ref}
        className={className}
        suppressHydrationWarning={true}
        {...props}
      >
        {children}
      </form>
    );
  }
);

HydrationSafeForm.displayName = 'HydrationSafeForm';

// Hook for client-side only rendering
export const useIsClient = () => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
};

// HOC for wrapping components that have hydration issues
export function withHydrationSafety<P extends object>(
  Component: React.ComponentType<P>
) {
  const HydrationSafeComponent = (props: P) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    if (!isClient) {
      return null; // Don't render on server-side
    }

    return <Component {...props} />;
  };

  HydrationSafeComponent.displayName = `withHydrationSafety(${Component.displayName || Component.name})`;
  
  return HydrationSafeComponent;
}

// Client-only wrapper for sections that have hydration issues
export const ClientOnly: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ children, fallback = null }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default {
  Input: HydrationSafeInput,
  Textarea: HydrationSafeTextarea,
  Button: HydrationSafeButton,
  Form: HydrationSafeForm,
  useIsClient,
  withHydrationSafety,
  ClientOnly,
};