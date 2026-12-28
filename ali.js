
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const remainingCount = document.getElementById("remainingCount");
const totalCount = document.getElementById("totalCount");
const clearDoneButton = document.getElementById("clearDone");
const filterButtons = document.querySelectorAll(".filter");

let tasks = [];
let currentFilter = "all";

function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function updateAddButton() {
    addButton.disabled = taskInput.value.trim() === "";
}

function getVisibleTasks() {
    if (currentFilter === "active") {
        return tasks.filter(task => !task.done);
    }

    if (currentFilter === "done") {
        return tasks.filter(task => task.done);
    }

    return tasks;
}

function renderTasks() {
    const visibleTasks = getVisibleTasks();

    taskList.innerHTML = visibleTasks.map(task => `
        <li class="task-item ${task.done ? "done" : ""}" data-id="${task.id}">
            <button
                class="task-toggle"
                type="button"
                data-action="toggle"
                aria-label="تغییر وضعیت کار"
                aria-pressed="${task.done}"
            >
                ${task.done ? "✓" : ""}
            </button>

            <span class="task-text">${escapeHTML(task.text)}</span>

            <button
                class="delete-button"
                type="button"
                data-action="delete"
                aria-label="حذف کار"
            >
                حذف
            </button>
        </li>
    `).join("");

    emptyState.hidden = visibleTasks.length > 0;

    remainingCount.textContent = tasks.filter(task => !task.done).length.toLocaleString("fa-IR");

    totalCount.textContent = `${tasks.length.toLocaleString("fa-IR")} کار`;
}

taskInput.addEventListener("input", updateAddButton);

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        updateAddButton();
        return;
    }

    const newTask = {
        id: createId(),
        text: text,
        done: false
    };

    tasks.push(newTask);

    taskInput.value = "";

    updateAddButton();
    renderTasks();

    taskInput.focus();
});

taskList.addEventListener("click", function(event) {
    const actionButton = event.target.closest("button[data-action]");

    if (!actionButton) {
        return;
    }

    const taskItem = actionButton.closest(".task-item");

    if (!taskItem) {
        return;
    }

    const taskId = taskItem.dataset.id;
    const action = actionButton.dataset.action;

    if (action === "toggle") {
        tasks = tasks.map(task => {
            if (task.id === taskId) {
                return {
                    ...task,
                    done: !task.done
                };
            }

            return task;
        });
    }

    if (action === "delete") {
        tasks = tasks.filter(task => task.id !== taskId);
    }

    renderTasks();
});

filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(filterButton => {
            filterButton.classList.toggle(
                "active",
                filterButton === button
            );
        });

        renderTasks();
    });
});

clearDoneButton.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.done);

    renderTasks();
});

renderTasks();
updateAddButton();
