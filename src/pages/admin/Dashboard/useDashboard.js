import { useState, useEffect, useCallback } from 'react';
import { fetchDashboardStatsAction } from '../../../Actions/DashboardAction';
import { fetchPendingReviewsAction } from '../../../Actions/ReviewNotificationActions';

/**
 * Custom hook to manage Admin Dashboard statistics, pending reviews count,
 * and manual refresh state.
 */
export function useDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const loadStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const [statsRes, reviewsRes] = await Promise.allSettled([
        fetchDashboardStatsAction(),
        fetchPendingReviewsAction({ limit: 100 }),
      ]);

      if (statsRes.status === 'rejected') {
        throw statsRes.reason || new Error('Failed to load dashboard statistics');
      }

      const statsData = statsRes.value || {};
      const reviewsCount =
        reviewsRes.status === 'fulfilled' ? Number(reviewsRes.value?.count || 0) : 0;

      setStats({
        ...statsData,
        pendingReviewsCount: reviewsCount,
      });
      setLastSyncedAt(new Date());
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats(false);
  }, [loadStats]);

  const refreshAll = useCallback(() => {
    loadStats(true);
  }, [loadStats]);

  return {
    stats,
    loading,
    refreshing,
    error,
    lastSyncedAt,
    refreshAll,
  };
}
