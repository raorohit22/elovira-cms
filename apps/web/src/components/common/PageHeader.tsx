import React, { type ReactNode } from "react";
import { Link } from "react-router";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  cn,
} from "@elovira/ui";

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
 * Application page title bar integrating semantic React Router breadcrumbs and action slots.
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
          "flex flex-col justify-between gap-2 pb-1.5 sm:flex-row sm:items-center",
          children ? "" : "mb-1.5"
        )}
      >
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="mb-0.5 text-[16px] sm:text-[17px] font-semibold tracking-tight text-foreground leading-snug">
              {title}
            </h4>
          )}
          {breadcrumb && breadcrumb.length > 0 && (
            <Breadcrumb>
              <BreadcrumbList className="text-xs sm:gap-1">
                {breadcrumb.map((item, index) => {
                  const isLast = index === breadcrumb.length - 1;
                  return (
                    <React.Fragment key={`${item.title}-${index}`}>
                      <BreadcrumbItem>
                        {item.path && !isLast ? (
                          <BreadcrumbLink asChild className="text-muted-foreground hover:text-primary">
                            <Link to={item.path}>{item.title}</Link>
                          </BreadcrumbLink>
                        ) : (
                          <BreadcrumbPage className={isLast ? "text-foreground" : "text-muted-foreground"}>
                            {item.title}
                          </BreadcrumbPage>
                        )}
                      </BreadcrumbItem>
                      {!isLast && <BreadcrumbSeparator />}
                    </React.Fragment>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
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
