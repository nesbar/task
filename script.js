
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

const taskCount = document.getElementById("task-total");
const progressPercent = document.getElementById("progress-percent");
const progressCount = document.getElementById("progress-count");
const progressBar = document.getElementById("progress-bar");
const progressTitle = document.getElementById("progress-title");
const progressDescription = document.getElementById("progress-description");

const clearCompleted = document.getElementById("clear-completed");
const filters = document.querySelectorAll(".filter");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// Текущая дата
document.getElementById("current-date").textContent =
    new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date());

// Сохранение задач
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Обновление статистики
function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    progressPercent.textContent = `${percent}%`;
    progressCount.textContent = `${completed} из ${total}`;
    progressBar.style.width = `${percent}%`;

    taskCount.textContent = `${total} ${getTaskWord(total)}`;

    if (total === 0) {
        progressTitle.textContent = "Начнём с малого";
        progressDescription.textContent =
            "Добавьте первую задачу и задайте ритм своему дню.";
    } else if (percent === 100) {
        progressTitle.textContent = "Всё выполнено!";
        progressDescription.textContent =
            "Отличная работа. Вы справились со всеми задачами.";
    } else {
        progressTitle.textContent = "Вы на правильном пути";
        progressDescription.textContent =
            `Уже выполнено ${completed} из ${total} задач. Продолжайте!`;
    }
}

// Правильное склонение слова
function getTaskWord(number) {
    const lastTwo = number % 100;
    const last = number % 10;

    if (lastTwo >= 11 && lastTwo <= 14) return "задач";
    if (last === 1) return "задача";
    if (last >= 2 && last <= 4) return "задачи";

    return "задач";
}

// Отображение задач
function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    if (tasks.length === 0) {
        emptyMessage.querySelector("h3").textContent =
            "Здесь пока спокойно";
        emptyMessage.querySelector("p").textContent =
            "Добавьте задачу, чтобы начать свой список.";
    } else if (filteredTasks.length === 0) {
        emptyMessage.querySelector("h3").textContent =
            "Ничего не найдено";
        emptyMessage.querySelector("p").textContent =
            "В этой категории пока нет задач.";
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Отметить задачу выполненной");

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Удалить задачу");

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            renderTasks();
        });

        li.append(checkbox, span, deleteButton);
        taskList.appendChild(li);
    });

    updateProgress();
}

// Добавление задачи
taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
        taskInput.focus();
        return;
    }

    tasks.push({
        id: Date.now() + Math.random(),
        text: text,
        completed: false
    });

    taskInput.value = "";
    currentFilter = "all";

    updateActiveFilter();
    saveTasks();
    renderTasks();

    taskInput.focus();
});

// Переключение фильтров
filters.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        updateActiveFilter();
        renderTasks();
    });
});

function updateActiveFilter() {
    filters.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

// Удаление выполненных задач
clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

// Первый запуск
renderTasks();
