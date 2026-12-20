'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export function useBookings() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!session) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/bookings');
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        }
      } catch (error) {
        console.error('Failed to fetch bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [session]);

  const logBooking = async (bookingData) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData),
      });
      if (res.ok) {
        const data = await res.json();
        setBookings([data, ...bookings]);
        return data;
      }
    } catch (error) {
      console.error('Failed to log booking:', error);
    }
    return null;
  };

  return { bookings, loading, logBooking };
}