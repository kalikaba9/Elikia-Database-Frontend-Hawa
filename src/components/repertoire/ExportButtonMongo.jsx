
import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import Button from '../ui/Button';
import { exportMongoCompanies, getMongoErrorMessage } from './mongoApi';

export default function ExportButtonMongo({
  filters,
  total,
  selectedIds = [],
  onResult,
}) {
  const [exporting, setExporting] = useState(false);
  const count = selectedIds.length || total;

  async function handleExport() {
    setExporting(true);

    try {
      await exportMongoCompanies(filters, selectedIds);

      onResult?.({
        type: 'success',
        message: `Export CSV téléchargé (${count} entreprise${count > 1 ? 's' : ''}).`,
      });
    } catch (err) {
      onResult?.({
        type: 'error',
        message: `Export impossible : ${getMongoErrorMessage(err)}`,
      });
    } finally {
      setExporting(false);
    }
  }

  return (
    <Button
      type="button"
      variant="dark"
      onClick={handleExport}
      disabled={exporting || total === 0}
    >
      {exporting ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <Download size={16} aria-hidden="true" />
      )}
      {exporting
        ? 'Export…'
        : `Exporter CSV${count > 0 ? ` (${count})` : ''}`}
    </Button>
  );
}
