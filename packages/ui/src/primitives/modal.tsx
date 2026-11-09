import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/utils';
import { XIcon } from 'lucide-react';

interface ModalProps {
  title?: React.ReactNode;
  isOpen: boolean;
  onClose: (isOpen: boolean) => void;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  titleClassName?: string;
  bodyClassName?: string;
  showCloseIcon?: boolean;
}

export function Modal({
  title,
  isOpen,
  onClose,
  children,
  className,
  headerClassName,
  titleClassName,
  bodyClassName,
  showCloseIcon = true,
}: ModalProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [show, setShow] = useState(false);

  // Handle mount and unmount animations natively
  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      // Slight delay to allow DOM to render before adding 'show' for CSS transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setShow(true);
        });
      });
    } else {
      setShow(false);
      // Wait for CSS animation (300ms) before unmounting
      const timer = setTimeout(() => setIsMounted(false), 300);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  // Handle Escape key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent background scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isMounted) return null;

  // Determine close icon color based on title text color for contrast
  const isWhiteText = titleClassName?.includes('text-white');

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/50 transition-opacity duration-300 z-[1050]',
          show ? 'opacity-100' : 'opacity-0',
        )}
        onClick={() => onClose(false)}
        aria-hidden="true"
      />

      {/* Modal Wrapper for Robust Flexbox Centering */}
      <div
        className="fixed inset-0 z-[1055] flex items-center justify-center p-4 sm:p-6 outline-none pointer-events-none"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Content */}
        <div
          className={cn(
            'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg w-full flex flex-col relative pointer-events-auto sm:max-w-[500px] max-h-[90vh] overflow-hidden',
            'transition-all duration-300 ease-out',
            show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-12',
            className,
          )}
        >
          {title && (
            <div
              className={cn(
                'flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 shrink-0',
                headerClassName,
              )}
            >
              <h5 className={cn('text-[1.125rem] font-medium leading-none m-0', titleClassName)}>
                {title}
              </h5>
              {showCloseIcon && (
                <button
                  type="button"
                  className={cn(
                    'opacity-70 transition-opacity hover:opacity-100 focus:outline-none rounded-sm ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2',
                    isWhiteText
                      ? 'text-white'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
                  )}
                  onClick={() => onClose(false)}
                  aria-label="Close"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
          <div className={cn('p-4 relative flex-auto min-h-0 overflow-y-auto', bodyClassName)}>
            {children}
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
