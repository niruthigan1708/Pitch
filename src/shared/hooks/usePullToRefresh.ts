import { useCallback, useRef, useState } from 'react';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * Props for a RefreshControl that runs `refresh` and spins until it settles.
 * Spread them onto <RefreshControl />. The spinner only shows for a pull,
 * not for loads the screen starts itself.
 */
export function usePullToRefresh(refresh: () => Promise<unknown>) {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  // The latest refresh, so onRefresh stays the same between renders.
  const latest = useRef(refresh);
  latest.current = refresh;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await latest.current();
    } finally {
      setRefreshing(false);
    }
  }, []);

  return {
    refreshing,
    onRefresh,
    colors: [theme.colors.primary],
    tintColor: theme.colors.primary,
    progressBackgroundColor: theme.colors.surface,
  };
}
