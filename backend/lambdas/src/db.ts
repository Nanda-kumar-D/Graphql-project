
import { Pool } from 'pg'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  SecretsManagerClient,
  GetSecretValueCommand
} from '@aws-sdk/client-secrets-manager'

const secrets = new SecretsManagerClient({})

async function getPassword(): Promise<string> {
  const response = await secrets.send(
    new GetSecretValueCommand({
      SecretId: process.env.DB_SECRET_ARN
    })
  )

  const secret = JSON.parse(response.SecretString || '{}')

  if (typeof secret.password !== 'string') {
    throw new Error('Database password missing from secret')
  }

  return secret.password
}

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: getPassword,
  database: process.env.DB_NAME,

  ssl: {
    rejectUnauthorized: true,
    ca: readFileSync(
      join(__dirname, 'rds-ca-bundle.pem'),
      'utf8'
    )
  },

  max: 1,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000
})

pool.on('error', (error) => {
  console.error('Database connection error:', error.message)
})
