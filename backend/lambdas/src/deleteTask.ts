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
      `DELETE FROM tasks
       WHERE id = $1
       RETURNING id, title, description, status, created_at, updated_at`,
      [id]
    )

    return result.rows[0] || null

  } catch (error) {
    console.error('Error deleting task:', error)
    throw new Error('Failed to delete task')
  }
}