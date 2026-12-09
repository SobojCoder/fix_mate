
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin } from "better-auth/plugins";

const uri = process.env.BETTER_AUTH_DB_URL!;

if (!uri) {
  throw new Error("BETTER_AUTH_DB_URL is missing");
}

const client = new MongoClient(uri);

const db = client.db("FixMate");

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
    admin(),
  ],
});
