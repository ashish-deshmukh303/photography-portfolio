import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const authOptions = {
  trustHost: true,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim()?.toLowerCase();
        const password = credentials?.password;
        const adminEmail = process.env.ADMIN_EMAIL?.trim()?.toLowerCase();
        const hashed = process.env.ADMIN_PASSWORD;

        if (!email || !password || !adminEmail || !hashed) return null;
        if (email !== adminEmail) return null;

        // ADMIN_PASSWORD may be a bcrypt hash ($2a$/...) or plain text (local dev).
        const looksLikeBcrypt = /^\$2[aby]\$\d{2}\$/.test(hashed);
        const ok = looksLikeBcrypt
          ? await bcrypt.compare(password, hashed)
          : password === hashed;
        if (!ok) return null;

        return {
          id: "admin",
          email: adminEmail,
          role: "admin",
        };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.email = token.email;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
