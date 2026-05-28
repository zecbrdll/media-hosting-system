import type { Express, Request, Response } from "express";
import { z } from "zod";
import { authenticateUser, createSessionToken, setSessionCookie } from "../auth";

export function registerOAuthRoutes(app: Express) {
  // Login endpoint para autenticação local
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = z.object({
        username: z.string().min(1),
        password: z.string().min(1),
      }).parse(req.body);

      const user = await authenticateUser(username, password);
      
      if (!user) {
        res.status(401).json({ error: "Invalid username or password" });
        return;
      }

      const token = await createSessionToken({
        userId: user.id,
        username: user.username,
      });

      setSessionCookie(res, token, req.protocol === "https");

      res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("[Auth] Login failed:", error);
      res.status(400).json({ error: "Login failed" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    res.clearCookie("session", {
      httpOnly: true,
      secure: req.protocol === "https",
      sameSite: "strict",
      path: "/",
    });

    res.json({ success: true });
  });
}
