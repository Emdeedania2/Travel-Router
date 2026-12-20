
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const baggageData = [
  { provider: 'P4', providerName: 'Air Peace', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 1500 },
  { provider: 'W3', providerName: 'Arik Air', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 1600 },
  { provider: 'QI', providerName: 'Ibom Air', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 2000 },
  { provider: '9J', providerName: 'Dana Air', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 1400 },
  { provider: 'NRC', providerName: 'Nigerian Railway Corporation', type: 'train', freeAllowanceKg: 25, excessFeePerKg: 500 },
];

async function main() {
  console.log('Seeding baggage fees...');
  for (const item of baggageData) {
    await prisma.baggageFee.upsert({
      where: { provider: item.provider },
      update: item,
      create: item,
    });
    console.log(`Added: ${item.providerName}`);
  }
  console.log('Baggage fees seeded successfully.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error('Error seeding baggage fees:', e);
  process.exit(1);
});