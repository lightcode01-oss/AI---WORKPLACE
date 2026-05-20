import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/db/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: {
    strategy: "database",
  },
  callbacks: {
    async session({ session, user }) {
      // With database strategy, `user` is the DB user object
      if (session.user && user) {
        session.user.id = user.id;

        // Ensure role is CEO for any authenticated user
        await prisma.user.update({
          where: { id: user.id },
          data: { role: "CEO" },
        }).catch(() => {}); // Silently fail if already set
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
});
