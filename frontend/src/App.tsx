import { useState } from 'react'
import './App.css'

type Task = {
  id: number
  title: string
  description: string
  status: 'Pending' | 'In Progress' | 'Completed'
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1,
      title: 'Configure AWS Infrastructure',
      description: 'Set up VPC, subnets and security groups.',
      status: 'Completed',
    },
    {
      id: 2,
      title: 'Deploy Lambda Functions',
      description: 'Create serverless functions for GraphQL operations.',
      status: 'In Progress',
    },
    {
      id: 3,
      title: 'Connect PostgreSQL Database',
      description: 'Integrate the application with Amazon RDS.',
      status: 'Pending',
    },
  ])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const completed = tasks.filter((task) => task.status === 'Completed').length
  const pending = tasks.filter((task) => task.status === 'Pending').length
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length

  const addTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        status: 'Pending',
      },
    ])

    setTitle('')
    setDescription('')
  }

  const updateStatus = (id: number, status: Task['status']) => {
    setTasks(tasks.map((task) => task.id === id ? { ...task, status } : task))
  }

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id))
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

            <button type="submit" className="primary-button">+ Add Task</button>
          </form>
        </div>

        <div className="panel task-panel">
          <div className="task-heading">
            <h2>Your Tasks</h2>
            <span>{tasks.length} tasks</span>
          </div>

          {tasks.length === 0 ? (
            <p className="empty-state">No tasks yet. Create your first task.</p>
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
                      onChange={(event) => updateStatus(task.id, event.target.value as Task['status'])}
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                    <button
                      className="delete-button"
                      onClick={() => deleteTask(task.id)}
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

      <footer>Task Management System · React + TypeScript · AWS Serverless</footer>
    </main>
  )
}

export default App