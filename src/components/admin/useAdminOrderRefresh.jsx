import { useEffect, useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export function useAdminOrderRefresh(queryKey, entityName) {
  const queryClient = useQueryClient();
  const prevCountRef = useRef(0);
  const [newOrderIds, setNewOrderIds] = useState(new Set());
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchAndCheck = async () => {
      const data = await base44.entities[entityName].list('-created_date', 200);
      
      // Get current count
      const currentCount = data.length;
      const prevCount = prevCountRef.current;

      // Detect new orders
      if (prevCount > 0 && currentCount > prevCount) {
        const newCount = currentCount - prevCount;
        const vehicleType = data[0]?.vehicleType || data[0]?.vehicle_type;
        const typeLabel = vehicleType === 'bike' ? '🏍 Bike' : '🚗 Car';
        
        toast.success(`New booking received! ${typeLabel}`, {
          duration: 5000,
          description: `${newCount} new ${newCount > 1 ? 'bookings' : 'booking'} arrived`,
        });

        // Track new order IDs for highlighting
        const newIds = new Set(data.slice(0, newCount).map(o => o.id));
        setNewOrderIds(newIds);
        setUnreadCount(newCount);

        // Clear highlight after 4 seconds
        setTimeout(() => {
          setNewOrderIds(new Set());
        }, 4000);
      }

      prevCountRef.current = currentCount;
      
      // Invalidate query to trigger UI update
      queryClient.invalidateQueries({ queryKey });
    };

    // Initial fetch
    fetchAndCheck();

    // Set up 60-second auto-refresh
    const interval = setInterval(fetchAndCheck, 60000);

    return () => clearInterval(interval);
  }, [queryKey, queryClient, entityName]);

  return { newOrderIds, unreadCount };
}