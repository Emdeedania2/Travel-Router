'use client';

import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { FiInfo, FiX, FiShare2, FiExternalLink, FiMapPin, FiLayers } from 'react-icons/fi';
import BaggageInfo from './BaggageInfo.jsx';
import PriceBreakdown from './PriceBreakdown.jsx';
import DisclaimerBadge from './DisclaimerBadge.jsx';
import toast from 'react-hot-toast';

export default function ResultCard({ item }) {
  const { data: session } = useSession();
  const [showSavingsInfo, setShowSavingsInfo] = useState(false);

  const logBooking = async () => {
    if (!session) {
      toast('Sign in to track your bookings');
      return;
    }

    try {
      await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: item.origin,
          destination: item.destination,
          travelDate: item.date,
          travelTime: item.departureTime,
          class: item.class,
          provider: item.provider,
          price: item.price,
          bookingUrl: item.bookingUrl,
        }),
      });
      toast.success('Booking logged');
    } catch (error) {
      console.error('Failed to log booking:', error);
    }
  };

  const shareWhatsApp = () => {
    const text = `Flight: ${item.origin} to ${item.destination}\nDate: ${item.date}\nTime: ${item.departureTime || ''}\nPrice: ₦${(item.price || 0).toLocaleString()}\nAirline: ${item.provider || item.airlineCode}\nBook: ${item.deepLink || item.bookingUrl || ''}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const formatTime = (datetime) => {
    if (!datetime) return '--:--';
    return datetime.split('T')[1]?.substring(0, 5) || '--:--';
  };

  const formatDate = (datetime) => {
    if (!datetime) return '';
    return new Date(datetime).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const displayPrice = item.price || 0;
  const airlineDisplayName = item.provider || item.airlineName || item.airlineCode || 'Airline';
  const airlineLogo =
    item.logo && item.logo !== '/plane-icon.svg'
      ? item.logo
      : item.airlineCode
        ? `https://pics.avs.io/200/200/${item.airlineCode}.png`
        : '/plane-icon.svg';

  const currencySymbol =
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: item.currency || 'NGN',
    })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value || '₦';

  if (item.isHackerFare) {
    return (
      <article className="bg-ink-card border border-ink-primary/[0.1] rounded-2xl p-5 sm:p-6 text-ink-primary space-y-5">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-accent-400">
              <FiLayers size={14} strokeWidth={1.5} />
              <span>Combined one-way tickets</span>
            </div>
            <h3 className="text-lg font-medium text-ink-primary">
              Split-airline round trip
            </h3>
            <p className="text-sm text-ink-secondary">
              Book each leg separately for a lower combined fare.
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-medium text-ink-primary tabular-nums">
              {currencySymbol}{displayPrice.toLocaleString()}
            </p>
            <p className="text-xs text-ink-muted">Total round trip</p>
          </div>
        </div>

        <div className="divide-y divide-ink-primary/[0.08] bg-ink-bg/60 rounded-xl border border-ink-primary/[0.08]">
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-ink-muted w-16">Outbound</span>
              <div className="w-9 h-9 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
                <img
                  src={item.outboundFlight.logo || '/plane-icon.svg'}
                  alt={item.outboundFlight.airlineName || item.outboundFlight.airlineCode}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-ink-primary">
                  {item.outboundFlight.airlineName || item.outboundFlight.airlineCode}
                </p>
                <p className="text-xs font-mono text-ink-muted tabular-nums">
                  {formatDate(item.outboundFlight.departureTime)}
                </p>
              </div>
            </div>
            <a
              href={item.outboundFlight.deepLink || item.outboundFlight.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-ink-raised hover:bg-accent-500 text-ink-primary hover:text-ink-bg border border-ink-primary/[0.08] rounded-lg text-xs font-medium transition-colors duration-150"
            >
              <span>Book leg 1</span>
              <FiExternalLink size={13} strokeWidth={1.5} />
            </a>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-ink-muted w-16">Return</span>
              <div className="w-9 h-9 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
                <img
                  src={item.inboundFlight.logo || '/plane-icon.svg'}
                  alt={item.inboundFlight.airlineName || item.inboundFlight.airlineCode}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-ink-primary">
                  {item.inboundFlight.airlineName || item.inboundFlight.airlineCode}
                </p>
                <p className="text-xs font-mono text-ink-muted tabular-nums">
                  {formatDate(item.inboundFlight.departureTime)}
                </p>
              </div>
            </div>
            <a
              href={item.inboundFlight.deepLink || item.inboundFlight.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-ink-raised hover:bg-accent-500 text-ink-primary hover:text-ink-bg border border-ink-primary/[0.08] rounded-lg text-xs font-medium transition-colors duration-150"
            >
              <span>Book leg 2</span>
              <FiExternalLink size={13} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-ink-card border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-2xl p-5 sm:p-6 text-ink-primary transition-colors duration-150 space-y-5 relative">
      {item.isNearbyHack && item.nearbyInfo && (
        <div className="p-3 bg-ink-raised border border-ink-primary/[0.08] rounded-xl flex items-start gap-3">
          <FiMapPin size={16} strokeWidth={1.5} className="text-accent-400 mt-0.5 shrink-0" />
          <div className="text-xs space-y-0.5">
            <p className="font-medium text-ink-primary">
              Nearby airport option · {item.nearbyInfo.name} ({item.nearbyInfo.code})
            </p>
            <p className="text-ink-secondary">
              {item.nearbyInfo.name} is {item.nearbyInfo.distance} from your selected airport.
            </p>
          </div>
        </div>
      )}

      {/* Top Row: Airline + Price */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 shrink-0 bg-white p-1.5 rounded-xl flex items-center justify-center">
            <img
              src={airlineLogo}
              alt={airlineDisplayName}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.src = '/plane-icon.svg';
              }}
            />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <p className="font-medium text-base text-ink-primary">{airlineDisplayName}</p>
              {item.airlineCode && (
                <span className="font-mono text-xs text-ink-muted bg-ink-raised px-1.5 py-0.5 rounded border border-ink-primary/[0.08]">
                  {item.airlineCode}
                </span>
              )}
            </div>
            <p className="text-xs text-ink-muted capitalize">{item.class || 'economy'}</p>
          </div>
        </div>

        <div className="text-right space-y-1">
          <p className="text-2xl font-medium text-ink-primary tabular-nums">
            {currencySymbol}{displayPrice.toLocaleString()}
          </p>

          <PriceBreakdown price={displayPrice} currency={item.currency || 'NGN'} />

          {item.savingsAmount && (
            <div className="pt-1 relative inline-block">
              <button
                type="button"
                onClick={() => setShowSavingsInfo(!showSavingsInfo)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-positive/10 border border-positive/30 hover:bg-positive/15 text-positive text-xs font-medium rounded-md transition-colors duration-150 tabular-nums"
              >
                <span>Save {currencySymbol}{item.savingsAmount.toLocaleString()}</span>
                <FiInfo size={13} strokeWidth={1.5} />
              </button>

              {showSavingsInfo && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowSavingsInfo(false)}
                  />
                  <div className="absolute right-0 top-9 w-80 max-w-[85vw] p-5 bg-ink-card/90 backdrop-blur-xl border border-ink-primary/[0.14] rounded-2xl shadow-2xl z-50 text-left space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-sm font-medium text-positive">
                        Weekly savings breakdown
                      </h4>
                      <button
                        type="button"
                        aria-label="Close savings details"
                        onClick={() => setShowSavingsInfo(false)}
                        className="text-ink-muted hover:text-ink-primary transition-colors duration-150"
                      >
                        <FiX size={15} strokeWidth={1.5} />
                      </button>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      The 7-day average fare for {item.origin} to {item.destination} is{' '}
                      <span className="font-mono font-medium text-ink-primary tabular-nums">
                        {currencySymbol}{(item.weekAverage || 0).toLocaleString()}
                      </span>
                      .
                    </p>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      Booking {airlineDisplayName} on{' '}
                      <span className="font-mono text-ink-primary">{formatDate(item.departureTime)}</span>{' '}
                      saves{' '}
                      <span className="font-mono font-medium text-positive tabular-nums">
                        {currencySymbol}{item.savingsAmount.toLocaleString()}
                      </span>{' '}
                      compared to other days this week.
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Flight Schedule Row */}
      <div className="grid grid-cols-3 gap-4 border-y border-ink-primary/[0.08] py-4 items-center">
        <div>
          <p className="text-xs text-ink-muted">Departure</p>
          <p className="font-mono text-base font-medium text-ink-primary tabular-nums mt-0.5">
            {formatTime(item.departureTime)}
          </p>
          <p className="text-xs font-mono text-ink-secondary mt-0.5">
            {item.origin} · {formatDate(item.departureTime)}
          </p>
        </div>

        <div className="text-center">
          <p className="text-xs text-ink-muted">Duration</p>
          <p className="font-mono text-sm text-ink-primary tabular-nums mt-0.5">
            {item.duration || '--'}
          </p>
          <p className="text-xs text-ink-muted mt-0.5">
            {item.stops === 0 ? 'Direct' : `${item.stops} ${item.stops > 1 ? 'stops' : 'stop'}`}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-ink-muted">Arrival</p>
          <p className="font-mono text-base font-medium text-ink-primary tabular-nums mt-0.5">
            {formatTime(item.arrivalTime)}
          </p>
          <p className="text-xs font-mono text-ink-secondary mt-0.5">
            {item.destination} · {formatDate(item.arrivalTime)}
          </p>
        </div>
      </div>

      {item.baggage && <BaggageInfo baggage={item.baggage} />}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={item.deepLink || item.bookingUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={logBooking}
          className="flex-1 min-w-[140px] h-10 px-4 inline-flex items-center justify-center gap-2 bg-accent-500 hover:bg-accent-600 text-ink-bg font-medium rounded-[10px] text-sm active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out-expo"
        >
          <span>Book flight</span>
          <FiExternalLink size={14} strokeWidth={1.75} />
        </a>

        <button
          type="button"
          onClick={shareWhatsApp}
          className="h-10 px-4 inline-flex items-center justify-center gap-2 bg-ink-raised hover:bg-ink-hover text-ink-secondary hover:text-ink-primary border border-ink-primary/[0.08] rounded-[10px] text-sm font-medium transition-colors duration-150"
        >
          <FiShare2 size={15} strokeWidth={1.5} />
          <span>Share</span>
        </button>
      </div>

      <DisclaimerBadge />
    </article>
  );
}
