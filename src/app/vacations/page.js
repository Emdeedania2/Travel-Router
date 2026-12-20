import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import VacationsClient from './VacationsClient';

import { VACATION_SPOTS } from './vacationData';

export default async function VacationsPage() {
  const session = await getServerSession(authOptions);

  // Server-side Pro Gate (Temporarily disabled for UI review)
  // if (!session || session.user?.plan !== 'PRO') {
  //   redirect('/settings/subscription');
  // }

  return <VacationsClient spots={VACATION_SPOTS} />;
}
