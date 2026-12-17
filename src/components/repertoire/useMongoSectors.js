import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function useMongoSectors() {
  const [sectors, setSectors] = useState([]);

  useEffect(() => {
    let cancelled = false;

    api.get('/mongo/sectors')
      .then(({ data }) => {
        if (cancelled) return;

        const parents = data.filter((sector) => !sector.parent_id);

        const result = parents
          .map((parent) => ({
            name: parent.name,
            subSectors: data
              .filter((sector) => sector.parent_id === parent.id)
              .map((sector) => sector.name)
              .sort((a, b) => a.localeCompare(b, 'fr')),
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'fr'));

        setSectors(result);
      })
      .catch((error) => {
        console.error('Erreur chargement secteurs MongoDB :', error);
        if (!cancelled) setSectors([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return sectors;
}
