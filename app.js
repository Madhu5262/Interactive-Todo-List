
// Load saved tasks when the application starts
let tasks = loadTasks();

let currentFilter = "all";

const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");
const clearButton = document.getElementById("clear-completed");

const filterButtons = document.querySelectorAll("[data-filter]");

// Load tasks from LocalStorage
function loadTasks() {
    try {
        const savedTasks = JSON.parse(
            localStorage.getItem("tasks")
        );

        return Array.isArray(savedTasks) ? savedTasks : [];
    } catch (error) {
        return [];
    }
}

// Save tasks to LocalStorage
function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        alert("Unable to save tasks in this browser.");
    }
}

// Display tasks on the webpage
function renderTasks() {
    list.replaceChildren();

    const filteredTasks = tasks.filter(function(task) {
        if (currentFilter === "active") {
            return !task.done;
        }

        if (currentFilter === "done") {
            return task.done;
        }

        return true;
    });

    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");
        li.dataset.id = task.id;

        if (task.done) {
            li.classList.add("done");
        }

        const label = document.createElement("span");
        label.textContent = task.text;

        const toggleButton = document.createElement("button");
        toggleButton.textContent = task.done ? "Undo" : "Done";
        toggleButton.className = "toggle-btn";
        toggleButton.dataset.action = "toggle";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";

        li.append(label, toggleButton, deleteButton);

        list.appendChild(li);
    });

    // Update remaining task count
    const remaining = tasks.filter(function(task) {
        return !task.done;
    }).length;

    count.textContent = remaining + " tasks left";
}

// Add a new task
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskText = input.value.trim();

    // Reject empty tasks
    if (!taskText) {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        done: false
    };

    tasks.push(newTask);

    input.value = "";

    saveTasks();
    renderTasks();
});

// Complete or delete tasks using event delegation
list.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !list.contains(button)) {
        return;
    }

    const li = button.closest("li");
    const taskId = Number(li.dataset.id);

    if (button.dataset.action === "delete") {

        tasks = tasks.filter(function(task) {
            return task.id !== taskId;
        });

    } else if (button.dataset.action === "toggle") {

        tasks.forEach(function(task) {
            if (task.id === taskId) {
                task.done = !task.done;
            }
        });
    }

    saveTasks();
    renderTasks();
});

// Filter All, Active and Done tasks
filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Clear all completed tasks
clearButton.addEventListener("click", function() {

    tasks = tasks.filter(function(task) {
        return !task.done;
    });

    saveTasks();
    renderTasks();
});

// Display saved tasks on page load
renderTasks();