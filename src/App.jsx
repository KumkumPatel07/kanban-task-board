import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import TaskCard from "./components/TaskCard";

const STORAGE_KEY = "kanban-board-state-v1";

const initialTasks = [
  {
    id: crypto.randomUUID(),
    title: "Build React component structure",
    status: "todo",
    priority: "High",
  },
  {
    id: crypto.randomUUID(),
    title: "Create responsive board layout",
    status: "progress",
    priority: "Medium",
  },
  {
    id: crypto.randomUUID(),
    title: "Test task persistence",
    status: "done",
    priority: "Low",
  },
];

const columns = [
  { id: "todo", title: "To Do", icon: "📝" },
  { id: "progress", title: "In Progress", icon: "⚡" },
  { id: "done", title: "Done", icon: "✅" },
];

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialTasks;
  } catch {
    return initialTasks;
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return tasks;
    return tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.priority.toLowerCase().includes(query)
    );
  }, [tasks, search]);

  const activeTask = tasks.find((task) => task.id === activeId);

  function addTask(event) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;

    setTasks((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        title,
        status: "todo",
        priority,
      },
    ]);
    setNewTask("");
    setPriority("Medium");
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function updateTask(id, changes) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...changes } : task))
    );
  }

  function moveTask(id, direction) {
    const order = ["todo", "progress", "done"];
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) return task;
        const index = order.indexOf(task.status);
        const nextIndex = Math.max(0, Math.min(order.length - 1, index + direction));
        return { ...task, status: order[nextIndex] };
      })
    );
  }

  function handleDragStart(event) {
    setActiveId(event.active.id);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const targetColumn = columns.some((column) => column.id === over.id)
      ? over.id
      : tasks.find((task) => task.id === over.id)?.status;

    if (!targetColumn) return;

    setTasks((current) =>
      current.map((task) =>
        task.id === active.id ? { ...task, status: targetColumn } : task
      )
    );
  }

  function clearBoard() {
    if (window.confirm("Delete all tasks?")) setTasks([]);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">React.js • State Driven UI</p>
          <h1>Kanban Task Board</h1>
          <p className="subtitle">
            Plan, move, edit and track tasks across three workflow stages.
          </p>
        </div>

        <button className="clear-btn" onClick={clearBoard}>
          Clear Board
        </button>
      </header>

      <section className="controls-panel">
        <form className="task-form" onSubmit={addTask}>
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Enter a new task..."
            aria-label="New task title"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Task priority"
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
          <button className="add-btn" type="submit">
            + Add Task
          </button>
        </form>

        <div className="search-wrap">
          <span>⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
          />
        </div>
      </section>

      <div className="stats">
        <span>{tasks.length} total tasks</span>
        <span>•</span>
        <span>Drag cards between columns</span>
        <span>•</span>
        <span>Saved automatically</span>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <section className="board">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={filteredTasks.filter((task) => task.status === column.id)}
              onDelete={deleteTask}
              onUpdate={updateTask}
              onMove={moveTask}
            />
          ))}
        </section>

        <DragOverlay>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              overlay
              onDelete={() => {}}
              onUpdate={() => {}}
              onMove={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <footer>
        <span>Kanban Task Board</span>
        <span>React • useState • localStorage • @dnd-kit</span>
      </footer>
    </main>
  );
}

function KanbanColumn({ column, tasks, onDelete, onUpdate, onMove }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      className={`column ${isOver ? "column-over" : ""}`}
    >
      <div className="column-header">
        <div>
          <h2>
            <span>{column.icon}</span> {column.title}
          </h2>
          <p>{tasks.length} task{tasks.length !== 1 ? "s" : ""}</p>
        </div>
        <span className="count">{tasks.length}</span>
      </div>

      <div className="cards">
        {tasks.length === 0 ? (
          <div className="empty-state">Drop a task here</div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={onDelete}
              onUpdate={onUpdate}
              onMove={onMove}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default App;