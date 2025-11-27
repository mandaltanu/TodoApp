import React, { useEffect, useState, useRef } from "react";
import "./styles.css";

export default function TodoApp() {
  const [todos, setTodos] = useState(() => {
    try {
      const raw = localStorage.getItem("todos_v1");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("todos_v1", JSON.stringify(todos));
    } catch (e) { }
  }, [todos]);

  function addTodo(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setTodos((t) => [
      {
        id: Date.now().toString(),
        title: trimmed,
        completed: false,
        createdAt: new Date().toISOString(),
      },
      ...t,
    ]);

    setTitle("");
    inputRef.current?.focus();
  }

  const toggleComplete = (id) =>
    setTodos((t) => t.map((x) => (x.id === id ? { ...x, completed: !x.completed } : x)));

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.title);
  };

  const saveEdit = (id) => {
    const trimmed = editingText.trim();
    if (!trimmed) return deleteTodo(id);

    setTodos((t) => t.map((x) => (x.id === id ? { ...x, title: trimmed } : x)));
    setEditingId(null);
    setEditingText("");
  };

  const deleteTodo = (id) => {
    setTodos((t) => t.filter((x) => x.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditingText("");
    }
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (

    <div className="app-wrapper">
      <div className="todo-container">
        <div className="todo-root">
          <div className="todo-card">
            <div className="todo-header">
              <div className="brand">
                <div className="logo">TD</div>
                <div>
                  <h1>MyTodoApp-CURD</h1>
                  <p className="lead">Built with React hooks — create, edit, delete.</p>
                </div>
              </div>
              <button
                className="btn ghost small"
                onClick={() => {
                  setTodos([]);
                  localStorage.removeItem("todos_v1");
                }}
              >
                Reset
              </button>
            </div>

            <form onSubmit={addTodo} className="todo-input-row">
              <input
                ref={inputRef}
                className="todo-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add a task..."
              />
              <button className="btn">Add</button>
            </form>

            <div className="filters">
              <button className={filter === "all" ? "btn small" : "ghost small"} onClick={() => setFilter("all")}>
                All
              </button>
              <button className={filter === "active" ? "btn small" : "ghost small"} onClick={() => setFilter("active")}>
                Active
              </button>
              <button
                className={filter === "completed" ? "btn small" : "ghost small"}
                onClick={() => setFilter("completed")}
              >
                Completed
              </button>
            </div>

            <div className="list">
              {filtered.length === 0 && <div className="empty">No todos yet.</div>}

              {filtered.map((todo) => (
                <div key={todo.id} className="todo-item">
                  <input type="checkbox" checked={todo.completed} onChange={() => toggleComplete(todo.id)} />

                  <div className="todo-left">
                    {editingId === todo.id ? (
                      <input
                        className="todo-input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={() => saveEdit(todo.id)}
                        onKeyDown={(e) => e.key === "Enter" && saveEdit(todo.id)}
                        autoFocus
                      />
                    ) : (
                      <div className="todo-title" style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
                        {todo.title}
                      </div>
                    )}

                    <div className="actions">
                      <button className="small ghost" onClick={() => startEdit(todo)}>
                        Edit
                      </button>
                      <button className="small danger" onClick={() => deleteTodo(todo.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>


  );
}
