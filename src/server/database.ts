import { Database } from 'bun:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE CHECK (trim(name) <> ''),
    price INTEGER NOT NULL CHECK (price >= 1)
  ) STRICT;

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_number INTEGER NOT NULL CHECK (table_number >= 1),
    total_price INTEGER NOT NULL CHECK (total_price >= 1),
    status TEXT NOT NULL DEFAULT '접수' CHECK (status IN ('접수', '준비중', '완료')),
    ordered_at TEXT NOT NULL
  ) STRICT;

  CREATE TABLE IF NOT EXISTS order_items (
    order_id INTEGER NOT NULL REFERENCES orders (id),
    menu_item_id INTEGER NOT NULL REFERENCES menu_items (id),
    quantity INTEGER NOT NULL CHECK (quantity >= 1),
    PRIMARY KEY (order_id, menu_item_id)
  ) STRICT;
`;

/** 저장소를 열고 테이블이 없으면 만든다. 메모리 저장소는 `:memory:`로 연다. */
export function openDatabase(path: string): Database {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }
  const database = new Database(path, { create: true, strict: true });
  database.run('PRAGMA foreign_keys = ON');
  database.run(SCHEMA);
  return database;
}
