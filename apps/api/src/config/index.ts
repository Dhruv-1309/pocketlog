import dotenv from 'dotenv';

dotenv.config();

export interface ConnectionPoolConfig {
  connectionLimit: number;
  poolTimeout: number;
  connectTimeout: number;
  statementTimeoutMs: number;
}

export interface ApiConfig {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  allowedOrigins: string[];
  allowedOriginPatterns: RegExp[];
  dbPool: ConnectionPoolConfig;
  tombstoneRetentionDays: number;
  shutdownTimeoutMs: number;
  firebase: {
    projectId: string;
    clientEmail?: string;
    privateKey?: string;
  };
  email: {
    fromAddress: string;
    resendApiKey?: string;
    sendgridApiKey?: string;
  };
}

export function buildDatabaseUrl(
  rawUrl: string,
  poolConfig: Partial<ConnectionPoolConfig> = {},
): string {
  const connectionLimit = poolConfig.connectionLimit ?? parseInt(process.env.DB_POOL_LIMIT || '10', 10);
  const poolTimeout = poolConfig.poolTimeout ?? parseInt(process.env.DB_POOL_TIMEOUT || '10', 10);
  const connectTimeout = poolConfig.connectTimeout ?? parseInt(process.env.DB_CONNECT_TIMEOUT || '10', 10);
  const statementTimeoutMs = poolConfig.statementTimeoutMs ?? parseInt(process.env.DB_STATEMENT_TIMEOUT_MS || '15000', 10);

  try {
    const url = new URL(rawUrl);
    if (!url.searchParams.has('connection_limit')) {
      url.searchParams.set('connection_limit', String(connectionLimit));
    }
    if (!url.searchParams.has('pool_timeout')) {
      url.searchParams.set('pool_timeout', String(poolTimeout));
    }
    if (!url.searchParams.has('connect_timeout')) {
      url.searchParams.set('connect_timeout', String(connectTimeout));
    }
    if (!url.searchParams.has('statement_timeout')) {
      url.searchParams.set('statement_timeout', String(statementTimeoutMs));
    }
    return url.toString();
  } catch (_err: unknown) {
    return rawUrl;
  }
}

const dbPoolConfig: ConnectionPoolConfig = {
  connectionLimit: parseInt(process.env.DB_POOL_LIMIT || '10', 10),
  poolTimeout: parseInt(process.env.DB_POOL_TIMEOUT || '10', 10),
  connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT || '10', 10),
  statementTimeoutMs: parseInt(process.env.DB_STATEMENT_TIMEOUT_MS || '15000', 10),
};

function parseAllowedOrigins(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function parseAllowedOriginPatterns(raw?: string): RegExp[] {
  if (!raw) return [];
  const patterns: RegExp[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    try {
      patterns.push(new RegExp(trimmed));
    } catch {
      // Ignore malformed regex entries rather than crashing startup
    }
  }
  return patterns;
}

const nodeEnv = process.env.NODE_ENV || 'development';
const rawDatabaseUrl =
  process.env.DATABASE_URL ||
  (nodeEnv === 'production'
    ? ''
    : 'postgresql://pocketlog:pocketlog_dev_password@127.0.0.1:5432/pocketlog_dev?schema=public');

export const config: ApiConfig = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv,
  databaseUrl: buildDatabaseUrl(rawDatabaseUrl, dbPoolConfig),
  allowedOrigins: parseAllowedOrigins(process.env.ALLOWED_ORIGINS),
  allowedOriginPatterns: parseAllowedOriginPatterns(process.env.ALLOWED_ORIGIN_PATTERNS),
  dbPool: dbPoolConfig,
  tombstoneRetentionDays: parseInt(process.env.TOMBSTONE_RETENTION_DAYS || '90', 10),
  shutdownTimeoutMs: parseInt(process.env.SHUTDOWN_TIMEOUT_MS || '10000', 10),
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || 'money-spending-tracker',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
  email: {
    fromAddress: process.env.EMAIL_FROM || 'PocketLog <digest@pocketlog.local>',
    resendApiKey: process.env.RESEND_API_KEY,
    sendgridApiKey: process.env.SENDGRID_API_KEY,
  },
};
