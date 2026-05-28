import fs from 'fs';
import path from 'path';
import { hashSync, compareSync } from 'bcryptjs';

const dataDir = path.join(process.cwd(), 'data');
const usersFile = path.join(dataDir, 'users.json');
const mediaFile = path.join(dataDir, 'media.json');
const linksFile = path.join(dataDir, 'links.json');

// Garantir que o diretório de dados existe
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

interface User {
  id: number;
  username: string;
  passwordHash: string;
  email: string | null;
  name: string | null;
  role: 'admin' | 'user';
  createdAt: Date;
}

interface Media {
  id: number;
  userId: number;
  filename: string;
  originalName: string;
  fileType: 'image' | 'video';
  mimeType: string;
  fileSize: number;
  storageKey: string;
  storageUrl: string;
  createdAt: string;
}

interface SharingLink {
  id: number;
  mediaId: number;
  token: string;
  expiresAt?: string;
  accessCount: number;
  createdAt: string;
}

// Funções auxiliares
function ensureFile(filePath: string, defaultData: any) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
}

function readJSON(filePath: string): any {
  ensureFile(filePath, []);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeJSON(filePath: string, data: any) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ==================== USERS ====================

function normalizeUser(user: any): any {
  return {
    ...user,
    email: user.email || null,
    name: user.name || null,
    createdAt: new Date(user.createdAt),
  };
}

export function initializeUsers() {
  ensureFile(usersFile, []);
  const users = readJSON(usersFile);
  
  // Criar admin padrão se não existir
  if (!users.find((u: User) => u.username === 'admin')) {
    const adminUser: User = {
      id: 1,
      username: 'admin',
      passwordHash: hashSync('admin', 10),
      email: null,
      name: 'Administrator',
      role: 'admin',
      createdAt: new Date(),
    };
    users.push(adminUser);
    writeJSON(usersFile, users);
    console.log('[Storage] Default admin user created (admin/admin)');
  }
}

export function getUserByUsername(username: string): User | null {
  const users = readJSON(usersFile);
  const user = users.find((u: User) => u.username === username);
  return user ? normalizeUser(user) : null;
}

export function getUserById(id: number): User | null {
  const users = readJSON(usersFile);
  const user = users.find((u: User) => u.id === id);
  return user ? normalizeUser(user) : null;
}

export function authenticateUser(username: string, password: string): User | null {
  const user = getUserByUsername(username);
  if (!user) return null;
  
  if (!compareSync(password, user.passwordHash)) return null;
  
  return user;
}

// ==================== MEDIA ====================

export function createMedia(media: Omit<Media, 'id' | 'createdAt'>): Media {
  const allMedia = readJSON(mediaFile);
  const id = allMedia.length > 0 ? Math.max(...allMedia.map((m: Media) => m.id)) + 1 : 1;
  
  const newMedia: Media = {
    ...media,
    id,
    createdAt: new Date().toISOString(),
  };
  
  allMedia.push(newMedia);
  writeJSON(mediaFile, allMedia);
  
  return newMedia;
}

export function getMediaById(id: number): Media | null {
  const media = readJSON(mediaFile);
  return media.find((m: Media) => m.id === id) || null;
}

export function getMediaByFilename(filename: string): Media | null {
  const media = readJSON(mediaFile);
  return media.find((m: Media) => m.filename === filename) || null;
}

export function getUserMedia(userId: number): Media[] {
  const allMedia = readJSON(mediaFile);
  return allMedia.filter((m: Media) => m.userId === userId).sort((a: Media, b: Media) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function deleteMedia(id: number): boolean {
  const allMedia = readJSON(mediaFile);
  const index = allMedia.findIndex((m: Media) => m.id === id);
  
  if (index === -1) return false;
  
  allMedia.splice(index, 1);
  writeJSON(mediaFile, allMedia);
  
  return true;
}

// ==================== SHARING LINKS ====================

export function createSharingLink(link: Omit<SharingLink, 'id' | 'createdAt'>): SharingLink {
  const allLinks = readJSON(linksFile);
  const id = allLinks.length > 0 ? Math.max(...allLinks.map((l: SharingLink) => l.id)) + 1 : 1;
  
  const newLink: SharingLink = {
    ...link,
    id,
    createdAt: new Date().toISOString(),
  };
  
  allLinks.push(newLink);
  writeJSON(linksFile, allLinks);
  
  return newLink;
}

export function getSharingLinkByToken(token: string): SharingLink | null {
  const allLinks = readJSON(linksFile);
  const link = allLinks.find((l: SharingLink) => l.token === token) || null;
  
  if (link && link.expiresAt && new Date() > new Date(link.expiresAt)) {
    return null; // Link expirado
  }
  
  return link;
}

export function incrementLinkAccessCount(token: string): void {
  const allLinks = readJSON(linksFile);
  const link = allLinks.find((l: SharingLink) => l.token === token);
  
  if (link) {
    link.accessCount += 1;
    writeJSON(linksFile, allLinks);
  }
}

export function getUserSharingLinks(userId: number): SharingLink[] {
  const allLinks = readJSON(linksFile);
  const allMedia = readJSON(mediaFile);
  
  return allLinks.filter((l: SharingLink) => {
    const media = allMedia.find((m: Media) => m.id === l.mediaId);
    return media && media.userId === userId;
  });
}

export function deleteSharingLink(id: number): boolean {
  const allLinks = readJSON(linksFile);
  const index = allLinks.findIndex((l: SharingLink) => l.id === id);
  
  if (index === -1) return false;
  
  allLinks.splice(index, 1);
  writeJSON(linksFile, allLinks);
  
  return true;
}

// ==================== USER UPDATES ====================

export function updateUserPassword(userId: number, newPassword: string): void {
  const users = readJSON(usersFile);
  const userIndex = users.findIndex((u: User) => u.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }
  
  users[userIndex].passwordHash = hashSync(newPassword, 10);
  writeJSON(usersFile, users);
}

export function updateUsername(userId: number, newUsername: string): void {
  const users = readJSON(usersFile);
  const userIndex = users.findIndex((u: User) => u.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }
  
  users[userIndex].username = newUsername;
  writeJSON(usersFile, users);
}

// ==================== STATS ====================

export function getMediaStats(userId: number) {
  const userMedia = getUserMedia(userId);
  
  return {
    totalFiles: userMedia.length,
    totalSize: userMedia.reduce((sum, m) => sum + m.fileSize, 0),
    imageCount: userMedia.filter(m => m.fileType === 'image').length,
    videoCount: userMedia.filter(m => m.fileType === 'video').length,
    recentMedia: userMedia.slice(0, 5),
  };
}
