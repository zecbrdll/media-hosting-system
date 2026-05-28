import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { 
  authenticateUser, 
  createSessionToken, 
  setSessionCookie, 
  clearSessionCookie,
} from "./auth";
import * as storage from "./storage-json";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// ==================== AUTH ROUTER ====================

const authRouter = router({
  me: publicProcedure.query(opts => opts.ctx.user),
  
  login: publicProcedure
    .input(z.object({
      username: z.string().min(1),
      password: z.string().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const user = await authenticateUser(input.username, input.password);
      
      if (!user) {
        throw new Error("Invalid username or password");
      }

      const token = await createSessionToken({
        userId: user.id,
        username: user.username,
      });

      setSessionCookie(ctx.res, token, ctx.req.protocol === "https");

      return {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  logout: publicProcedure.mutation(({ ctx }) => {
    clearSessionCookie(ctx.res, ctx.req.protocol === "https");
    return { success: true };
  }),
});

// ==================== MEDIA ROUTER ====================

const mediaRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new Error("Not authenticated");
    return storage.getUserMedia(ctx.user.id);
  }),

  getById: publicProcedure
    .input(z.object({ mediaId: z.number() }))
    .query(async ({ input }) => {
      return storage.getMediaById(input.mediaId);
    }),

  upload: protectedProcedure
    .input(z.object({
      filename: z.string(),
      fileType: z.enum(["image", "video"]),
      mimeType: z.string(),
      data: z.string(), // base64 encoded
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");

      try {
        const buffer = Buffer.from(input.data, "base64");
        const storageKey = `media/${ctx.user.id}/${nanoid()}/${input.filename}`;
        const { url: storageUrl } = await storagePut(storageKey, buffer, input.mimeType);

        const media = storage.createMedia({
          userId: ctx.user.id,
          filename: input.filename,
          originalName: input.filename,
          fileType: input.fileType as 'image' | 'video',
          mimeType: input.mimeType,
          fileSize: buffer.length,
          storageKey,
          storageUrl,
        });

        return {
          success: true,
          media: {
            id: media.id,
            storageUrl,
            filename: input.filename,
          },
        };
      } catch (error) {
        console.error("[Media] Upload failed:", error);
        throw new Error("Failed to upload media");
      }
    }),

  delete: protectedProcedure
    .input(z.object({ mediaId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");

      const media = storage.getMediaById(input.mediaId);
      if (!media || media.userId !== ctx.user.id) {
        throw new Error("Media not found or unauthorized");
      }

      storage.deleteMedia(input.mediaId);
      return { success: true };
    }),
});

// ==================== SHARING ROUTER ====================

const sharingRouter = router({
  createLink: protectedProcedure
    .input(z.object({
      mediaId: z.number(),
      expiresIn: z.enum(["never", "30days"]).default("never"),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");

      const media = storage.getMediaById(input.mediaId);
      if (!media || media.userId !== ctx.user.id) {
        throw new Error("Media not found or unauthorized");
      }

      const token = nanoid(32);
      let expiresAt: string | undefined;

      if (input.expiresIn === "30days") {
        const date = new Date();
        date.setDate(date.getDate() + 30);
        expiresAt = date.toISOString();
      }

      storage.createSharingLink({
        mediaId: input.mediaId,
        token,
        expiresAt,
        accessCount: 0,
      });

      // Gerar URL direta do arquivo
      const shareUrl = `/files/${media.filename}`;

      return {
        success: true,
        token,
        shareUrl,
        directUrl: shareUrl,
      };
    }),

  getByToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      const link = storage.getSharingLinkByToken(input.token);
      
      if (!link) {
        throw new Error("Sharing link not found or expired");
      }

      const media = storage.getMediaById(link.mediaId);
      if (!media) {
        throw new Error("Media not found");
      }

      storage.incrementLinkAccessCount(input.token);

      return {
        media,
        link,
      };
    }),

  getUserLinks: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new Error("Not authenticated");
    return storage.getUserSharingLinks(ctx.user.id);
  }),

  deleteLink: protectedProcedure
    .input(z.object({ linkId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");

      storage.deleteSharingLink(input.linkId);
      return { success: true };
    }),
});

// ==================== DASHBOARD ROUTER ====================

const dashboardRouter = router({
  stats: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new Error("Not authenticated");
    return storage.getMediaStats(ctx.user.id);
  }),
  
  storage: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new Error("Not authenticated");
    const userMedia = storage.getUserMedia(ctx.user.id);
    const totalSize = userMedia.reduce((sum, m) => sum + m.fileSize, 0);
    const maxSize = 5 * 1024 * 1024 * 1024; // 5GB
    const percentUsed = (totalSize / maxSize) * 100;
    
    return {
      totalSize,
      maxSize,
      percentUsed: Math.min(percentUsed, 100),
      filesCount: userMedia.length,
      available: Math.max(0, maxSize - totalSize),
    };
  }),
});

// ==================== SETTINGS ROUTER ====================

const settingsRouter = router({
  changePassword: protectedProcedure
    .input(z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");
      
      const user = storage.getUserById(ctx.user.id);
      if (!user) throw new Error("User not found");
      
      // Verificar senha atual
      const isValid = await authenticateUser(user.username, input.currentPassword);
      if (!isValid) throw new Error("Current password is incorrect");
      
      // Atualizar senha
      storage.updateUserPassword(ctx.user.id, input.newPassword);
      
      return { success: true, message: "Password changed successfully" };
    }),
  
  changeUsername: protectedProcedure
    .input(z.object({
      newUsername: z.string().min(3),
      password: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");
      
      const user = storage.getUserById(ctx.user.id);
      if (!user) throw new Error("User not found");
      
      // Verificar senha
      const isValid = await authenticateUser(user.username, input.password);
      if (!isValid) throw new Error("Password is incorrect");
      
      // Verificar se novo usuário já existe
      if (storage.getUserByUsername(input.newUsername)) {
        throw new Error("Username already exists");
      }
      
      // Atualizar usuário
      storage.updateUsername(ctx.user.id, input.newUsername);
      
      return { success: true, message: "Username changed successfully" };
    }),
});

// ==================== MAIN ROUTER ====================

export const appRouter = router({
  auth: authRouter,
  media: mediaRouter,
  sharing: sharingRouter,
  dashboard: dashboardRouter,
  settings: settingsRouter,
});

export type AppRouter = typeof appRouter;
