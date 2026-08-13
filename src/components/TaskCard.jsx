import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";

function TaskCard({ task, onDelete, onUpdate, onMove, overlay = false }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
    disabled: overlay,
  });

  const style = transform && !overlay
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  function saveEdit() {
    const value = draft.trim();
    if (value) onUpdate(task.id, { title: value });
    setEditing(false);
  }

  function cancelEdit() {
    setDraft(task.title);
    setEditing(false);
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`task-card priority-${task.priority.toLowerCase()} ${
        isDragging ? "dragging" : ""
      } ${overlay ? "overlay-card" : ""}`}
      {...attributes}
    >
      <div className="card-top">
        <span className="priority-badge">{task.priority}</span>
        <button
          className="delete-btn"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
        >
          ×
        </button>
      </div>

      {editing ? (
        <div className="edit-box">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveEdit();
              if (e.key === "Escape") cancelEdit();
            }}
          />
          <div>
            <button onClick={saveEdit}>Save</button>
            <button onClick={cancelEdit}>Cancel</button>
          </div>
        </div>
      ) : (
        <button
          className="task-title"
          onClick={() => {
            setDraft(task.title);
            setEditing(true);
          }}
          title="Click to edit"
        >
          {task.title}
        </button>
      )}

      {!overlay && (
        <div className="card-actions">
          <button {...listeners} className="drag-handle" title="Drag task">
            ↕ Drag
          </button>

          <div className="move-actions">
            <button onClick={() => onMove(task.id, -1)} disabled={task.status === "todo"}>
              ←
            </button>
            <button onClick={() => onMove(task.id, 1)} disabled={task.status === "done"}>
              →
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export default TaskCard;