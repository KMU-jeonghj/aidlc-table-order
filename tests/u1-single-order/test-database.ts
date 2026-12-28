import type { Database } from 'bun:sqlite';
import { openDatabase } from '../../src/server/database.ts';
import { seedMenuItems } from '../../src/server/menu-catalog.ts';

/** 초기 메뉴가 들어 있는 새 메모리 저장소. 테스트마다 따로 만들어 서로 영향을 주지 않는다. */
export function createTestDatabase(): Database {
  const database = openDatabase(':memory:');
  seedMenuItems(database);
  return database;
}
