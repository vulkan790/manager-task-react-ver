import { useState, useEffect } from 'react';
import './App.css';

/**
 * Компонент для отдельной задачи
 * @param {string} text - Текст задачи
 * @param {function} onDelete - Функция для удаления задачи
 * @returns {JSX.Element} - Элемент задачи
 */

function TaskItem({ text, onDelete }) {
  return (
    <div className='task-item'>
      <span>{text}</span>
      <button onClick={onDelete} className='delete-btn'>Удалить</button>
    </div>
  );
}

/**
 * Компонент для списка задач
 * @param {Array} tasks - Массив задач
 * @param {function} onDeleteTask - Функция для удаления задачи по ID
 * @returns {JSX.Element} - Элемент списка задач
 */

function TaskList({ tasks, onDeleteTask }) {
  return (
    <div className="task-list">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          text={task.text}
          onDelete={() => onDeleteTask(task.id)}
        />
      ))}
    </div>
  );
}

/**
 * Компонент для формы добавления задачи
 * @param {function} onAddTask - Функция для добавления новой задачи
 * @returns {JSX.Element} - Элемент формы
 */

function AddTaskForm({ onAddTask }) {
  const [newTask, setNewTask] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (newTask.trim())
    {
      onAddTask(newTask.trim())
      setNewTask('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="add-task-form">
      <input
        type="text"
        value={newTask}
        onChange={(e) => setNewTask(e.target.value)}
        placeholder="Введите новую задачу"
        className="task-input"
      />
      <button type="submit" className="add-btn">Добавить</button>
    </form>
  );
}

/**
 * Корневой компонент с управлением состоянием задач
 * @returns {JSX.Element} - Корневой элемент приложения
 */

function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try
    {
      setLoading(true)
      const responce = await fetch("http://localhost:8001/tasks")
      if (!responce.ok)
        throw new Error("Ошибка загрузки")
      const data = await responce.json()
      setTasks(data)
      setError(null)
    }
    catch (e)
    {
      setError("Не удалось загрузить задачи")
      console.error("Не удалось загрузить задачи: ", e)
    }
    finally
    {
      setLoading(false)
    }
  }

  const handleAddTask = async (taskText) => {
    try
    {
      const responce = await fetch("http://localhost:8001/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text: taskText })
      })
      if (!responce.ok)
        throw new Error("Ошибка добавления")
      const newTask = await responce.json()
      setTasks([...tasks, newTask])
    }
    catch (e)
    {
      console.error("Не удалось добавить задачу: ", e)
      alert("Не удалось добавить задачу, попробуйте позже")
    }
  }

  const handleDeleteTask = async (taskId) => {
    try
    {
      const responce = await fetch(`http://localhost:8001/tasks/${taskId}`, {
        method: "DELETE"
      })
      if (!responce.ok)
        throw new Error("Ошибка удаления")
      setTasks(tasks.filter(task => task.id !== taskId))
    }
    catch (e)
    {
      console.error("Не удалось удалить задачу: ", e)
      alert("Не удалось удалить задачу, попробуйте позже")
    }
  }

  return (
    <div className="app">
      <h1>Менеджер задач</h1>
      
      {/* Форма добавления новой задачи */}
      <AddTaskForm onAddTask={handleAddTask} />
      
      {/* Список задач */}
      <TaskList tasks={tasks} onDeleteTask={handleDeleteTask} />
      
      {/* Отображение количества задач */}
      <div className="task-counter">
        Всего задач: {tasks.length}
      </div>
    </div>
  );
}

export default App;
