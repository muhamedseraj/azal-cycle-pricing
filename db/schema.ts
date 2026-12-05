import { integer, sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core';
export const usageDaily = sqliteTable('usage_daily', {
  day: text('day').notNull(),
  event: text('event').notNull(),
  source: text('source').notNull(),
  count: integer('count').notNull().default(0)
}, table => [primaryKey({ columns: [table.day, table.event, table.source] })]);
