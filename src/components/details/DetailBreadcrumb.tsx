import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface DetailBreadcrumbProps {
  items: BreadcrumbItem[];
  onBack: () => void;
  backLabel?: string;
  actions?: React.ReactNode;
}

export const DetailBreadcrumb: React.FC<DetailBreadcrumbProps> = ({
  items,
  onBack,
  backLabel = 'Volver',
  actions,
}) => {
  return (
    <div className="manga-detail-topbar">
      <button type="button" className="manga-back-btn" onClick={onBack}>
        <ArrowLeft size={14} strokeWidth={2.5} />
        <span>{backLabel}</span>
      </button>

      <nav className="manga-breadcrumbs" aria-label="Ruta de navegación">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <React.Fragment key={`${item.label}-${idx}`}>
              {idx > 0 && (
                <ChevronRight
                  size={13}
                  strokeWidth={2.4}
                  className="manga-breadcrumb-sep"
                  aria-hidden="true"
                />
              )}
              {item.onClick && !isLast ? (
                <button
                  type="button"
                  className="manga-breadcrumb-link"
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              ) : (
                <span className="manga-breadcrumb-current">{item.label}</span>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {actions && <div className="manga-detail-topbar-actions">{actions}</div>}
    </div>
  );
};
