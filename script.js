const STORAGE_KEY = "little-wins-chore-tracker-v1";
const examples = [
  {
    id: "sample-1",
    title: "Make the bed",
    note: "A quick reset to start the day.",
    due: "",
    status: "todo",
  },
  {
    id: "sample-2",
    title: "Wash the dishes",
    note: "Clear the sink after lunch.",
    due: "",
    status: "todo",
  },
  {
    id: "sample-3",
    title: "Take out the rubbish",
    note: "Tie the bag and put it in the outside bin.",
    due: "",
    status: "wait",
  },
  {
    id: "sample-4",
    title: "Water the plants",
    note: "Check the soil first.",
    due: "",
    status: "wait",
  },
  {
    id: "sample-5",
    title: "Put laundry away",
    note: "Fresh clothes back in the wardrobe.",
    due: "",
    status: "done",
  },
];
let tasks = load();
const $ = (id) => document.getElementById(id);
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : structuredClone(examples);
  } catch {
    return structuredClone(examples);
  }
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function safe(text) {
  return String(text ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
}
function render() {
  const groups = { todo: [], wait: [], done: [] };
  tasks.forEach((t) => {
    if (groups[t.status]) groups[t.status].push(t);
  });
  for (const key of Object.keys(groups)) {
    const list = $(key + "Cards");
    list.innerHTML = "";
    $(key + "Count").textContent = groups[key].length;
    groups[key].forEach((t) => {
      const el = document.createElement("article");
      el.className = "task";
      const due = t.due
        ? new Date(t.due + "T00:00:00").toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })
        : "No due date";
      el.innerHTML = `<div class="task-top"><h3>${safe(t.title)}</h3><button class="dots" aria-label="Edit ${safe(t.title)}" title="Edit" data-edit="${safe(t.id)}">···</button></div>${t.note ? `<p>${safe(t.note)}</p>` : ""}<div class="meta"><span class="due">◷ ${safe(due)}</span><div class="actions">${key !== "todo" ? `<button class="mini" data-move="${safe(t.id)}" data-to="todo">To do</button>` : ""}${key !== "wait" ? `<button class="mini" data-move="${safe(t.id)}" data-to="wait">Wait</button>` : ""}${key !== "done" ? `<button class="mini" data-move="${safe(t.id)}" data-to="done">Done</button>` : ""}</div></div>`;
      list.appendChild(el);
    });
    if (!groups[key].length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "Nothing here right now";
      list.appendChild(empty);
    }
  }
  $("todoNum").textContent = groups.todo.length;
  $("waitNum").textContent = groups.wait.length;
  $("doneNum").textContent = groups.done.length;
}
function openModal(status = "todo", task = null) {
  $("taskForm").reset();
  $("taskId").value = task?.id || "";
  $("taskTitle").value = task?.title || "";
  $("taskNote").value = task?.note || "";
  $("taskDue").value = task?.due || "";
  $("taskStatus").value = task?.status || status;
  $("modalTitle").textContent = task ? "Edit chore" : "Add a chore";
  $("modalBack").classList.add("open");
  $("taskTitle").focus();
}
function closeModal() {
  $("modalBack").classList.remove("open");
}
$("newBtn").addEventListener("click", () => openModal());
document
  .querySelectorAll("[data-add]")
  .forEach((b) => b.addEventListener("click", () => openModal(b.dataset.add)));
$("cancelBtn").addEventListener("click", closeModal);
$("modalBack").addEventListener("click", (e) => {
  if (e.target === $("modalBack")) closeModal();
});
$("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = $("taskId").value;
  const item = {
    id: id || "chore-" + Date.now(),
    title: $("taskTitle").value.trim(),
    note: $("taskNote").value.trim(),
    due: $("taskDue").value,
    status: $("taskStatus").value,
  };
  if (!item.title) return;
  if (id) {
    const i = tasks.findIndex((t) => t.id === id);
    if (i >= 0) tasks[i] = item;
  } else tasks.push(item);
  save();
  render();
  closeModal();
});
$("board").addEventListener("click", (e) => {
  const edit = e.target.closest("[data-edit]");
  if (edit) {
    const task = tasks.find((t) => t.id === edit.dataset.edit);
    if (task) openModal(task.status, task);
    return;
  }
  const move = e.target.closest("[data-move]");
  if (move) {
    const task = tasks.find((t) => t.id === move.dataset.move);
    if (task) {
      task.status = move.dataset.to;
      save();
      render();
    }
    return;
  }
});
$("resetBtn").addEventListener("click", () => {
  if (
    confirm(
      "Restore the original example chores? Your current list will be replaced.",
    )
  ) {
    tasks = structuredClone(examples);
    save();
    render();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
render();
