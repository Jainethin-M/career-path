import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/types";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      googleId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    googleId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    googleId?: string;
  }
}
