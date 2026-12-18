import { ApolloServer } from '@apollo/server'
import { startStandaloneServer } from '@apollo/server/standalone'
import { Pool } from 'pg'
import fs from 'node:fs'
import path from 'node:path'

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: true }
    : false,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

const typeDefs = fs.readFileSync(
  path.join(__dirname, '../schema.graphql'),
  'utf8'
)

const resolvers = {
  Query: {
    listTasks: async () => {
      const result = await pool.query(
        `SELECT id, title, description, status, created_at, updated_at
         FROM tasks
         ORDER BY created_at DESC`
      )
      return result.rows
    },

    getTask: async (_: unknown, { id }: { id: string }) => {
      const result = await pool.query(
        `SELECT id, title, description, status, created_at, updated_at
         FROM tasks WHERE id = $1`,
        [id]
      )
      return result.rows[0] || null
    },
  },

  Mutation: {
    createTask: async (
      _: unknown,
      { input }: {
        input: {
          title: string
          description?: string
          status?: string
        }
      }
    ) => {
      const result = await pool.query(
        `INSERT INTO tasks (title, description, status)
         VALUES ($1, $2, $3)
         RETURNING id, title, description, status, created_at, updated_at`,
        [input.title, input.description ?? null, input.status ?? 'Pending']
      )
      return result.rows[0]
    },

    updateTask: async (
      _: unknown,
      { id, input }: {
        id: string
        input: {
          title?: string
          description?: string
          status?: string
        }
      }
    ) => {
      const fields: string[] = []
      const values: (string | number | null)[] = []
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
    },

    deleteTask: async (_: unknown, { id }: { id: string }) => {
      const result = await pool.query(
        `DELETE FROM tasks
         WHERE id = $1
         RETURNING id, title, description, status, created_at, updated_at`,
        [id]
      )
      return result.rows[0] || null
    },
  },
}

const server = new ApolloServer({
  typeDefs,
  resolvers,
})

const startServer = async () => {
  try {
    const { url } = await startStandaloneServer(server, {
      listen: {
        port: Number(process.env.PORT || 4000),
        host: '0.0.0.0',
      },
    })

    console.log(`GraphQL server ready at ${url}`)
  } catch (error) {
    console.error('Failed to start GraphQL server:', error)
    await pool.end()
    process.exit(1)
  }
}

startServer()