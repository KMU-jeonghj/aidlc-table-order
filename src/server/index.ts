import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createApp } from './app.ts';
import { openDatabase } from './database.ts';
import { seedMenuItems } from './menu-catalog.ts';

// 로그인이 없으므로 이 컴퓨터에서만 접속할 수 있게 한다.
const HOST = '127.0.0.1';
const PROJECT_ROOT = resolve(import.meta.dir, '../..');

function startServer(): void {
  const port = readPort(process.env.PORT);
  const databasePath = resolve(
    PROJECT_ROOT,
    process.env.DATABASE_PATH ?? 'data/table-order.sqlite',
  );
  const database = openDatabase(databasePath);
  seedMenuItems(database);

  const clientDirectory = join(PROJECT_ROOT, 'dist');
  const hasClient = existsSync(join(clientDirectory, 'index.html'));
  const app = createApp({ database, clientDirectory: hasClient ? clientDirectory : undefined });

  app.listen(port, HOST, (error) => {
    if (error) {
      exitWithReason(error);
    }
    console.log(`서버를 시작했습니다: http://localhost:${port}`);
    if (!hasClient) {
      console.log(
        '빌드된 화면이 없어 API만 제공합니다. 화면을 함께 열려면 bun run build를 실행하세요.',
      );
    }
  });
}

function readPort(value = '3000'): number {
  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error(`PORT는 1부터 65535 사이의 정수여야 합니다. 받은 값: ${value}`);
  }
  return port;
}

function exitWithReason(error: unknown): never {
  console.error('서버를 시작하지 못했습니다.', error);
  process.exit(1);
}

try {
  startServer();
} catch (error) {
  exitWithReason(error);
}
