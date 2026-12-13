export function createProject(name) {
    return { 
        name: name, 
        todos: [], 
        addTodo(task) {
            this.todos.push(task);
        }
    }
}