import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "@/lib/db/prisma"; // your prisma client instance
import { EXPIRES_IN, UPDATE_AGE, COOKIE_MAX_AGE } from "../constants";

export const auth = betterAuth({
  appName: "Mindrel",

  // Database
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "sqlite", ...etc
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 40,
    autoSignIn: true, // Signin after signup
    // TODO: If implemented email verification
    // requireEmailVerification: false,
  },

  // TODO: IMPLEMENT RESET PASSWORD

  socialProviders: {
    // github: {
    //   clientId: process.env.GITHUB_CLIENT_ID as string,
    //   clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    // },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    // linkedin: {
    //   clientId: process.env.LINKEDIN_CLIENT_ID as string,
    //   clientSecret: process.env.LINKEDIN_CLIENT_SECRET as string,
    // },
  },

  session: {
    expiresIn: EXPIRES_IN,
    updateAge: UPDATE_AGE,
    cookieCache: {
      enabled: true,
      maxAge: COOKIE_MAX_AGE,
    },
  },

  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
