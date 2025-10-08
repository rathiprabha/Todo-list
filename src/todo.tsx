import React, { useState,useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEdit, faTrash, faSave, faTimes, faCheck, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";

const API_URL = "http://localhost:5000/todos";
const Todo: React.FC = () =>{

    type TodoItem = {
         _id?: string; 
        text: string;
        completed: Boolean;
        dueDate: string;
        category: string;
    };
    
    {/*Get today date*/}
    const getToday = () => {
        const today = new Date();
        return today.toISOString().split("T")[0];
    }

    {/*Date format*/}
    const formatDate = (dueDate: string) =>{
        if(!dueDate) return "";
        const [year, month, day] = dueDate.split("-");
        return `${day}/${month}/${year}`;
    }

    const [item,setItem] = useState("");
    const [dueDate,setDueDate] = useState(getToday());
    const [category,setCategory] = useState("personal");
    const [items,setItems] = useState<TodoItem[]>([]);
    const [editIndex,setEditIndex] = useState<number | null>(null);
    const [editValue,setEditValue] = useState({text:"",dueDate:"",category:"personal"});
    const [filter,setFilter] = useState<"all" | "active" | "completed">("all");
    const [searchAll, setSearchAll] = useState("");
    const [darkMode, setDarkMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [logsVisible, setLogsVisible] = useState(false);
    const [errors, setErrors] = useState<{ text?: string; dueDate?: string; category?: string }>({});

    {/*Form Validation*/}
    const validateForm = () => {
        const newErrors: { text?: string; dueDate?: string; category?: string } = {};
        {/*Text*/}
        if(!item.trim()){
            newErrors.text = "Task is required.";
        } 
        else if(item.trim().length < 3){
            newErrors.text = "Task must be at least 3 characters.";
        }

        {/*Date*/}
        if(!dueDate){
            newErrors.dueDate = "Due date is required.";
        } 
        else if(new Date(dueDate) < new Date(new Date().toISOString().split("T")[0])){
            newErrors.dueDate = "Due date cannot be in the past.";
        }

        {/*Category*/}
        if(!category){
            newErrors.category = "Category is required.";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    
    {/*Add Items*/}
    const handleAdd = async() =>{
        if (!validateForm()) return;
        if(item.trim() !== ""){
            const newTask: TodoItem = {
                text:item,
                completed: false, 
                dueDate,
                category
            };
            try{
                const res = await axios.post(API_URL, newTask); 
                setItems([...items,res.data]);
                setItem("");
                setDueDate(getToday());
                setCategory("personal");
            }catch(error){
                console.log(error);
            }
        }
    }

    {/*Edit Items*/}
    const handleEdit = (index: number) =>{
        setEditIndex(index);
        setEditValue({
            text: items[index].text,
            dueDate: items[index].dueDate,
            category: items[index].category
        });
    }
    
    {/*Save edited Items*/}
    const handleSave = async(index: number) => {
        const updatedItem = { ...items[index], ...editValue };
        try{
            const res = await axios.put(`${API_URL}/${items[index]._id}`, updatedItem);
            const updatedItems = [...items];
            updatedItems[index] = res.data;
            setItems(updatedItems);
            setEditIndex(null);
        }catch(error){
            console.log(error);
        }
    }

    {/*Cancel edited Items*/}
    const handleCancel = () => {
        setEditValue({ text: "", dueDate: getToday(), category: "personal" });
        setEditIndex(null);
    }

    {/*Delete Items*/}
    const handleDelete = async (index: number) => {
        try {
            const delete_item = items[index];
            if (!delete_item._id) return;
            await axios.delete(`${API_URL}/${delete_item._id}`);
            setItems(items.filter((_, i) => i !== index));
        } catch (error) {
            console.error("Failed to delete todo:", error);
        }
    };

    {/*Complete Items*/}
    const handleComplete = (index: number) => {
        const item_complete = [...items];
        item_complete[index].completed = !item_complete[index].completed;
        setItems(item_complete);
    }

    {/*Filter Items*/}
    const filterItems = items.filter((item) => {
        const filter_items = filter === "all" ? true : filter === "active" ? !item.completed : item.completed;
        return filter_items;
    })

    {/*Search items*/}
    const searchItems = items.filter((item) => {
        const search = searchAll.toLowerCase();
        const search_items = item.text.toLowerCase().includes(search) || item.category.toLowerCase().includes(search) || formatDate(item.dueDate).toLowerCase().includes(search);
        return search_items;
    })

    {/*Fetch To-do items*/}
    const handleFetch = async () => {
        setIsLoading(true);
        try {
            const res = await axios.get(API_URL);
            setItems(res.data);
            setLogsVisible(true); // <-- Show logs on successful fetch
        }
        catch (error) {
            console.log("Failed to fetch data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        setLogsVisible(false);
        setItems([]);
    };

    return(       
        <div>
            <div className="Container">
                <div className="card"
                    style={{
                        backgroundColor: darkMode ? "#343a40": "#f8f9fa",
                        color: darkMode ? "#f8f9fa": "#212529",
                        borderColor: darkMode ? "#454d55": "#dee2e6"
                    }}>
                    <div className="card-header ">
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="darkModeSwitch"
                                checked={darkMode}             
                                onChange={() => setDarkMode(!darkMode)}
                            />
                            <h3 className="text-center">To-do List</h3>
                        </div>
                        {logsVisible ? (
                            <button onClick={handleBack} className="btn btn-secondary d-flex justify-content-end">
                                <FontAwesomeIcon icon={faEyeSlash} className="me-2" />
                            </button>
                        ): (
                            <button onClick={handleFetch} className="btn btn-secondary d-flex justify-content-end" disabled={isLoading}>
                                <FontAwesomeIcon icon={faEye} className="me-2" />
                            </button>
                        )}
                    </div>
                    {!logsVisible && (
                        <>
                            <div className="card-body">
                                <div className="itembox">
                                    <input 
                                        type="text"
                                        value={item} 
                                        onChange={(e) => setItem(e.target.value)}
                                        placeholder="Enter the task detail..."
                                        className={`form-control mb-1 ${errors.text ? "is-invalid" : ""}`} 
                                        name="additem" id="additem"
                                    />
                                    {errors.text && <div className="text-danger mb-2">{errors.text}</div>}
                                    <input 
                                        type="date"
                                        name="duedate"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className={`form-control mb-1 ${errors.dueDate ? "is-invalid" : ""}`}
                                    />
                                    {errors.dueDate && <div className="text-danger mb-2">{errors.dueDate}</div>}
                                    <select  className={`form-select mb-1 ${errors.category ? "is-invalid" : ""}`} name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
                                        <option value="personal">Personal</option>
                                        <option value="work">Work</option>
                                        <option value="shopping">Shopping</option>
                                    </select>
                                    {errors.category && <div className="text-danger mb-2">{errors.category}</div>}
                                    <div className="d-flex justify-content-end">
                                        <button onClick={handleAdd} className="btn btn-primary">Add</button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                    <div className="card-footer">
                        {
                            filterItems.length === 0 ? (<p className="text-center">No data found</p>) : (
                                <div>
                                    <div style={{display:"flex", gap: "10px", alignItems: "center", marginBottom: "15px"}}>
                                        <label>Filter: </label>
                                        <select value={filter} onChange={(e) => setFilter(e.target.value as "all" | "active" | "completed")} className="form-select w-auto d-inline-block">
                                            <option value="all">All</option>
                                            <option value="active">Active</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                        <input type="text" value={searchAll} onChange={(e) => setSearchAll(e.target.value)} className="form-control" placeholder="Search..."/>
                                    </div>
                                    <table width="100%">
                                        <thead>
                                            <tr>
                                            <th>#</th>
                                            <th>Task</th>
                                            <th>Due Date</th>
                                            <th>Category</th>
                                            <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                  
                                          {
                                                searchItems.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="text-center">No Data found!</td>
                                                    </tr>
                                                ): (
                                                filterItems.map ((item,index) => (
                                                    <tr key={index}>
                                                        <td>{index+1}.</td>
                                                        <td>
                                                            {
                                                                editIndex === index ? (
                                                                    <input type="text" 
                                                                    value={editValue.text}
                                                                    onChange={(e) => setEditValue({...editValue, text:e.target.value})}
                                                                    className="form-control"/>
                                                                ): (item.text) 
                                                            } 
                                                        </td>
                                                        <td>{
                                                                editIndex === index ? (
                                                                    <input type="date"
                                                                        value={editValue.dueDate}
                                                                        onChange={(e) => setEditValue({...editValue, dueDate:e.target.value})}
                                                                        className="form-control"/>
                                                                ): (formatDate(item.dueDate))
                                                            }
                                                        </td>
                                                        <td>
                                                            {
                                                                editIndex === index ? (
                                                                    <select value={editValue.category}
                                                                        onChange={(e) => setEditValue({ ...editValue, category: e.target.value })}
                                                                        className="form-select">
                                                                        <option value="personal">Personal</option>
                                                                        <option value="work">Work</option>
                                                                        <option value="shopping">Shopping</option>
                                                                    </select>
                                                                ) : (item.category)
                                                            }
                                                        </td>
                                                        <td>
                                                            {
                                                                editIndex === index ? (
                                                                    <>
                                                                    <button className="bg-transparent border-0 p-0 mx-2" style={{color: "goldenrod"}} onClick={() => handleSave(index)}>
                                                                        <FontAwesomeIcon icon={faSave} />
                                                                    </button>
                                                                    <button className="bg-transparent border-0 p-0 mx-2" style={{color: "red"}} onClick={handleCancel}>
                                                                        <FontAwesomeIcon icon={faTimes} />
                                                                    </button>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                    <button className="bg-transparent border-0 p-0 mx-2" style={{color: "gray"}} onClick={() => handleEdit(index)}>
                                                                        <FontAwesomeIcon  icon={faEdit}/>
                                                                    </button>
                                                                    <button className="bg-transparent border-0 p-0 mx-2" style={{color : "red"}} onClick={() => handleDelete(index)}>
                                                                        <FontAwesomeIcon icon={faTrash} />
                                                                    </button>
                                                                    <button
                                                                        className={`btn btn-sm ${item.completed ? "btn-success" : "btn-outline-success"}`}
                                                                        onClick={() => handleComplete(index)}>
                                                                        <FontAwesomeIcon icon={faCheck}/>
                                                                    </button>
                                                                    </>
                                                                )
                                                            }
                                                            
                                                        </td>
                                                    </tr>
                                                ))                                          
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        }
                    </div>
                </div>
            </div>
        </div>     
    );
};

export default Todo;