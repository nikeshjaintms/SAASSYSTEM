import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { CadConversionService } from './src/cad-conversion/cad-conversion.service';
import { ConversionPipelineService } from './src/cad-conversion/conversion-pipeline.service';
import { PrismaService } from './src/prisma/prisma.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const cadConversionService = app.get(CadConversionService);
  const conversionPipeline = app.get(ConversionPipelineService);
  const prisma = app.get(PrismaService);

  // Find project 7
  const project = await prisma.cadProject.findUnique({ where: { id: 7 } });
  if (!project) {
    console.log('No project found');
    await app.close();
    return;
  }
  console.log('Using Project ID: ' + project.id);

  // Create conversion record
  const conversion = await cadConversionService.create({
    originalFileName: 'LAYOUT.dwg',
    originalFilePath: 'C:\\\\Users\\\\Techomax Solution\\\\Downloads\\\\LAYOUT.dwg',
    fileSize: 64859,
    status: 'PENDING',
    projectId: project.id
  }, { id: 1 } as any);
  console.log('Created Conversion ID: ' + conversion.id);

  // Run pipeline
  await conversionPipeline.runPipeline(conversion.id, 'C:\\\\Users\\\\Techomax Solution\\\\Downloads\\\\LAYOUT.dwg', 'LAYOUT.dwg');

  // Check plots
  const plots = await prisma.projectPlot.findMany({
    where: { conversionId: conversion.id }
  });
  console.log('Found ' + plots.length + ' plots generated!');

  if (plots.length > 0) {
    console.log('First 5 plots:');
    console.log(plots.slice(0, 5).map(p => ({ id: p.id, num: p.plotNumber, cadId: p.cadRegionId })));
  }

  await app.close();
}

bootstrap().catch(console.error);
