
import api from '../../api/client';
import { PAGE_SIZE } from './constants';

// Prépare les filtres pour l'API MongoDB.
export function buildMongoFilterParams(filters = {}, page = 1) {
  const params = { page, limit: PAGE_SIZE };

  Object.entries(filters).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return;
    if (value === false) return;

    params[key] = value === true ? 'true' : value;
  });

  return params;
}

// Convertit une entreprise MongoDB au format utilisé par le Répertoire.
export function normalizeMongoCompany(company = {}) {
  return {
    ...company,
    id: company.id || company._id,
    name: company.name || '',
    legalForm: company.legal_form || '',
    sector: company.sector || company.sector_name || '',
    sectorId: company.sector_id || '',
    subSector: company.sub_sector || '',
    region: company.region || '',
    city: company.city || '',
    estimatedSize: company.estimated_size || company.size_category || '',
    status: company.status || 'actif',
    confidenceScore: company.confidence_score ?? 0,
    updatedAt: company.updated_at || company.updatedAt || null,
    leaderName: company.leaderName || company.primary_contact_name || '',
    leaderTitle: company.leaderTitle || company.primary_contact_role || '',
    ninea: company.ninea || '',
    rccm: company.rccm || '',
  };
}

// Normalise la réponse paginée de MongoDB.
export function normalizeMongoListResponse(response = {}) {
  const items = Array.isArray(response)
    ? response
    : response.items || response.companies || [];

  const total = Array.isArray(response)
    ? items.length
    : Number(response.total ?? items.length);

  const page = Number(response.page || 1);
  const limit = Number(response.limit || PAGE_SIZE);

  return {
    items: items.map(normalizeMongoCompany),
    total,
    page,
    limit,
    totalPages: Number(
      response.totalPages || Math.max(1, Math.ceil(total / limit))
    ),
  };
}

// Récupère les entreprises depuis MongoDB.
export async function fetchMongoCompanies(filters = {}, page = 1) {
  const { data } = await api.get('/mongo/companies', {
    params: buildMongoFilterParams(filters, page),
  });

  return normalizeMongoListResponse(data);
}

// Exporte les entreprises MongoDB selon les filtres sélectionnés.
export async function exportMongoCompanies(filters = {}, selectedIds = []) {
  const params = buildMongoFilterParams(filters);

  if (selectedIds.length > 0) {
    params.ids = selectedIds.join(',');
  }

  const { data } = await api.get('/mongo/companies/export', {
    params,
    responseType: 'blob',
  });

  const blob = new Blob([data], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'entreprises-mongodb.csv';

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
}

// Archive une entreprise MongoDB (sans suppression physique).
export async function archiveMongoCompany(id) {
  const { data } = await api.delete(`/mongo/companies/${id}`);
  return data;
}

// Message d'erreur lisible pour les appels MongoDB.
export function getMongoErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    'Une erreur est survenue lors de la communication avec MongoDB.'
  );
}
