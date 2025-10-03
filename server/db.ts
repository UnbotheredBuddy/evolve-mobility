import { config } from 'dotenv';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
// import './replitAuth';

neonConfig.webSocketConstructor = ws;

config();

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle({ client: pool, schema });

  // // Load environment variables FIRST, before anything else
  // import { config } from 'dotenv';
  // config();  // This reads .env and populates process.env

  // // Now import everything else – this ensures env vars are available
  // import { Pool, neonConfig } from '@neondatabase/serverless';
  // import { drizzle } from 'drizzle-orm/neon-serverless';
  // import ws from 'ws';
  // import * as schema from '@shared/schema';
  // import './replitAuth';  // Or wherever replitAuth.ts is imported – move this after config()

  // // Debug log: Add this temporarily to confirm loading (remove later)
  // console.log('Loaded env vars:');
  // console.log('- DATABASE_URL:', !!process.env.DATABASE_URL ? 'SET' : 'MISSING');
  // console.log('- REPLIT_DOMAINS:', process.env.REPLIT_DOMAINS || 'MISSING');

  // neonConfig.webSocketConstructor = ws;

  // if (!process.env.DATABASE_URL) {
  //   throw new Error('DATABASE_URL must be set. Did you forget to provision a database?');
  // }

  // if (!process.env.REPLIT_DOMAINS) {
  //   throw new Error('Environment variable REPLIT_DOMAINS not provided');  // This is line 12? Move your check here if needed, but it should pass now
  // }

  // export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  // export const db = drizzle({ client: pool, schema });

  // // Rest of your server code (e.g., app setup, listeners)
  // // ...
  