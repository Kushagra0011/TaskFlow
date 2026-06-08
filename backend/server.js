const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 5000;
const FILE_PATH = "./tasks.json";

app.use(cors());
app.use(express.json());

// Read tasks from JSON file
function readTasks() {
    try {
        const data = fs.readFileSync(FILE_PATH, "utf8");
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Write tasks to JSON file
function writeTasks(tasks) {
    fs.writeFileSync(
        FILE_PATH,
        JSON.stringify(tasks, null, 2)
    );
}

// GET all tasks
app.get("/tasks", (req, res) => {
    const tasks = readTasks();

    tasks.sort(
        (a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
    );

    res.json(tasks);
});

// ADD task
app.post("/tasks", (req, res) => {

    const tasks = readTasks();

    const { title, description, dueDate } = req.body;

    if (!title || title.trim() === "") {
        return res.status(400).json({
            message: "Title is required"
        });
    }

    const newTask = {
        id: Date.now(),
        title,
        description: description || "",
        dueDate: dueDate || "",
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    writeTasks(tasks);

    res.status(201).json(newTask);
});

// UPDATE task
app.put("/tasks/:id", (req, res) => {

    const tasks = readTasks();

    const task = tasks.find(
        t => t.id == req.params.id
    );

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    task.title = req.body.title;
    task.description = req.body.description;
    task.dueDate = req.body.dueDate;

    writeTasks(tasks);

    res.json(task);
});

// TOGGLE complete/incomplete
app.patch("/tasks/:id/toggle", (req, res) => {

    const tasks = readTasks();

    const task = tasks.find(
        t => t.id == req.params.id
    );

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    task.completed = !task.completed;

    writeTasks(tasks);

    res.json(task);
});

// DELETE task
app.delete("/tasks/:id", (req, res) => {

    let tasks = readTasks();

    const taskExists = tasks.some(
        t => t.id == req.params.id
    );

    if (!taskExists) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    tasks = tasks.filter(
        t => t.id != req.params.id
    );

    writeTasks(tasks);

    res.json({
        message: "Task deleted successfully"
    });
});

app.listen(PORT, () => {
    console.log(
        `Server running on http://localhost:${PORT}`
    );
});