import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { AppRole } from "@/lib/authz";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        if ("role" in user && typeof user.role === "string") {
          token.role = user.role as AppRole;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const sessionUser = session.user as typeof session.user & {
          id: string;
          role: AppRole;
        };
        sessionUser.id = token.sub ?? "";
        sessionUser.role = (token.role as AppRole | undefined) ?? "STAFF";
      }
      return session;
    },
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ username: z.string(), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { username, password } = parsedCredentials.data;
          
          const user = await prisma.adminUser.findFirst({
            where: { username, is_active: true },
          });

          if (!user) return null;

          const passwordsMatch = await bcrypt.compare(password, user.password_hash);

          if (passwordsMatch) {
            return {
              id: user.id,
              name: user.username,
              role: user.role,
            };
          }
        }

        return null;
      },
    }),
  ],
});
