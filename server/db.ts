// Arquivo db.ts - compatibilidade com storage JSON
// Todas as funções são delegadas para storage-json.ts

export { 
  getUserByUsername,
  getUserById,
  authenticateUser,
  createMedia,
  getMediaById,
  getUserMedia,
  deleteMedia,
  createSharingLink,
  getSharingLinkByToken,
  incrementLinkAccessCount,
  getUserSharingLinks,
  deleteSharingLink,
  getMediaStats,
} from './storage-json';
