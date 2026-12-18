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

export const handler = async (event: {
  arguments: {
    id: number
  }
}) => {
  try {
    const { id } = event.arguments

    const result = await pool.query(
      `SELECT id, title, description, status, created_at, updated_at
       FROM tasks
       WHERE id = $1`,
      [id]
    )

    return result.rows[0] || null

  } catch (error) {
    console.error('Error fetching task:', error)
    throw new Error('Failed to fetch task')
  }
}