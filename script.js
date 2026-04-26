
var taskInput = document.getElementById('taskInput');
var addBtn = document.getElementById('addBtn');
var taskList = document.getElementById('taskList');
var emptyState = document.getElementById('emptyState');
var allFilter = document.getElementById('allFilter');
var activeFilter = document.getElementById('activeFilter');
var completedFilter = document.getElementById('completedFilter');

var tasks = [];
var currentFilter = 'all';
var editingTaskId = null;

// Initialize app
initializeApp();

function initializeApp() {
    loadTasksFromLocalStorage();
    renderTasks();
    addEventListeners();
}

function addEventListeners() {
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            addTask();
        }
    });
    
    allFilter.addEventListener('click', function() {
        setFilter('all');
    });
    activeFilter.addEventListener('click', function() {
        setFilter('active');
    });
    completedFilter.addEventListener('click', function() {
        setFilter('completed');
    });
}

function setFilter(filterType) {
    currentFilter = filterType;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (filterType === 'all') {
        allFilter.classList.add('active');
    } else if (filterType === 'active') {
        activeFilter.classList.add('active');
    } else if (filterType === 'completed') {
        completedFilter.classList.add('active');
    }
    
    renderTasks();
}

function getFilteredTasks() {
    if (currentFilter === 'all') {
        return tasks;
    } else if (currentFilter === 'active') {
        return tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        return tasks.filter(task => task.completed);
    }
}

function addTask() {
    var taskText = taskInput.value.trim();
    
    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }
    
    if (editingTaskId !== null) {
        // Update existing task
        var taskToUpdate = tasks.find(t => t.id === editingTaskId);
        if (taskToUpdate) {
            taskToUpdate.text = taskText;
            editingTaskId = null;
            addBtn.textContent = 'Add Task';
        }
    } else {
        // Create new task
        var newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toLocaleString()
        };
        tasks.push(newTask);
    }
    
    taskInput.value = '';
    taskInput.focus();
    
    saveTasksToLocalStorage();
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = '';
    var filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
        return;
    } else {
        emptyState.classList.remove('show');
    }
    
    filteredTasks.forEach(function(task) {
        var taskItem = document.createElement('li');
        taskItem.className = 'task-item';
        if (task.completed) {
            taskItem.classList.add('completed');
        }
        taskItem.dataset.taskId = task.id;
        
        var checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', function() {
            toggleComplete(task.id);
        });
        
        var taskSpan = document.createElement('span');
        taskSpan.className = 'task-text';
        taskSpan.textContent = task.text;
        
        var buttonContainer = document.createElement('div');
        buttonContainer.className = 'button-container';
        
        var editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', function() {
            editTask(task.id);
        });
        
        var deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', function() {
            deleteTask(task.id);
        });
        
        buttonContainer.appendChild(editBtn);
        buttonContainer.appendChild(deleteBtn);
        
        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskSpan);
        taskItem.appendChild(buttonContainer);
        
        taskList.appendChild(taskItem);
    });
}

function toggleComplete(taskId) {
    var task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasksToLocalStorage();
        renderTasks();
    }
}

function editTask(taskId) {
    var task = tasks.find(t => t.id === taskId);
    if (task) {
        taskInput.value = task.text;
        taskInput.focus();
        editingTaskId = taskId;
        addBtn.textContent = 'Update Task';
    }
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        if (editingTaskId === taskId) {
            editingTaskId = null;
            taskInput.value = '';
            addBtn.textContent = 'Add Task';
        }
        saveTasksToLocalStorage();
        renderTasks();
    }
}

function saveTasksToLocalStorage() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function loadTasksFromLocalStorage() {
    var savedTasks = localStorage.getItem('todoTasks');
    if (savedTasks) {
        try {
            tasks = JSON.parse(savedTasks);
        } catch (e) {
            console.error('Error loading tasks from localStorage:', e);
            tasks = [];
        }
    }
}
