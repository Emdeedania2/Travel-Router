const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const nigerianAirports = [
  { code: 'LOS', name: 'Murtala Muhammed International Airport', city: 'Lagos', country: 'Nigeria' },
  { code: 'ABV', name: 'Nnamdi Azikiwe International Airport', city: 'Abuja', country: 'Nigeria' },
  { code: 'PHC', name: 'Port Harcourt International Airport', city: 'Port Harcourt', country: 'Nigeria' },
  { code: 'ENU', name: 'Akanu Ibiam International Airport', city: 'Enugu', country: 'Nigeria' },
  { code: 'KAN', name: 'Mallam Aminu Kano International Airport', city: 'Kano', country: 'Nigeria' },
  { code: 'IBN', name: 'Ibadan Airport', city: 'Ibadan', country: 'Nigeria' },
  { code: 'QOW', name: 'Sam Mbakwe International Airport', city: 'Owerri', country: 'Nigeria' },
  { code: 'BEN', name: 'Benin Airport', city: 'Benin City', country: 'Nigeria' },
  { code: 'WAR', name: 'Warri Airport', city: 'Warri', country: 'Nigeria' },
    { code: 'YOL', name: 'Yakubu Gowon Airport', city: 'Jos', country: 'Nigeria' },
    { code: 'MIU', name: 'Maiduguri International Airport', city: 'Maiduguri', country: 'Nigeria' },
    
];

async function main() {
  for (const airport of nigerianAirports) {
    await prisma.airport.upsert({
      where: { code: airport.code },
      update: airport,
      create: airport,
    });
  }
  console.log('Airports seeded.');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());