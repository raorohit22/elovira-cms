import type { ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "@elovira/ui";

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
 * Application page title bar integrating TanStack Router breadcrumbs and action slots.
 */
export function PageHeader({
  title,
  breadcrumb,
  actions,
  className,
  children,
}: PageHeaderProps) {
  return (
    <div className={className}>
      <div
        className={cn(
          "flex flex-col justify-between gap-2 pb-2 sm:flex-row sm:items-center",
          children ? "" : "mb-2"
        )}
      >
        <div className="flex-1">
          {title && (
            <h4 className="mb-1 text-[18px] font-semibold text-foreground">
              {title}
            </h4>
          )}
          {breadcrumb && breadcrumb.length > 0 && (
            <ol className="m-0 flex items-center p-0 text-[14px]">
              {breadcrumb.map((item, index) => {
                const isLast = index === breadcrumb.length - 1;
                return (
                  <li key={index} className="flex items-center">
                    {item.path && !isLast ? (
                      <Link
                        to={item.path}
                        className="text-muted-foreground transition-colors hover:text-primary"
                      >
                        {item.title}
                      </Link>
                    ) : (
                      <span
                        className={
                          isLast ? "text-foreground" : "text-muted-foreground"
                        }
                      >
                        {item.title}
                      </span>
                    )}

                    {!isLast && (
                      <span className="px-2 text-muted-foreground/70">/</span>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="flex flex-col gap-4 text-right sm:flex-row sm:items-center">
          {actions && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {actions}
            </div>
          )}
        </div>
      </div>

      {children && <div className="w-full">{children}</div>}
    </div>
  );
}
