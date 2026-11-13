import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  title: string;
  path?: string;
}

export interface PageHeaderProps {
  /** The main title of the page */
  title: string | ReactNode;
  /** Breadcrumb navigation items */
  breadcrumb?: BreadcrumbItem[];
  /** Optional ReactNode to render action buttons on the right side */
  actions?: ReactNode;
  /** Optional class names to apply to the main wrapper */
  className?: string;
  /** Optional children (like toolbars) to render on the next row */
  children?: ReactNode;
}

/**
 * Enterprise-grade reusable Page Header component.
 * Adapts to any page, gracefully handles wrapping on mobile,
 * and accepts breadcrumbs, inline actions, and block-level toolbar children.
 */
export function PageHeader({ title, breadcrumb, actions, className, children }: PageHeaderProps) {
  return (
    <div className={className}>
      <div
        className={cn(
          "flex flex-col pb-2 sm:flex-row sm:items-center justify-between gap-2",
          children ? "" : "mb-2"
        )}
      >
        <div className="flex-1">
          {title && (
            <h4 className="text-[18px] font-semibold text-slate-900 dark:text-white mb-1">
              {title}
            </h4>
          )}
          {breadcrumb && breadcrumb.length > 0 && (
            <ol className="flex items-center m-0 p-0 text-[14px]">
              {breadcrumb.map((item, index) => {
                const isLast = index === breadcrumb.length - 1;
                return (
                  <li key={index} className="flex items-center">
                    {item.path && !isLast ? (
                      <Link to={item.path} className="text-slate-500 hover:text-primary transition-colors">
                        {item.title}
                      </Link>
                    ) : (
                      <span className={isLast ? "text-slate-900 dark:text-white" : "text-slate-500"}>
                        {item.title}
                      </span>
                    )}
                    
                    {!isLast && (
                      <span className="px-2 text-slate-400">/</span>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-right">
          {actions && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {actions}
            </div>
          )}
        </div>
      </div>
      
      {/* Optional Block-Level Toolbar */}
      {children && (
        <div className="w-full">
          {children}
        </div>
      )}
    </div>
  );
}
