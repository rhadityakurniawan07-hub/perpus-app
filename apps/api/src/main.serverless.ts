import { createApp } from './app.factory';

let cachedApp: any;
let appInitError: any = null;

async function getHandler() {
  if (cachedApp) return cachedApp;
  if (appInitError) throw appInitError;

  try {
    const app = await createApp();
    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
    return cachedApp;
  } catch (error) {
    appInitError = error;
    throw error;
  }
}

export default async function handler(req: any, res: any) {
  try {
    const instance = await getHandler();
    return instance(req, res);
  } catch (error) {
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