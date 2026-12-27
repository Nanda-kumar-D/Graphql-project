import { pool } from './db'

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