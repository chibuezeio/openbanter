import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { isAdminEmail } from "@/lib/admin";

const providers: Provider[] = [
  Credentials({
    name: "credentials",
    credentials: {
      login: { label: "Email or username", type: "text" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const login = String(credentials?.login ?? "").trim().toLowerCase();
      const password = String(credentials?.password ?? "");
      if (!login || !password) return null;

      await connectDB();
      const user = await User.findOne({
        $or: [{ email: login }, { username: login }],
      });
      if (!user?.passwordHash) return null;

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return null;

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image,
        username: user.username,
      };
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      if (!user.email) return false;

      await connectDB();
      const existing = await User.findOne({ email: user.email.toLowerCase() });
      if (existing) {
        user.id = existing._id.toString();
        (user as { username?: string }).username = existing.username;
        return true;
      }

      const base =
        user.email.split("@")[0]?.replace(/[^a-z0-9]/gi, "").toLowerCase() ||
        "player";
      let username = base;
      let n = 0;
      while (await User.findOne({ username })) {
        n += 1;
        username = `${base}${n}`;
      }

      const created = await User.create({
        name: user.name || username,
        email: user.email.toLowerCase(),
        username,
        image: user.image,
      });
      user.id = created._id.toString();
      (user as { username?: string }).username = created.username;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username =
          (user as { username?: string }).username ||
          user.email?.split("@")[0] ||
          "player";
        token.email = user.email ?? token.email;
      }
      token.isAdmin = isAdminEmail(
        typeof token.email === "string" ? token.email : null
      );
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.username = String(token.username ?? "");
        session.user.isAdmin = Boolean(token.isAdmin);
      }
      return session;
    },
  },
});
