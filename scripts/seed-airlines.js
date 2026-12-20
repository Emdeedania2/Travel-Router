require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const airlines = [
  { code: 'P4', name: 'Air Peace' },
  { code: 'AJ', name: 'Aero Contractors' },
  { code: '9J', name: 'Dana Air' },
  { code: 'Q9', name: 'Azman Air' },
  { code: 'R4', name: 'Arik Air' },
];

async function main() {
  console.log('Seeding airlines...');
  for (const airline of airlines) {
    await prisma.airline.upsert({
      where: { code: airline.code },
      update: airline,
      create: airline,
    });
    console.log(`Added: ${airline.name}`);
  }
  console.log('Airlines seeded successfully.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error('Error seeding airlines:', e);
  process.exit(1);
});