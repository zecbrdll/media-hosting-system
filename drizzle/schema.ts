import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Users table - autenticação local com usuário e senha
 * Sem integração OAuth
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: text("passwordHash").notNull(),
  email: varchar("email", { length: 320 }),
  name: text("name"),
  role: mysqlEnum("role", ["admin", "user"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Albums table - organização de mídias por categorias
 */
export const albums = mysqlTable("albums", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isPublic: boolean("isPublic").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Album = typeof albums.$inferSelect;
export type InsertAlbum = typeof albums.$inferInsert;

/**
 * Media table - armazenamento de informações de imagens e vídeos
 */
export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  albumId: int("albumId"),
  filename: varchar("filename", { length: 255 }).notNull(),
  originalName: varchar("originalName", { length: 255 }).notNull(),
  fileType: varchar("fileType", { length: 50 }).notNull(), // image, video
  mimeType: varchar("mimeType", { length: 100 }).notNull(),
  fileSize: int("fileSize").notNull(), // em bytes
  storageKey: varchar("storageKey", { length: 512 }).notNull(), // S3 key
  storageUrl: text("storageUrl").notNull(), // URL pública do S3
  thumbnailUrl: text("thumbnailUrl"), // URL da thumbnail (para vídeos)
  width: int("width"), // dimensões para imagens
  height: int("height"),
  duration: int("duration"), // duração em segundos para vídeos
  isPublic: boolean("isPublic").default(false).notNull(),
  downloadCount: int("downloadCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Media = typeof media.$inferSelect;
export type InsertMedia = typeof media.$inferInsert;

/**
 * Sharing links table - links públicos e privados para compartilhamento
 */
export const sharingLinks = mysqlTable("sharing_links", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  mediaId: int("mediaId").notNull(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  isPublic: boolean("isPublic").default(false).notNull(),
  expiresAt: timestamp("expiresAt"),
  accessCount: int("accessCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SharingLink = typeof sharingLinks.$inferSelect;
export type InsertSharingLink = typeof sharingLinks.$inferInsert;

/**
 * Activity logs table - rastreamento de ações
 */
export const activityLogs = mysqlTable("activity_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(), // upload, delete, share, etc
  resourceType: varchar("resourceType", { length: 50 }).notNull(), // media, user, album
  resourceId: int("resourceId"),
  details: text("details"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;
