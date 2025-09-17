import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categories] = useState(["Работа", "Личное", "Учеба", "Покупки"]);
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  // Загрузка из localStorage
  useEffect(() => {
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (newTodo.trim()) {
      const newTodoItem = {
        id: Date.now(),
        text: newTodo,
        completed: false,
        category: categories[0],
        priority: priority,
        dueDate: dueDate || null,
        createdAt: new Date().toISOString(),
      };
      setTodos([...todos, newTodoItem]);
      // ИСПРАВЛЕНО: очистка поля ввода после добавления
      setNewTodo("");
      setPriority("medium");
      setDueDate("");
    }
  };

  const toggleTodo = (id) => {
    setTodos(
        todos.map((todo) =>
            todo.id === id ? { ...todo, completed: !todo.completed } : todo,
        ),
    );
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const startEdit = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = (id) => {
    setTodos(
        todos.map((todo) =>
            todo.id === id ? { ...todo, text: editText } : todo,
        ),
    );
    setEditingId(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const updateCategory = (id, category) => {
    setTodos(
        todos.map((todo) => (todo.id === id ? { ...todo, category } : todo)),
    );
  };

  const updatePriority = (id, newPriority) => {
    setTodos(
        todos.map((todo) =>
            todo.id === id ? { ...todo, priority: newPriority } : todo,
        ),
    );
  };

  // Фильтрация задач
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  // Поиск по задачам
  const searchedTodos = filteredTodos.filter((todo) =>
      todo.text.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Статистика
  const totalTodos = todos.length;
  const completedTodos = todos.filter((t) => t.completed).length;
  const activeTodos = totalTodos - completedTodos;
  const completionRate =
      totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  // Приоритеты
  const priorityIcons = {
    high: "🔴 Высокий",
    medium: "🟡 Средний",
    low: "🟢 Низкий",
  };

  return (
      <div className="app">
        <header className="header">
          <h1>SmartToDo</h1>
          <p>Умный менеджер задач</p>
        </header>

        {/* Поиск */}
        <div className="search-box">
          <input
              type="text"
              placeholder="Поиск задач..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
          />
        </div>

        {/* Добавление задачи */}
        <div className="add-todo">
          <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="Добавить новую задачу..."
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />

          <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="priority-select"
          >
            <option value="high">🔴 Высокий</option>
            <option value="medium">🟡 Средний</option>
            <option value="low">🟢 Низкий</option>
          </select>

          <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="date-input"
          />

          <button onClick={addTodo}>Добавить</button>
        </div>

        {/* Фильтры */}
        <div className="filters">
          <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
          >
            Все ({totalTodos})
          </button>
          <button
              className={filter === "active" ? "active" : ""}
              onClick={() => setFilter("active")}
          >
            Активные ({activeTodos})
          </button>
          <button
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
          >
            Выполненные ({completedTodos})
          </button>
        </div>

        {/* Список задач */}
        <div className="todos-list">
          {searchedTodos.length === 0 ? (
              <div className="empty-state">
                <p>{searchTerm ? "Задачи не найдены" : "Пока задач нет"}</p>
              </div>
          ) : (
              searchedTodos.map((todo) => (
                  <div
                      key={todo.id}
                      className={`todo-item ${todo.completed ? "completed" : ""} priority-${todo.priority}`}
                  >
                    {/* ИСПРАВЛЕНО: правильный обработчик для чекбокса */}
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleTodo(todo.id)}
                    />

                    {editingId === todo.id ? (
                        <div className="edit-mode">
                          <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEdit(todo.id);
                                if (e.key === "Escape") cancelEdit();
                              }}
                              autoFocus
                          />
                          <button onClick={() => saveEdit(todo.id)}>✅</button>
                          <button onClick={cancelEdit}>❌</button>
                        </div>
                    ) : (
                        <>
                  <span
                      className="todo-text"
                      onDoubleClick={() => startEdit(todo.id, todo.text)}
                  >
                    {todo.text}
                  </span>

                          <div className="todo-meta">
                    <span className="priority-badge">
                      {priorityIcons[todo.priority]}
                    </span>

                            <select
                                value={todo.category}
                                onChange={(e) => updateCategory(todo.id, e.target.value)}
                                className="category-select"
                            >
                              {categories.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                              ))}
                            </select>

                            {todo.dueDate && (
                                <span className="due-date">
                        📅 {new Date(todo.dueDate).toLocaleDateString()}
                      </span>
                            )}
                          </div>
                        </>
                    )}

                    {/* ИСПРАВЛЕНО: правильный обработчик для кнопки удаления */}
                    <button
                        onClick={() => deleteTodo(todo.id)}
                        className="delete-btn"
                    >
                      ×
                    </button>
                  </div>
              ))
          )}
        </div>

        {/* Статистика */}
        <div className="stats">
          <div>Всего задач: {totalTodos}</div>
          <div>Выполнено: {completedTodos}</div>
          <div>Осталось: {activeTodos}</div>
          <div>Процент выполнения: {completionRate}%</div>

          {searchedTodos.length > 0 && (
              <div className="search-stats">
                Найдено: {searchedTodos.length} из {filteredTodos.length}
              </div>
          )}
        </div>
      </div>
  );
}

export default App;