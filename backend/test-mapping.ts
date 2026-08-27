import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import { PlotDetectionService } from './src/cad-conversion/plot-detection.service';

async function main() {
  const p = new PrismaClient();
  const c = await p.cadConversion.findFirst({ orderBy: { id: 'desc' } });
  if (!c || !c.svgFilePath) {
    console.log('No CAD conversion or SVG file path found.');
    return;
  }
  const svg = fs.readFileSync(c.svgFilePath, 'utf8');
  const svc = new PlotDetectionService();
  const res = svc.autoAssignTextToPlotRegions(svg);
  console.log('Assignments:', res.assignments);
}
main();
