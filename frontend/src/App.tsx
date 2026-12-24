import { useState, type FormEvent } from 'react'
import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'
import './App.css'

type Task = {
  id: string
  title: string
  description: string | null
  status: 'Pending' | 'In Progress' | 'Completed'
}

const LIST_TASKS = gql`
  query ListTasks {
    listTasks {
      id
      title
      description
      status
    }
  }
`

const CREATE_TASK = gql`
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      id
      title
      description
      status
    }
  }
`

const UPDATE_TASK = gql`
  mutation UpdateTask($id: ID!, $input: UpdateTaskInput!) {
    updateTask(id: $id, input: $input) {
      id
      title
      description
      status
    }
  }
`

const DELETE_TASK = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id) {
      id
    }
  }
`

function App() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const { data, loading, error } = useQuery<{ listTasks: Task[] }>(
    LIST_TASKS
  )

  const [createTask, { loading: creating }] = useMutation(CREATE_TASK, {
    refetchQueries: [{ query: LIST_TASKS }],
    awaitRefetchQueries: true,
  })

  const [updateTask] = useMutation(UPDATE_TASK, {
    refetchQueries: [{ query: LIST_TASKS }],
    awaitRefetchQueries: true,
  })

  const [deleteTask] = useMutation(DELETE_TASK, {
    refetchQueries: [{ query: LIST_TASKS }],
    awaitRefetchQueries: true,
  })

  const tasks = data?.listTasks ?? []

  const completed = tasks.filter((task) => task.status === 'Completed').length
  const pending = tasks.filter((task) => task.status === 'Pending').length
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length

  const addTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!title.trim()) return

    try {
      await createTask({
        variables: {
          input: {
            title: title.trim(),
            description: description.trim() || null,
            status: 'Pending',
          },
        },
      })

      setTitle('')
      setDescription('')
    } catch (err) {
      console.error('Failed to create task:', err)
    }
  }

  const updateStatus = async (id: string, status: Task['status']) => {
    try {
      await updateTask({
        variables: {
          id,
          input: { status },
        },
      })
    } catch (err) {
      console.error('Failed to update task:', err)
    }
  }

  const removeTask = async (id: string) => {
    try {
      await deleteTask({
        variables: { id },
      })
    } catch (err) {
      console.error('Failed to delete task:', err)
    }
  }

  return (
    <main className="app-container">
      <header className="header">
        <div>
          <p className="eyebrow">SERVERLESS PROJECT</p>
          <h1>Task Management</h1>
          <p className="subtitle">Manage your tasks from one dashboard.</p>
        </div>
        <div className="header-badge">AWS CLOUD</div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span>Total Tasks</span>
          <strong>{tasks.length}</strong>
        </div>
        <div className="stat-card">
          <span>Pending</span>
          <strong>{pending}</strong>
        </div>
        <div className="stat-card">
          <span>In Progress</span>
          <strong>{inProgress}</strong>
        </div>
        <div className="stat-card">
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel">
          <h2>Create New Task</h2>
          <form onSubmit={addTask} className="task-form">
            <label htmlFor="title">Task title</label>
            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter task title"
              required
            />

            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter task description"
              rows={4}
            />

            <button
              type="submit"
              className="primary-button"
              disabled={creating}
            >
              {creating ? 'Adding...' : '+ Add Task'}
            </button>
          </form>
        </div>

        <div className="panel task-panel">
          <div className="task-heading">
            <h2>Your Tasks</h2>
            <span>{tasks.length} tasks</span>
          </div>

          {loading ? (
            <p className="empty-state">Loading tasks...</p>
          ) : error ? (
            <p className="empty-state">
              Unable to load tasks. Check the GraphQL backend.
            </p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">
              No tasks yet. Create your first task.
            </p>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <article className="task-item" key={task.id}>
                  <div className="task-details">
                    <h3>{task.title}</h3>
                    <p>{task.description || 'No description provided.'}</p>
                    <span className={`status ${task.status.toLowerCase().replace(' ', '-')}`}>
                      {task.status}
                    </span>
                  </div>

                  <div className="task-actions">
                    <select
                      aria-label={`Update status for ${task.title}`}
                      value={task.status}
                      onChange={(event) =>
                        updateStatus(task.id, event.target.value as Task['status'])
                      }
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <button
                      className="delete-button"
                      onClick={() => removeTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer>
        Task Management System · React + Apollo GraphQL · PostgreSQL
      </footer>
    </main>
  )
}

export default App
