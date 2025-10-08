const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

{/*Connect to MongoDB*/}
mongoose.connect("mongodb://127.0.0.1:27017/todoapp", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

{/*Create new To-do schema*/}
const todoSchema = new mongoose.Schema({
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  dueDate: { type: String, default: new Date().toISOString().split("T")[0] },
  category: { type: String, default: "personal" }
});
const Todo = mongoose.model("Todo", todoSchema);

{/*Get To-do items*/}
app.get("/todos", async (req, res) => {
    try {
        const todos = await Todo.find();
        res.json(todos);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

{/*Create a new To-do items*/}
app.post("/todos", async (req, res) => {
    try {
        const { text, completed, dueDate, category } = req.body;
        if (!text || typeof text !== "string") {
            return res.status(400).json({ error: "Text is required and must be a string" });
        }
        const newTodo = new Todo({text, completed: !!completed, dueDate: dueDate || new Date().toISOString().split("T")[0], category: category || "personal"});
        const savedTodo = await newTodo.save();
        res.json(savedTodo);
    } 
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

{/*Update a To-do items*/}
app.put("/todos/:id", async (req, res) => {
    try {
        const updatedTodo = await Todo.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json(updatedTodo);
    } 
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

{/*Delete a To-do items*/}
app.delete("/todos/:id", async (req, res) => {
    try {
        await Todo.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } 
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

{/*Server start*/}
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
