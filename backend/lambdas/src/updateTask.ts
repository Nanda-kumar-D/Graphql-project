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
    input: {
      title?: string
      description?: string
      status?: string
    }
  }
}) => {
  try {
    const { id, input } = event.arguments

    const fields: string[] = []
    const values: (string | number)[] = []
    let index = 1

    if (input.title !== undefined) {
      fields.push(`title = $${index++}`)
      values.push(input.title)
    }

    if (input.description !== undefined) {
      fields.push(`description = $${index++}`)
      values.push(input.description)
    }

    if (input.status !== undefined) {
      fields.push(`status = $${index++}`)
      values.push(input.status)
    }

    if (fields.length === 0) {
      throw new Error('No fields provided to update')
    }

    fields.push('updated_at = NOW()')
    values.push(id)

    const result = await pool.query(
      `UPDATE tasks SET ${fields.join(', ')}
       WHERE id = $${index}
       RETURNING id, title, description, status, created_at, updated_at`,
      values
    )

    return result.rows[0] || null

  } catch (error) {
    console.error('Error updating task:', error)
    throw new Error('Failed to update task')
  }
}