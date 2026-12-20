import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

let airportsData = null;

function getAirports() {
  if (!airportsData) {
    try {
      const filePath = path.join(process.cwd(), 'src/lib/data/airports.json');
      const fileData = fs.readFileSync(filePath, 'utf8');
      airportsData = JSON.parse(fileData);
    } catch (e) {
      console.error("Failed to load airports.json:", e);
      airportsData = [];
    }
  }
  return airportsData;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q')?.toLowerCase() || '';

  if (!query || query.length < 2) {
    return NextResponse.json([]);
  }

  const airports = getAirports();
  
  // Find top 10 matches
  const results = [];
  for (let i = 0; i < airports.length; i++) {
    const apt = airports[i];
    if (
      (apt.city && apt.city.toLowerCase().includes(query)) ||
      (apt.code && apt.code.toLowerCase().includes(query)) ||
      (apt.name && apt.name.toLowerCase().includes(query)) ||
      (apt.country && apt.country.toLowerCase().includes(query))
    ) {
      results.push(apt);
      if (results.length >= 10) break;
    }
  }

  return NextResponse.json(results);
}
