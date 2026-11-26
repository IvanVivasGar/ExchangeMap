import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  History,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { DetailRoute, WikiRevision } from '../../types/catalog';
import { sanitizeOfficialUrl } from '../../utils/wikiCatalogStore';

interface WikiHistoryModalProps {
  isOpen: boolean;
  revisions: WikiRevision[];
  scopeLabel?: string;
  scopeIso3?: string;
  scopeUniversityId?: string;
  scopeMasterId?: string;
  onClose: () => void;
  onNavigate: (route: DetailRoute) => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetBase: () => void;
}

const ACTION_LABEL: Record<WikiRevision['action'], string> = {
  create: 'Agregado',
  edit: 'Editado',
  restore: 'Restaurado',
};

function formatRevisionTime(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString('es-MX', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export const WikiHistoryModal: React.FC<WikiHistoryModalProps> = ({
  isOpen,
  revisions,
  scopeLabel,
  scopeIso3,
  scopeUniversityId,
  scopeMasterId,
  onClose,
  onNavigate,
  onExportJson,
  onImportJson,
  onResetBase,
}) => {
  const [onlyCurrentScope, setOnlyCurrentScope] = useState(Boolean(scopeIso3));
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const visibleRevisions = useMemo(() => {
    if (!onlyCurrentScope || !scopeIso3) return revisions;
    return revisions.filter((rev) => {
      if (scopeMasterId) {
        return (
          rev.targetIso3 === scopeIso3 &&
          rev.targetUniversityId === scopeUniversityId &&
          rev.targetMasterId === scopeMasterId
        );
      }
      if (scopeUniversityId) {
        return rev.targetIso3 === scopeIso3 && rev.targetUniversityId === scopeUniversityId;
      }
      return rev.targetIso3 === scopeIso3;
    });
  }, [onlyCurrentScope, revisions, scopeIso3, scopeUniversityId, scopeMasterId]);

  if (!isOpen) return null;

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aros-exchange-wiki-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedbackMsg('Archivo JSON de contribuciones descargado.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportJson(text);
      setFeedbackMsg(
        ok
          ? 'Contribuciones importadas correctamente al catálogo local.'
          : 'El archivo JSON no tiene el formato válido de AROS Wiki.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const buildRouteFromRevision = (rev: WikiRevision): DetailRoute => {
    if (rev.targetType === 'master' && rev.targetUniversityId && rev.targetMasterId) {
      return {
        kind: 'master',
        iso3: rev.targetIso3,
        universityId: rev.targetUniversityId,
        masterId: rev.targetMasterId,
      };
    }
    if (rev.targetType === 'university' && rev.targetUniversityId) {
      return {
        kind: 'university',
        iso3: rev.targetIso3,
        universityId: rev.targetUniversityId,
      };
    }
    return { kind: 'country', iso3: rev.targetIso3 };
  };

  return (
    <div className="manga-modal-backdrop" role="dialog" aria-modal="true" aria-label="Historial Wiki">
      <div className="manga-modal-panel manga-modal-wide">
        <div className="manga-modal-header">
          <div className="manga-modal-title-wrap">
            <History size={17} strokeWidth={2.5} />
            <div>
              <h2 className="manga-modal-title">Historial de revisiones Wiki</h2>
              <p className="manga-modal-subtitle">
                Registro colaborativo local estilo Wikipedia: autor, resumen y fuente oficial citada.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="manga-icon-btn"
            onClick={onClose}
            aria-label="Cerrar historial"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        {scopeIso3 && (
          <div className="manga-wiki-filter-tabs">
            <button
              type="button"
              className={`manga-area-pill ${onlyCurrentScope ? 'is-active' : ''}`}
              onClick={() => setOnlyCurrentScope(true)}
            >
              Esta ficha ({scopeLabel || scopeIso3})
            </button>
            <button
              type="button"
              className={`manga-area-pill ${!onlyCurrentScope ? 'is-active' : ''}`}
              onClick={() => setOnlyCurrentScope(false)}
            >
              Todo AROS Exchange ({revisions.length})
            </button>
          </div>
        )}

        <div className="manga-modal-body">
          {feedbackMsg && <div className="manga-wiki-feedback">{feedbackMsg}</div>}

          {visibleRevisions.length === 0 ? (
            <div className="manga-wiki-empty">
              <strong>Sin ediciones comunitarias registradas todavía</strong>
              <p>
                Actualmente estás viendo el catálogo curado base. Usa <strong>Editar ficha</strong> o{' '}
                <strong>+ Aportar</strong> para actualizar fechas, costos, requisitos o agregar nuevas universidades.
              </p>
            </div>
          ) : (
            <ul className="manga-revision-list">
              {visibleRevisions.map((rev) => {
                const safeUrl = sanitizeOfficialUrl(rev.officialUrl);
                return (
                  <li key={rev.id} className="manga-revision-item">
                    <div className="manga-revision-top">
                      <div className="manga-revision-badges">
                        <span className={`manga-revision-action is-${rev.action}`}>
                          {ACTION_LABEL[rev.action]}
                        </span>
                        <button
                          type="button"
                          className="manga-revision-target-btn"
                          onClick={() => {
                            onNavigate(buildRouteFromRevision(rev));
                            onClose();
                          }}
                        >
                          <span>{rev.targetLabel}</span>
                          <ArrowUpRight size={12} strokeWidth={2.5} />
                        </button>
                      </div>
                      <span className="manga-revision-time">{formatRevisionTime(rev.timestamp)}</span>
                    </div>

                    <p className="manga-revision-summary">{rev.summary}</p>

                    <div className="manga-revision-meta">
                      <span>
                        <strong>Autor:</strong> {rev.author}
                      </span>
                      <span>
                        <strong>Fuente:</strong> {rev.sourceCitation}
                      </span>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="manga-wiki-official-link"
                        >
                          <span>Enlace oficial</span>
                          <ExternalLink size={11} strokeWidth={2.4} />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="manga-modal-footer">
          <div className="manga-modal-footer-left">
            <button type="button" className="manga-wiki-inline-btn" onClick={handleExport}>
              <Download size={13} strokeWidth={2.4} />
              <span>Exportar JSON</span>
            </button>
            <button
              type="button"
              className="manga-wiki-inline-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} strokeWidth={2.4} />
              <span>Importar JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              hidden
              onChange={handleFileChange}
            />
          </div>

          <div className="manga-modal-footer-right">
            {revisions.length > 0 &&
              (!confirmReset ? (
                <button
                  type="button"
                  className="manga-wiki-inline-btn is-danger"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={13} strokeWidth={2.4} />
                  <span>Restaurar catálogo base</span>
                </button>
              ) : (
                <div className="manga-wiki-confirm-group">
                  <button
                    type="button"
                    className="manga-wiki-inline-btn is-danger-solid"
                    onClick={() => {
                      onResetBase();
                      setConfirmReset(false);
                      setFeedbackMsg('Catálogo restaurado a los valores de referencia base.');
                    }}
                  >
                    Confirmar restauración
                  </button>
                  <button
                    type="button"
                    className="manga-wiki-inline-btn"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancelar
                  </button>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
