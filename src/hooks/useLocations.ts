import { useEffect, useState } from 'react';
import { DbLocation, locationsService } from '../services/locations';

export function useLocations() {
  const [locations, setLocations] = useState<DbLocation[]>([]);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      locationsService.list().then(rows => { if (active) setLocations(rows.filter(r=>r.is_active)); })
        .catch(error => console.error('Unable to load locations', error));
    };
    refresh();
    window.addEventListener('locations-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      active = false;
      window.removeEventListener('locations-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return locations;
}
