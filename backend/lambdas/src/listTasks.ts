import { Pool } from 'pg'

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: true }
    : false,
})

export const handler = async () => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, status, created_at, updated_at
       FROM tasks
       ORDER BY created_at DESC`
    )

    return {
      tasks: result.rows,
    }
  } catch (error) {
    console.error('Error fetching tasks:', error)
    throw new Error('Failed to fetch tasks')
  }
}