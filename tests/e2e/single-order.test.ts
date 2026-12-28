import { afterEach, beforeEach, expect, test } from 'bun:test';
import { existsSync, mkdtempSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { createServer, type AddressInfo } from 'node:net';
import { join, resolve } from 'node:path';
import type { MenuItem, Order } from '../../src/shared/types.ts';

const PROJECT_ROOT = resolve(import.meta.dir, '../..');
const START_TIMEOUT_MS = 20_000;

let temporaryDirectory: string;
let runningServer: Bun.Subprocess | undefined;

beforeEach(() => {
  // node_modules는 git이 무시하므로 도중에 멈춰도 저장소에 파일이 남지 않는다.
  temporaryDirectory = mkdtempSync(join(PROJECT_ROOT, 'node_modules', '.e2e-'));
});

afterEach(async () => {
  await stopServer();
  await rm(temporaryDirectory, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

function findFreePort(): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address() as AddressInfo;
      probe.close(() => resolvePort(port));
    });
  });
}

/** `bun run start`와 같은 파일을 임시 저장 파일로 켜고, 응답할 때까지 기다린다. */
async function startServer(): Promise<string> {
  const port = await findFreePort();
  const server = Bun.spawn([process.execPath, 'src/server/index.ts'], {
    cwd: PROJECT_ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_PATH: join(temporaryDirectory, 'orders.sqlite'),
    },
    stdout: 'ignore',
    stderr: 'inherit',
  });
  runningServer = server;

  const baseUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`서버가 시작하지 못하고 ${server.exitCode}로 끝났습니다.`);
    }
    const isReady = await fetch(`${baseUrl}/api/menus`).then(
      (response) => response.ok,
      () => false, // 아직 연결을 받지 않는다.
    );
    if (isReady) {
      return baseUrl;
    }
    await Bun.sleep(100);
  }
  throw new Error('서버가 제시간에 응답하지 않았습니다.');
}

async function stopServer(): Promise<void> {
  runningServer?.kill();
  await runningServer?.exited;
  runningServer = undefined;
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  expect(response.status).toBe(200);
  return (await response.json()) as T;
}

test('화면이 열리고, 주문이 관리자 목록에 보이고, 서버를 다시 켜도 남는다', async () => {
  expect(
    existsSync(join(PROJECT_ROOT, 'dist/index.html')),
    'bun run build를 먼저 실행해야 합니다.',
  ).toBe(true);
  const firstUrl = await startServer();

  // 마지막은 인코딩이 깨진 주소다. 이때도 화면이 열려야 안내 문구를 보여줄 수 있다.
  for (const pathname of ['/table/3', '/admin', '/table/%E0']) {
    const page = await fetch(`${firstUrl}${pathname}`);
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain('<div id="root">');
    const scriptPath = /<script[^>]+src="([^"]+)"/.exec(html)?.[1];
    const script = await fetch(`${firstUrl}${scriptPath}`);
    expect(script.headers.get('content-type')).toContain('javascript');
  }
  const unknownApi = await fetch(`${firstUrl}/api/unknown`);
  expect(unknownApi.status).toBe(404);
  expect(unknownApi.headers.get('content-type')).toContain('application/json');

  const menuItems = await getJson<MenuItem[]>(`${firstUrl}/api/menus`);
  expect(menuItems).toHaveLength(5);
  const kimchiStew = menuItems.find((menuItem) => menuItem.name === '김치찌개');
  const ordered = await fetch(`${firstUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tableNumber: 3,
      items: [{ menuItemId: kimchiStew?.id, quantity: 1 }],
    }),
  });
  expect(ordered.status).toBe(201);
  const orders = await getJson<Order[]>(`${firstUrl}/api/orders`);
  expect(orders).toMatchObject([
    {
      tableNumber: 3,
      items: [{ name: '김치찌개', quantity: 1 }],
      totalPrice: 8000,
      status: '접수',
    },
  ]);

  await stopServer();
  const secondUrl = await startServer();

  expect(await getJson<Order[]>(`${secondUrl}/api/orders`)).toEqual(orders);
  expect(await getJson<MenuItem[]>(`${secondUrl}/api/menus`)).toEqual(menuItems);
}, 60_000);
