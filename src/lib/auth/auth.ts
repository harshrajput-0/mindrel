import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "@/lib/db/prisma"; // your prisma client instance
import { deleteOwnerData } from "@/lib/db/delete-owner-data";
import {
  EXPIRES_IN,
  UPDATE_AGE,
  COOKIE_MAX_AGE,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
} from "../constants";
import { sendResetPasswordEmail, sendVerifyEmail } from "@/lib/email";

export const auth = betterAuth({
  appName: "Mindrel",

  // Database
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "sqlite", ...etc
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    maxPasswordLength: MAX_PASSWORD_LENGTH,
    autoSignIn: true, // Signin after signup
    requireEmailVerification: true, // blocks sign-in/email until the link is clicked
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail(user.email, url);
    },
  },

  emailVerification: {
    sendOnSignUp: true, // fire automatically right after signUp.email
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerifyEmail(user.email, url);
    },
  },

  user: {
    deleteUser: {
      enabled: true, // without this, authClient.deleteUser() always answers "not found"
      // Runs just before Better Auth deletes the user. If it throws, nothing is deleted.
      beforeDelete: async (user) => {
        await deleteOwnerData(user.id);
      },
    },
  },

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
