
import { createTodo } from "./todo.js";
import { createProject } from "./project.js";

console.log("Job Ready Todo is running!");

// ========================================
// 1. CREATE TASKS AND PROJECTS
// ========================================
// Factory functions create and return objects.
// const prevents reassignment, but the objects themselves can still be modified.

const siteAccess = createTodo("Site Access", "Get access to the site", "2024-06-30", "High");
const prepareFraming = createTodo("Prepare Framing", "Prepare the timber", "2024-07-05", "Medium");
const smithResidence = createProject("Smith Residence");
const johnsonRenovation = createProject("Johnson Renovation");
const brownResidence = createProject("Brown Residence");
const inbox = createProject("Inbox");

const projects = [inbox, smithResidence, johnsonRenovation, brownResidence];

// let allows reassignment because the selected project and editing state can change.
let selectedProject = inbox;
let editingTodo = null;

// ========================================
// 2. PROJECT MANAGEMENT
// ========================================

// Create a project and add it to the projects array.
// .push() adds an item to the end of an array.
// return makes the created project available to the code calling this function.
function addProject(name) {
    const newProject = createProject(name);
    projects.push(newProject);
    return newProject;
}

// Find and remove a project by name.
// .findIndex() returns the position of the first matching item, or -1 if not found.
// project => project.name === name is an arrow function checking each project.
// .splice(index, 1) removes one item at the specified position.
function removeProject(name) {
    const index = projects.findIndex(project => project.name === name);
    if (index !== -1) {
        projects.splice(index, 1);
        return;
    }
}

// Example data for testing.
removeProject("Brown Residence");
addProject("Williams Residence");
smithResidence.addTodo(siteAccess);
johnsonRenovation.addTodo(prepareFraming);

// ========================================
// 3. LOCAL STORAGE — SAVE AND LOAD
// ========================================

// localStorage saves data in the browser under a key.
// JSON.stringify() converts JavaScript data into a string because localStorage stores strings.
const STORAGE_KEY = "job-ready-projects";

function saveProjects() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

// Retrieve saved data and recreate our project and task objects.
// JSON.parse() converts the stored string back into JavaScript data.
function loadProjects() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    // If nothing has been saved, keep the example projects.
    if (savedData === null) {
        return;
    }

    const savedProjects = JSON.parse(savedData);

    // Remove all existing example projects from the array.
    projects.splice(0, projects.length);

    // .forEach() runs the callback once for every item in an array.
    savedProjects.forEach(savedProject => {
        const project = createProject(savedProject.name);

        // Recreate each task using our factory function.
        // JSON doesn't preserve functions, so createProject() restores methods like addTodo().
        savedProject.todos.forEach(savedTodo => {
            const todo = createTodo(savedTodo.title, savedTodo.description, savedTodo.dueDate, savedTodo.priority);
            todo.completed = savedTodo.completed;
            project.addTodo(todo);
        });

        projects.push(project);
    });

    // Select the first restored project.
    if (projects.length > 0) {
        selectedProject = projects[0];
    }
}

// Load any previously saved projects when the application starts.
loadProjects();

// ========================================
// 4. RESET EDITING
// ========================================

// When editingTodo is null, the form creates tasks rather than editing them.
// Reset the form when changing projects or finishing an edit.
function resetEditing() {
    editingTodo = null;
    const form = document.querySelector("#add-todo-form");
    form.reset();
    form.querySelector('button[type="submit"]').textContent = "Add Todo";
}

// ========================================
// 5. DISPLAY PROJECTS IN THE SIDEBAR
// ========================================

// querySelector() finds an HTML element using a CSS selector.
// #projects-list selects the element with id="projects-list".
const projectsList = document.querySelector("#projects-list");

function renderProjects() {
    // Clear existing buttons before displaying the current projects.
    projectsList.replaceChildren();

    projects.forEach(project => {
        // createElement() creates an HTML element using JavaScript.
        const projectListitems = document.createElement("button");
        projectListitems.textContent = project.name;

        // addEventListener() runs a callback when an event occurs.
        // Here, clicking a project button displays that project's tasks.
        projectListitems.addEventListener("click", () => {
            resetEditing();
            renderTodos(project);
        });

        // appendChild() inserts the button inside the sidebar container.
        projectsList.appendChild(projectListitems);
    });
}

// Display the projects when the page first loads.
renderProjects();

// ========================================
// 6. DISPLAY TASKS FOR THE SELECTED PROJECT
// ========================================

const todosList = document.querySelector("#todos-list");

function renderTodos(project) {
    // Remove previously displayed tasks and remember the selected project.
    todosList.replaceChildren();
    selectedProject = project;

    // Template literals use backticks and ${} to insert JavaScript values into strings.
    console.log(`Rendering todos for project: ${project.name}`);

    const projectTitle = document.querySelector("#project-title");
    projectTitle.textContent = project.name;

    // Loop through every task belonging to the selected project.
    project.todos.forEach(todo => {
        const todoListitems = document.createElement("div");

        // ----------------------------------------
        // 6A. COMPLETION CHECKBOX
        // ----------------------------------------

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;

        checkbox.addEventListener("change", () => {
            // .checked returns true or false depending on whether the checkbox is ticked.
            todo.completed = checkbox.checked;
            saveProjects();

            // Ternary operator: condition ? valueIfTrue : valueIfFalse
            const result = todo.completed ? "line-through" : "none";
            todoTitle.style.textDecoration = result;
        });

        // ----------------------------------------
        // 6B. TASK TITLE
        // ----------------------------------------

        const todoTitle = document.createElement("span");
        todoTitle.textContent = todo.title;
        todoTitle.style.textDecoration = todo.completed ? "line-through" : "none";

        todoListitems.appendChild(todoTitle);
        todoListitems.appendChild(checkbox);

        // ----------------------------------------
        // 6C. DETAILS BUTTON
        // ----------------------------------------

        const detailsButton = document.createElement("button");
        detailsButton.textContent = "Details";
        todoListitems.appendChild(detailsButton);

        const details = document.createElement("p");
        details.textContent = `${todo.description} | Due: ${todo.dueDate} | Priority: ${todo.priority}`;
        details.hidden = true;
        todoListitems.appendChild(details);

        detailsButton.addEventListener("click", () => {
            // ! reverses a Boolean: !true becomes false, !false becomes true.
            // This alternates between showing and hiding the task details.
            details.hidden = !details.hidden;
        });

        // ----------------------------------------
        // 6D. EDIT TASK BUTTON
        // ----------------------------------------

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        todoListitems.appendChild(editButton);

        editButton.addEventListener("click", () => {
            // Store a reference to the task we're editing.
            editingTodo = todo;

            // Setting .value fills the form inputs with the task's existing information.
            document.querySelector("#todo-title").value = todo.title;
            document.querySelector("#todo-description").value = todo.description;
            document.querySelector("#todo-due-date").value = todo.dueDate;

            // toLowerCase() matches values such as "High" to our HTML option value "high".
            document.querySelector("#todo-priority").value = todo.priority.toLowerCase();

            // Change the submit button to indicate we're editing.
            document.querySelector('#add-todo-form button[type="submit"]').textContent = "Save Changes";
        });

        // ----------------------------------------
        // 6E. DELETE TASK BUTTON
        // ----------------------------------------

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        todoListitems.appendChild(deleteButton);

        deleteButton.addEventListener("click", () => {
            // indexOf() finds the position of this task object in the array.
            const index = project.todos.indexOf(todo);

            if (index !== -1) {
                // Cancel editing if the task being deleted is currently being edited.
                if (editingTodo === todo) {
                    resetEditing();
                }

                // Remove the task, save the changes and refresh the display.
                project.todos.splice(index, 1);
                saveProjects();
                renderTodos(project);
            }
        });

        // Add the completed task container to the webpage.
        todosList.appendChild(todoListitems);
    });
}

// ========================================
// 7. ADD OR EDIT TASK FORM
// ========================================

const todoForm = document.querySelector("#add-todo-form");

todoForm.addEventListener("submit", (event) => {
    // preventDefault() stops the browser from reloading when the form is submitted.
    event.preventDefault();

    // .value retrieves whatever the user entered into each form field.
    const title = document.querySelector("#todo-title").value;
    const description = document.querySelector("#todo-description").value;
    const dueDate = document.querySelector("#todo-due-date").value;
    const priority = document.querySelector("#todo-priority").value;

    // !== means strictly not equal.
    // If editingTodo contains an object, update that task instead of creating a new one.
    if (editingTodo !== null) {
        editingTodo.title = title;
        editingTodo.description = description;
        editingTodo.dueDate = dueDate;
        editingTodo.priority = priority;
    } else {
        // Otherwise, create a new task and add it to the currently selected project.
        const newTodo = createTodo(title, description, dueDate, priority);
        selectedProject.addTodo(newTodo);
    }

    // Both adding and editing change our data, so save after the if/else statement.
    saveProjects();
    renderTodos(selectedProject);
    resetEditing();
});

// ========================================
// 8. ADD PROJECT FORM
// ========================================

const projectForm = document.querySelector("#new-project-form");

projectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    // trim() removes spaces from the beginning and end of the entered project name.
    const name = document.querySelector("#project-name").value.trim();

    // Stop the function if the name is empty.
    if (name === "") {
        return;
    }

    // Create the project, save it and refresh the sidebar.
    const newProject = addProject(name);
    saveProjects();
    resetEditing();
    renderProjects();

    // Automatically open the new project and clear the form.
    renderTodos(newProject);
    projectForm.reset();
});

// ========================================
// 9. INITIAL PAGE DISPLAY
// ========================================

// Display whichever project was selected after loading saved data.
renderTodos(selectedProject);
