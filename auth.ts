import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import type { UserRole } from "@/types";
import { connectToDatabase } from "@/lib/mongodb";
import UserModel from "@/models/User";

function getAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function getRoleForEmail(email?: string | null): UserRole {
  if (!email) return "user";
  return getAdminEmails().includes(email.toLowerCase()) ? "admin" : "user";
}

export const authConfig = {
  providers: [Google],
  pages: { signIn: "/" },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 30
  },
  trustHost: true,
  // Prefer explicit AUTH_SECRET, then common env var names. In development
  // fall back to a fixed dev secret to avoid Auth.js throwing a MissingSecret
  // error when env vars are not configured locally.
  secret:
    process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? process.env.SECRET ??
    (process.env.NODE_ENV === "production" ? undefined : "dev_local_secret"),
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      if (!user.email || !account.providerAccountId) return false;

      try {
        await connectToDatabase();
      } catch (err) {
        console.error("auth.signIn: failed to connect to DB, allowing sign-in to continue:", err);
        // Allow sign in to proceed even if the DB is temporarily unreachable.
        return true;
      }

      const email = user.email.toLowerCase();
      const configuredRole = getRoleForEmail(email);

      const updated = await UserModel.findOneAndUpdate(
        { email },
        {
          $set: {
            googleId: account.providerAccountId,
            name: user.name ?? email,
            email,
            image: user.image ?? ""
          },
          $setOnInsert: { role: configuredRole }
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );

      // If the email is configured as admin but the existing record isn't an admin,
      // promote after the upsert to avoid Mongo conflicts when the same field appears
      // in both $set and $setOnInsert in the same update statement.
      if (configuredRole === "admin" && updated && (updated as any).role !== "admin") {
        try {
          await UserModel.updateOne({ email }, { $set: { role: "admin" } });
        } catch (err) {
          console.error("Failed to promote user to admin:", err);
        }
      }

      return true;
    },
    async jwt({ token }) {
      if (!token.email) return token;

      try {
        await connectToDatabase();
      } catch (err) {
        console.error("auth.jwt: failed to connect to DB, returning token without enrichment:", err);
        return token;
      }

      const dbUser = await UserModel.findOne({ email: String(token.email).toLowerCase() })
        .select("_id role googleId")
        .lean();

      if (dbUser) {
        token.id = dbUser._id.toString();
        token.role = dbUser.role;
        token.googleId = dbUser.googleId;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = String(token.id);
        session.user.role = (token.role as UserRole) ?? "user";
        session.user.googleId = token.googleId ? String(token.googleId) : undefined;
      }
      return session;
    }
  }
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
