
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SearchBar from '../components/repertoire/SearchBar';
import FilterPanelMongo from '../components/repertoire/FilterPanelMongo';
import CompanyTableMongo from '../components/repertoire/CompanyTableMongo';
import Pagination from '../components/repertoire/Pagination';
import ExportButtonMongo from '../components/repertoire/ExportButtonMongo';

import {
  fetchMongoCompanies,
  getMongoErrorMessage,
} from '../components/repertoire/mongoApi';

import { DEFAULT_FILTERS } from '../components/repertoire/constants';

export default function RepertoireMongo() {
  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS }));
  const [page, setPage] = useState(1);

  const [result, setResult] = useState({
    items: [],
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState(null);
  const [selected, setSelected] = useState(() => new Set());

  const activeFilterCount = useMemo(
    () =>
      Object.entries(filters).filter(
        ([key, value]) =>
          key !== 'q' && value !== DEFAULT_FILTERS[key]
      ).length,
    [filters]
  );

  const hasCriteria = activeFilterCount > 0 || filters.q !== '';

  const [showFilters, setShowFilters] = useState(
    () =>
      activeFilterCount > 0 ||
      (window.matchMedia?.('(min-width: 1024px)').matches ?? false)
  );

  function setFilter(key, value) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
    setPage(1);
  }

  function reset() {
    setFilters({ ...DEFAULT_FILTERS });
    setPage(1);
    setSelected(new Set());
  }

  function toggleOne(id) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleAll() {
    setSelected((previous) => {
      const ids = result.items.map((company) => company.id);
      const allChecked = ids.every((id) => previous.has(id));

      return allChecked ? new Set() : new Set(ids);
    });
  }

  // Chargement des entreprises depuis MongoDB.
  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);
    setSelected(new Set());

    fetchMongoCompanies(filters, page)
      .then((data) => {
        if (!active) return;
        setResult(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(getMongoErrorMessage(err));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, page, reloadKey]);

  // Retour à la première page si la page demandée est vide.
  useEffect(() => {
    if (!loading && !error && page > 1 && result.items.length === 0) {
      setPage(1);
    }
  }, [loading, error, page, result.items.length]);

  // Remonter en haut après un changement de page.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  // Faire disparaître automatiquement les notifications.
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const totalPages = Math.max(1, result.totalPages);

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <SearchBar
          value={filters.q}
          onSearch={(value) => setFilter('q', value)}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((value) => !value)}
          activeFilterCount={activeFilterCount}
          canReset={hasCriteria}
          onReset={reset}
        >
          <ExportButtonMongo
            filters={filters}
            total={result.total}
            selectedIds={[...selected]}
            onResult={setNotice}
          />
        </SearchBar>

        {showFilters && (
          <FilterPanelMongo
            filters={filters}
            onChange={setFilter}
          />
        )}
      </Card>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-elikia/30 bg-elikia-light text-elikia-dark'
          }`}
        >
          {notice.type === 'error' ? (
            <AlertCircle size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}
          {notice.message}
        </div>
      )}

      {!error && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-slate-500 tabular-nums">
          <p>
            <span className="font-semibold text-navy">
              {result.total}
            </span>{' '}
            entreprise{result.total > 1 ? 's' : ''} trouvée
            {result.total > 1 ? 's' : ''}
          </p>

          <div className="flex items-center gap-3">
            {selected.size > 0 && (
              <span className="text-elikia-dark font-medium">
                {selected.size} entreprise(s) sélectionnée(s)
              </span>
            )}

            {result.total > 0 && (
              <p>
                Page {Math.min(page, totalPages)} sur {totalPages}
              </p>
            )}
          </div>
        </div>
      )}

      <section className="bg-white rounded-xl border border-line overflow-hidden">
        {error ? (
          <div className="py-14 px-6 text-center max-w-md mx-auto">
            <AlertCircle
              size={36}
              className="mx-auto text-red-400"
              aria-hidden="true"
            />

            <h3 className="mt-3 font-serif text-xl text-navy">
              Chargement impossible
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {error}
            </p>

            <Button
              type="button"
              className="mt-5"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Réessayer
            </Button>
          </div>
        ) : (
          <>
            <CompanyTableMongo
              companies={result.items}
              loading={loading}
              onReset={reset}
              canReset={hasCriteria}
              selected={selected}
              onToggle={toggleOne}
              onToggleAll={toggleAll}
            />

            {result.total > 0 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                total={result.total}
                onChange={setPage}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}
