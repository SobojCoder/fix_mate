
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin, jwt } from "better-auth/plugins";
import { adminAc, defaultAc, userAc } from "better-auth/plugins/admin/access";

const uri = process.env.BETTER_AUTH_DB_URL!;

if (!uri) {
  throw new Error("BETTER_AUTH_DB_URL is missing");
}

const client = new MongoClient(uri);

const db = client.db("FixMate");

/* Roles the admin plugin may assign. `technician` carries no admin
   permissions — it exists so an admin can promote a user to the technician
   dashboard (see /dashboard/admin/technicians). */
const technicianAc = defaultAc.newRole({ user: [], session: [] });

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
  },

  user: {
    additionalFields: {
      accountType: {
        type: ["Customer", "Technician"],
        required: true,
        defaultValue: "Customer",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      area: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  plugins: [
    admin({
      roles: {
        admin: adminAc,
        user: userAc,
        technician: technicianAc,
      },
    }),
    jwt(), 
  ],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 *60,
    }
  }
});
