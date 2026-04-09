import { useEffect, useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export function useAdminOrderRefresh(queryKey, entityName) {
  const queryClient = useQueryClient();
  const initializedRef = useRef(false);
  const [newOrderIds, setNewOrderIds] = useState(new Set());
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Subscribe to real-time entity changes
    const unsubscribe = base44.entities[entityName].subscribe((event) => {
      // Invalidate query so the list re-fetches fresh data
      queryClient.invalidateQueries({ queryKey });

      if (event.type === 'create') {
        const vehicleType = event.data?.vehicleType || event.data?.vehicle_type;
        const typeLabel = vehicleType === 'bike' ? '🏍 Bike' : '🚗 Car';
        const customerName = event.data?.name || 'Customer';

        // Only toast after initial load to avoid noise on mount
        if (initializedRef.current) {
          toast.success(`New booking from ${customerName}! ${typeLabel}`, {
            duration: 6000,
            description: `${event.data?.comboName || 'Service'} · ${event.data?.serviceMode === 'home' ? 'Home Service' : 'Garage Drop-off'}`,
          });

          setNewOrderIds(prev => new Set([...prev, event.id]));
          setUnreadCount(c => c + 1);

          // Clear highlight after 5 seconds
          setTimeout(() => {
            setNewOrderIds(prev => {
              const next = new Set(prev);
              next.delete(event.id);
              return next;
            });
          }, 5000);
        }
      }

      if (event.type === 'update' && initializedRef.current) {
        const statusLabel = event.data?.status;
        if (statusLabel) {
          queryClient.invalidateQueries({ queryKey });
        }
      }
    });

    // Mark as initialized after first render
    const timer = setTimeout(() => { initializedRef.current = true; }, 2000);

    // Fallback poll every 2 minutes in case websocket drops
    const fallbackInterval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey });
    }, 120000);

    return () => {
      unsubscribe();
      clearTimeout(timer);
      clearInterval(fallbackInterval);
    };
  }, [entityName, queryClient]);

  return { newOrderIds, unreadCount };
}