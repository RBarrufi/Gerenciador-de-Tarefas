const STORAGE_KEY = "um-passo-tasks";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const taskCount = document.querySelector("#task-count");
const progressLabel = document.querySelector("#progress-label");
const progressBar = document.querySelector("#progress-bar");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const todayLabel = document.querySelector("#today-label");

let tasks = loadTasks();
let activeFilter = "all";

todayLabel.textContent = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "numeric",
  month: "short"
}).format(new Date()).replaceAll(".", "");

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedTasks)) return [];
    return savedTasks.filter((task) =>
      task && typeof task.id === "string" && typeof task.text === "string" && typeof task.completed === "boolean"
    );
  } catch {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    progressLabel.textContent = "Não foi possível salvar neste navegador";
  }
}

function createTaskRow(task) {
  const row = document.createElement("li");
  row.className = `task-row${task.completed ? " is-completed" : ""}`;

  const completeButton = document.createElement("button");
  completeButton.className = "task-check";
  completeButton.type = "button";
  completeButton.setAttribute("aria-label", task.completed ? `Reabrir: ${task.text}` : `Concluir: ${task.text}`);
  completeButton.setAttribute("aria-pressed", String(task.completed));
  if (task.completed) {
    completeButton.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 6 2.5 2.5L10 3"/></svg>';
  }
  completeButton.addEventListener("click", () => {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  });

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Excluir: ${task.text}`);
  deleteButton.title = "Excluir tarefa";
  deleteButton.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2m3 0-.7 10H5.7L5 6m3 3v4m4-4v4"/></svg>';
  deleteButton.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    saveTasks();
    renderTasks();
  });

  row.append(completeButton, text, deleteButton);
  return row;
}

function renderTasks() {
  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === "pending") return !task.completed;
    if (activeFilter === "completed") return task.completed;
    return true;
  });
  const completedCount = tasks.filter((task) => task.completed).length;

  taskList.replaceChildren(...visibleTasks.map(createTaskRow));
  taskCount.textContent = String(tasks.length);
  emptyState.hidden = visibleTasks.length > 0;

  if (tasks.length === 0) {
    progressLabel.textContent = "Nenhuma tarefa por aqui ainda";
    progressBar.style.width = "0%";
  } else {
    progressLabel.textContent = `${completedCount} de ${tasks.length} concluída${tasks.length === 1 ? "" : "s"}`;
    progressBar.style.width = `${(completedCount / tasks.length) * 100}%`;
  }

  if (visibleTasks.length === 0 && tasks.length > 0) {
    const title = activeFilter === "completed" ? "Ainda sem tarefas concluídas." : "Tudo em dia por aqui.";
    const copy = activeFilter === "completed" ? "Suas tarefas concluídas vão aparecer aqui." : "Você não tem tarefas pendentes.";
    emptyState.querySelector(".empty-title").textContent = title;
    emptyState.querySelector(".empty-copy").textContent = copy;
  } else {
    emptyState.querySelector(".empty-title").textContent = "Tudo começa com uma ideia.";
    emptyState.querySelector(".empty-copy").textContent = "Adicione sua primeira tarefa acima.";
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    completed: false
  });
  saveTasks();
  activeFilter = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    renderTasks();
  });
});

renderTasks();
