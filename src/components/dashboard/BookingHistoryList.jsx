'use client';

export default function BookingHistoryList({ bookings }) {
  if (!bookings || bookings.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No bookings yet. Start planning your next trip!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking) => (
        <div
          key={booking.id}
          className="p-4 bg-white/5 backdrop-blur-md rounded-lg shadow-lg hover:shadow-xl hover:bg-white/10 transition-all border border-white/10"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="font-medium text-white">
                {booking.origin} → {booking.destination}
              </p>
              <p className="text-sm text-gray-400">
                {booking.provider} • {booking.class}
              </p>
              <p className="text-sm text-gray-400">
                {new Date(booking.travelDate).toLocaleDateString()}
                {booking.travelTime && ` at ${booking.travelTime}`}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary-600 dark:text-primary-400">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: booking.currency || 'NGN',
                }).formatToParts(0).find(part => part.type === 'currency').value}
                {booking.price.toLocaleString()}
              </p>
              <a
                href={booking.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary-500 hover:underline"
              >
                View booking
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}