import React from 'react';
import { CalendarCheck2, Edit3, ExternalLink, History, ShieldCheck, Users } from 'lucide-react';
import type { SourceVerificationStatus } from '../../types/catalog';
import { sanitizeOfficialUrl } from '../../utils/wikiCatalogStore';

interface WikiSourceBannerProps {
  verificationStatus: SourceVerificationStatus;
  lastVerifiedAt: string;
  sourceCitation: string;
  officialUrl?: string;
  onEdit: () => void;
  onOpenHistory: () => void;
  revisionCount?: number;
}

const STATUS_LABELS: Record<SourceVerificationStatus, string> = {
  'official-verified': 'Fuente oficial citada',
  'community-edited': 'Editado por comunidad',
  reference: 'Referencia curada',
};

export const WikiSourceBanner: React.FC<WikiSourceBannerProps> = ({
  verificationStatus,
  lastVerifiedAt,
  sourceCitation,
  officialUrl,
  onEdit,
  onOpenHistory,
  revisionCount = 0,
}) => {
  const safeUrl = sanitizeOfficialUrl(officialUrl);

  return (
    <div className="manga-wiki-source-bar" role="region" aria-label="Fuente oficial y estado Wiki">
      <div className="manga-wiki-source-meta">
        <span className={`manga-wiki-status-badge is-${verificationStatus}`}>
          {verificationStatus === 'community-edited' ? (
            <Users size={12} strokeWidth={2.5} />
          ) : (
            <ShieldCheck size={12} strokeWidth={2.5} />
          )}
          <span>{STATUS_LABELS[verificationStatus]}</span>
        </span>

        <span className="manga-wiki-date-chip">
          <CalendarCheck2 size={12} strokeWidth={2.4} />
          <span>Verificado: {lastVerifiedAt}</span>
        </span>

        <span className="manga-wiki-citation">
          <strong>Fuente:</strong> {sourceCitation}
        </span>

        {safeUrl && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="manga-wiki-official-link"
          >
            <span>Abrir portal oficial</span>
            <ExternalLink size={12} strokeWidth={2.4} />
          </a>
        )}
      </div>

      <div className="manga-wiki-source-actions">
        <button type="button" className="manga-wiki-inline-btn is-primary" onClick={onEdit}>
          <Edit3 size={13} strokeWidth={2.4} />
          <span>Editar ficha</span>
        </button>
        <button type="button" className="manga-wiki-inline-btn" onClick={onOpenHistory}>
          <History size={13} strokeWidth={2.4} />
          <span>Historial{revisionCount > 0 ? ` (${revisionCount})` : ''}</span>
        </button>
      </div>
    </div>
  );
};
