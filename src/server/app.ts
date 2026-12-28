import type { Database } from 'bun:sqlite';
import express, { type ErrorRequestHandler, type Express } from 'express';
import { listMenuItems } from './menu-catalog.ts';
import { createOrder, InvalidOrderError, listOrders } from './order-management.ts';

interface AppOptions {
  database: Database;
  /** 빌드된 화면이 있는 폴더. 없으면 API만 제공한다. */
  clientDirectory?: string | undefined;
}

export function createApp({ database, clientDirectory }: AppOptions): Express {
  const app = express();

  app.get('/api/menus', (_request, response) => {
    response.json(listMenuItems(database));
  });

  app.post('/api/orders', express.json(), (request, response) => {
    response.status(201).json(createOrder(database, request.body));
  });

  app.get('/api/orders', (_request, response) => {
    response.json(listOrders(database));
  });

  app.use('/api', (_request, response) => {
    response.status(404).json({ message: '없는 API 주소입니다.' });
  });

  if (clientDirectory !== undefined) {
    app.use(express.static(clientDirectory));
    // 화면은 주소를 직접 읽어 고르므로 /table/3이나 /admin에도 같은 index.html을 준다.
    // 경로 매개변수를 쓰면 /table/%E0처럼 깨진 주소에서 오류가 나므로 app.use로 받는다.
    app.use((request, response, next) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        next();
        return;
      }
      response.sendFile('index.html', { root: clientDirectory });
    });
  }

  app.use(handleError);
  return app;
}

const handleError: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error instanceof InvalidOrderError) {
    response.status(400).json({ message: error.message });
    return;
  }
  if (isUnreadableBodyError(error)) {
    response.status(400).json({ message: '요청 본문을 읽을 수 없습니다. JSON으로 보내 주세요.' });
    return;
  }
  // 자세한 원인은 콘솔에만 남기고 응답에는 넣지 않는다.
  console.error('요청을 처리하지 못했습니다.', error);
  response.status(500).json({ message: '서버에 문제가 생겨 요청을 처리하지 못했습니다.' });
};

/** express.json()이 본문을 읽다가 던진 오류인지 확인한다. 이 오류에는 type과 4xx status가 있다. */
function isUnreadableBodyError(error: unknown): boolean {
  return (
    error instanceof Error &&
    'type' in error &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  );
}
