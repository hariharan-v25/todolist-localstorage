// ===== 1. Setup: key used to store data in the browser =====
const STORAGE_KEY = "todo-tasks";

// ===== 2. State: the array of tasks is the single source of truth =====
let tasks = loadTasks();
let currentFilter = "all";

// ===== 3. Grab references to HTML elements (DOM) =====
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const emptyMsg = document.getElementById("emptyMsg");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearCompleted");
const filterBtns = document.querySelectorAll(".filter");

// ===== 4. Event listeners =====
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTask();
});

clearBtn.addEventListener("click", clearCompleted);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
});

// ===== 5. LocalStorage: save and load =====
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [];
  }
}

function saveTasks() {
  // localStorage only stores strings, so we convert the array to JSON
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ===== 6. Core actions: each one changes state, saves, then re-renders =====
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return; // ignore empty input

  tasks.push({
    id: Date.now(), // unique id based on the current time
    text: text,
    completed: false,
  });

  taskInput.value = "";
  taskInput.focus();
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  render();
}

// ===== 7. Rendering: build the HTML list from the current state =====
function render() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true; // "all"
  });

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    // textContent (not innerHTML) keeps user input safe from script injection
    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;
    span.addEventListener("click", () => toggleTask(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Delete task";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.append(checkbox, span, deleteBtn);
    taskList.appendChild(li);
  });

  emptyMsg.style.display = visibleTasks.length === 0 ? "block" : "none";

  const remaining = tasks.filter((t) => !t.completed).length;
  counter.textContent = `${remaining} item${remaining === 1 ? "" : "s"} left`;
}

// ===== 8. Start the app: show whatever was saved last time =====
render();
