import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ username: z.string(), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { username, password } = parsedCredentials.data;
          
          const user = await prisma.adminUser.findUnique({
            where: { username, is_active: true },
          });

          if (!user) return null;

          const passwordsMatch = await bcrypt.compare(password, user.password_hash);

          if (passwordsMatch) return { id: user.id, name: user.username };
        }

        return null;
      },
    }),
  ],
});
