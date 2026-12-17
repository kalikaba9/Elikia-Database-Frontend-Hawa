
import { useEffect, useState } from 'react';
import { SearchX, MapPin } from 'lucide-react';
import Button from '../ui/Button';
import StatusBadge from './StatusBadge';
import ConfidenceBar from './ConfidenceBar';
import { SIZE_LABELS } from './constants';

const formatDate = (value) => (value ? String(value).slice(0, 10) : '—');
const location = (company) =>
  [company.city, company.region].filter(Boolean).join(', ') || '—';

function useWideScreen() {
  const query = '(min-width: 1280px)';
  const [wide, setWide] = useState(
    () => window.matchMedia?.(query).matches ?? true
  );

  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;

    const onChange = (event) => setWide(event.matches);
    media.addEventListener('change', onChange);

    return () => media.removeEventListener('change', onChange);
  }, []);

  return wide;
}

function SkeletonRows() {
  return (
    <div
      className="divide-y divide-line"
      aria-busy="true"
      aria-label="Chargement des entreprises MongoDB"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 px-5 py-5 animate-pulse"
        >
          <div className="h-4 w-4 rounded bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/4 rounded bg-slate-100" />
          </div>
          <div className="hidden md:block h-3 w-24 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onReset, canReset }) {
  return (
    <div className="py-16 px-6 text-center max-w-md mx-auto">
      <SearchX
        size={36}
        className="mx-auto text-slate-300"
        aria-hidden="true"
      />
      <h3 className="mt-3 font-semibold text-lg text-navy">
        Aucune entreprise ne correspond
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Essayez d’élargir votre recherche ou de retirer certains filtres.
      </p>
      {canReset && (
        <Button type="button" className="mt-5" onClick={onReset}>
          Réinitialiser les filtres
        </Button>
      )}
    </div>
  );
}

export default function CompanyTableMongo({
  companies = [],
  loading = false,
  onReset,
  canReset = false,
  selected = new Set(),
  onToggle,
  onToggleAll,
}) {
  const wide = useWideScreen();

  if (loading && companies.length === 0) {
    return <SkeletonRows />;
  }

  if (companies.length === 0) {
    return <EmptyState onReset={onReset} canReset={canReset} />;
  }

  const allChecked = companies.every((company) =>
    selected.has(company.id)
  );

  const th =
    'py-4 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500';

  return (
    <div
      className={`transition-opacity ${
        loading ? 'opacity-50 pointer-events-none' : ''
      }`}
      aria-busy={loading}
    >
      {!wide && (
        <ul className="divide-y divide-line">
          {companies.map((company) => (
            <li key={company.id} className="p-4 flex gap-3">
              <input
                type="checkbox"
                checked={selected.has(company.id)}
                onChange={() => onToggle?.(company.id)}
                aria-label={`Sélectionner ${company.name}`}
                className="mt-1 w-4 h-4 accent-elikia shrink-0"
              />

              <div className="flex-1 min-w-0">
                <span className="font-semibold text-navy">
                  {company.name}
                </span>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  {company.legalForm && <span>{company.legalForm}</span>}
                  <StatusBadge status={company.status} />
                </div>

                <p className="mt-2 text-sm text-ink truncate">
                  {company.sector || 'Secteur non renseigné'}
                  {company.subSector && (
                    <span className="text-slate-500">
                      {' '}· {company.subSector}
                    </span>
                  )}
                </p>

                <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1">
                  <MapPin size={12} aria-hidden="true" />
                  {location(company)}
                </p>

                <div className="mt-2 max-w-48">
                  <ConfidenceBar score={company.confidenceScore ?? 0} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {wide && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className={`${th} pl-5 w-10`}>
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={onToggleAll}
                    aria-label="Tout sélectionner"
                    className="w-4 h-4 accent-elikia"
                  />
                </th>
                <th className={th}>Entreprise</th>
                <th className={th}>Secteur</th>
                <th className={th}>Localisation</th>
                <th className={th}>Dirigeant principal</th>
                <th className={th}>Taille estimée</th>
                <th className={th}>Confiance</th>
                <th className={th}>Mise à jour</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {companies.map((company) => (
                <tr
                  key={company.id}
                  className="group hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3.5 pl-5 px-3">
                    <input
                      type="checkbox"
                      checked={selected.has(company.id)}
                      onChange={() => onToggle?.(company.id)}
                      aria-label={`Sélectionner ${company.name}`}
                      className="w-4 h-4 accent-elikia"
                    />
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-navy">
                      {company.name}
                    </span>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      {company.legalForm && <span>{company.legalForm}</span>}
                      {company.legalForm && (
                        <span aria-hidden="true">·</span>
                      )}
                      <StatusBadge status={company.status} />
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="font-medium text-ink">
                      {company.sector || '—'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {company.subSector}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap text-slate-700">
                    {location(company)}
                  </td>

                  <td className="py-3.5 px-3">
                    {company.leaderName ? (
                      <>
                        <div className="font-medium text-ink">
                          {company.leaderName}
                        </div>
                        <div className="text-xs text-slate-500 truncate max-w-[170px]">
                          {company.leaderTitle}
                        </div>
                      </>
                    ) : (
                      <span className="italic text-slate-400">
                        Non renseigné
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-slate-700">
                    {SIZE_LABELS[company.estimatedSize] ||
                      company.estimatedSize ||
                      '—'}
                  </td>

                  <td className="py-3.5 px-3">
                    <ConfidenceBar score={company.confidenceScore ?? 0} />
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap font-mono text-xs text-slate-500">
                    {formatDate(company.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
