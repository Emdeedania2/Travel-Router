'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FaUmbrellaBeach } from 'react-icons/fa';

export default function VacationButton() {
  const { data: session } = useSession();
  const router = useRouter();

  const handleVacationClick = () => {
    // Temporarily disabled Pro Gate for UI review
    router.push('/vacations');
  };

  return (
    <button
      onClick={handleVacationClick}
      className="absolute -top-12 right-4 md:right-0 flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#FB982B] to-[#FC952A] hover:from-[#e88825] hover:to-[#e88825] text-white font-semibold rounded-full shadow-[0_0_15px_rgba(251,152,43,0.5)] hover:shadow-[0_0_25px_rgba(251,152,43,0.8)] backdrop-blur-md transition-all duration-300 z-20 group border border-white/20"
    >
      <FaUmbrellaBeach className="text-lg group-hover:scale-110 group-hover:-rotate-12 transition-transform" />
      <span>Vacations</span>
      
      {/* Pro Badge Indicator */}
      <span className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-yellow-200">
        PRO
      </span>
    </button>
  );
}
