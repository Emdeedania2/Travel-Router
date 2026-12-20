require('dotenv').config({ path: '.env.local' });

const { execSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');

async function setup() {
  console.log('Setting up database...');
  
  // Push schema
  execSync('npx prisma db push', { stdio: 'inherit' });
  
  // Generate client
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  // Seed data
  const prisma = new PrismaClient();
  
  const baggageData = [
    { provider: 'LOS', providerName: 'Air Peace', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 1500 },
    { provider: 'ABV', providerName: 'Aero Contractors', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 1600 },
    { provider: 'PHC', providerName: 'Dana Air', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 1400 },
    { provider: 'NRC', providerName: 'Nigerian Railway Corporation', type: 'train', freeAllowanceKg: 25, excessFeePerKg: 500 },
  ];
  
  console.log('Seeding baggage fees...');
  for (const item of baggageData) {
    await prisma.baggageFee.upsert({
      where: { provider: item.provider },
      update: item,
      create: item,
    });
  }
  
  console.log('Setup complete!');
  await prisma.$disconnect();
}

setup().catch(console.error);