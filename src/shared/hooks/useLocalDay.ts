import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { localDayNumber } from '../../domain/catalog/spotlight';

/**
 * Today's local day number. Re-checked whenever the app comes back to the
 * foreground, so day-based content (like the Home spotlight) does not go
 * stale when the app is left open past midnight.
 */
export function useLocalDay(): number {
  const [day, setDay] = useState(() => localDayNumber(new Date()));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        // Same value → React skips the re-render.
        setDay(localDayNumber(new Date()));
      }
    });
    return () => subscription.remove();
  }, []);
  return day;
}
