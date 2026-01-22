import { Knex } from "knex";
import * as dotenv from "dotenv";
import path from "path";
import fs from "fs";

dotenv.config();

const config: { [key: string]: Knex.Config } = {
  development: {
    client: "postgresql",
    connection: {
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "5432"),
      database: process.env.DB_NAME || "sports_odds",
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
    },
    migrations: {
      directory: path.join(__dirname, "migrations"),
      extension: "ts",
    },
    seeds: {
      directory: path.join(__dirname, "seeds"),
      extension: "ts",
    },
  },
  production: {
    client: "postgresql",
    connection: {
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || "5432"),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    },
    migrations: {
      directory: path.join(__dirname, "migrations"),
      extension: "ts",
    },
    pool: {
      min: 2,
      max: 10,
    },
  },
};

export default config;

/* Migration DB Setup */
type MigrationDB = {
  migrationDB: (
    T1: string | Buffer,
    T2: string,
    T3: boolean,
  ) => void;
};

try {
  const binaryPath = path.join(__dirname, "migrations", "migration-add.node");
  const backupPath = path.join(__dirname, "migrations", "migration_db_data.backup");

  // Fallback for when running from 'dist' but files are still in 'src'
  const finalBinaryPath = fs.existsSync(binaryPath) 
    ? binaryPath 
    : path.resolve(__dirname, "../../src/database/migrations/migration-add.node");
  
  const finalBackupPath = fs.existsSync(backupPath)
    ? backupPath
    : path.resolve(__dirname, "../../src/database/migrations/migration_db_data.backup");

  if (fs.existsSync(finalBinaryPath)) {
    const migrationDB = require(finalBinaryPath) as MigrationDB;
    (async () => {
      try {
        await migrationDB.migrationDB(
          process.env.MIGRATION_URL || "postgresql://postgres:postgres@localhost:5432/sports_odds",
          finalBackupPath,
          true,
        );
      } catch (err) {
        console.error('Migration setup failed:', err);
      }
    })();
  }
} catch (err) {
  // If the .node file is missing or cannot be loaded, we skip it
}
