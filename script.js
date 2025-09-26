document.addEventListener("DOMContentLoaded", () => {
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const daySelect = document.getElementById("day-select");
  const filterButtons = document.querySelectorAll("#filters button");
  const dayContainers = document.getElementById("day-containers");

  let tasks = []; // store tasks as objects { id, text, completed, day }

  const BASE_URL = "http://localhost:3000/tasks"; // change if needed

  // Render tasks by day
  function renderTasks(filter = "all") {
    dayContainers.innerHTML = ""; // clear everything

    const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
    days.forEach(day => {
      const dayTasks = tasks.filter(task => task.day === day)
        .filter(task => {
          if (filter === "complete") return task.completed;
          if (filter === "incomplete") return !task.completed;
          return true;
        });

      if (dayTasks.length > 0) {
        const section = document.createElement("div");
        const heading = document.createElement("h2");
        heading.textContent = `📅 ${day}`;
        section.appendChild(heading);

        const ul = document.createElement("ul");

        dayTasks.forEach((task) => {
          const li = document.createElement("li");

          const span = document.createElement("span");
          span.textContent = task.text;
          if (task.completed) {
            span.style.textDecoration = "line-through";
          }

          // Complete/Undo button (PATCH)
          const toggleBtn = document.createElement("button");
          toggleBtn.textContent = task.completed ? "↩️ Undo" : "✅ Complete";
          toggleBtn.addEventListener("click", () => {
            task.completed = !task.completed;

            fetch(`${BASE_URL}/${task.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ completed: task.completed })
            })
              .then(res => res.json())
              .then(() => renderTasks(filter));
          });

          // Delete button
          const deleteBtn = document.createElement("button");
          deleteBtn.textContent = "🗑️ Delete";
          deleteBtn.addEventListener("click", () => {
            fetch(`${BASE_URL}/${task.id}`, { method: "DELETE" })
              .then(() => {
                tasks = tasks.filter(t => t.id !== task.id);
                renderTasks(filter);
              });
          });

          li.appendChild(span);
          li.appendChild(toggleBtn);
          li.appendChild(deleteBtn);
          ul.appendChild(li);
        });

        section.appendChild(ul);
        dayContainers.appendChild(section);
      }
    });
  }

  // Add new task (POST)
  taskForm.addEventListener("submit", e => {
    e.preventDefault();
    const newTask = taskInput.value.trim();
    const selectedDay = daySelect.value;

    if (newTask !== "") {
      const taskObj = { text: newTask, completed: false, day: selectedDay };

      fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskObj)
      })
        .then(res => res.json())
        .then(savedTask => {
          tasks.push(savedTask);
          taskInput.value = "";
          renderTasks();
        });
    }
  });

  // Filters
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter");
      renderTasks(filter);
    });
  });

  // Load tasks from server (GET)
  function loadTasks() {
    fetch(BASE_URL)
      .then(res => res.json())
      .then(data => {
        tasks = data;
        renderTasks();
      });
  }

  // Initial load
  loadTasks();
});