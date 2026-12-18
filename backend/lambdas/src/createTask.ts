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
    input: {
      title: string
      description?: string
      status?: string
    }
  }
}) => {
  try {
    const { title, description, status } = event.arguments.input

    const result = await pool.query(
      `INSERT INTO tasks (title, description, status)
       VALUES ($1, $2, $3)
       RETURNING id, title, description, status, created_at, updated_at`,
      [title, description || null, status || 'Pending']
    )

    return result.rows[0]

  } catch (error) {
    console.error('Error creating task:', error)
    throw new Error('Failed to create task')
  }
}