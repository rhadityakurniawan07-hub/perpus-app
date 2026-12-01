import { createApp } from './app.factory';
import { PrismaClient } from '@perpus-app/prisma-client';

let cachedApp: any;
let appInitError: any = null;
let prisma: any | null = null;

export default async function handler(req: any, res: any) {
  try {
    // Normalisasi path (hilangkan query string)
    const path = (req.path || req.url || '').split('?')[0];

    // --- 1) Health check: langsung pakai PrismaClient, tidak perlu init NestJS ---
    if (path === '/api/health') {
      if (!prisma) {
        prisma = new PrismaClient();
        await prisma.$connect();
      }
      const ok = await prisma.$queryRaw`SELECT 1`;
      await prisma.$disconnect();
      res.json({ status: 'ok', database: 'connected' });
      return;
    }

    // --- 2) Simple greeting: langsung balas teks ---
    if (path === '/api/getHello') {
      res.json({ message: 'PERPUS API is running' });
      return;
    }

    // --- 3) Semua path lain: forward ke NestJS app yang sudah di-cache ---
    if (cachedApp) {
      return cachedApp(req, res);
    }

    if (appInitError) {
      // Jika init gagal kemarin, kembalikan error yang sudah dibuat sebelumnya
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          statusCode: 500,
          message: 'FUNCTION_INVOCATION_FAILED',
          error: 'Internal Server Error',
          detail: appInitError instanceof Error ? appInitError.message : String(appInitError),
        })
      );
      return;
    }

    // Inisialisasi app NestJS sekali saja
    try {
      const app = await createApp();
      await app.init();
      cachedApp = app.getHttpAdapter().getInstance();
    } catch (initError) {
      appInitError = initError;
      throw initError;
    }

    // Coba forward request ke adapter Express NestJS
    return cachedApp(req, res);
  } catch (error) {
    // Tangani semua error ke sini agar Vercel tidak FLAG FUNCTION_INVOCATION_FAILED
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        statusCode: 500,
        message: 'FUNCTION_INVOCATION_FAILED',
        error: 'Internal Server Error',
        detail: error instanceof Error ? error.message : String(error),
      })
    );
  }
}