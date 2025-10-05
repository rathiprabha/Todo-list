import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faEdit, faTrash, faSave, faTimes } from "@fortawesome/free-solid-svg-icons";


const Todo: React.FC = () =>{
    const [item,setItem] = useState("");
    const [items,setItems] = useState<string[]>([]);
    const [editIndex,setEditIndex] = useState<number | null>(null);
    const [editValue,setEditValue] = useState("");
    
    {/*Add Items*/}
    const handleAdd = () =>{
        if(item.trim() !== ""){
            setItems([...items,item]);
            setItem("");
        }
    }

    {/*Edit Items*/}
    const handleEdit = (index: number) =>{
        setEditIndex(index);
        setEditValue(items[index]);
    }
    
    {/*Save edited Items*/}
    const handleSave = (index: number) => {
        const update = [...items];
        update[index] = editValue;
        setItems(update);
        setEditIndex(null);
        setEditValue("");
    }

    {/*Cancel edited Items*/}
    const handleCancel = () => {
        setEditIndex(null);
        setEditValue("");
    }

    {/*Delete Items*/}
    const handleDelete = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    }

    return(       
        <div>
            <div className="Container">
                <div className="card">
                    <div className="card-header text-center">Todo-List</div>
                    <div className="card-body">
                        <div className="itembox">
                            <input 
                                type="text"
                                value={item} 
                                onChange={(e) => setItem(e.target.value)}
                                placeholder="Enter the item"
                                className="form-control input" 
                                name="additem" id="additem"
                            />
                            <button onClick={handleAdd} className="btn btn-primary">Add Item</button>
                        </div>
                    </div>
                    <div className="card-footer">
                        {
                            items.length === 0 ? (<p className="text-center">Not yet</p>) : (
                                <table width="100%">
                                    <thead>
                                        <tr>
                                        <th>#</th>
                                        <th>Task</th>
                                        <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map ((it,index) => 
                                            <tr key={index}>
                                                <td>{index+1}.</td>
                                                <td>
                                                    {
                                                        editIndex === index ? (
                                                            <input type="text" 
                                                            value={editValue}
                                                            onChange={(e) => setEditValue(e.target.value)}/>
                                                        ): (it) 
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
                                                            <button className="bg-transparent border-0 p-0 mx-2" style={{color: "green"}} onClick={() => handleEdit(index)}>
                                                                <FontAwesomeIcon  icon={faEdit}/>
                                                            </button>
                                                            <button className="bg-transparent border-0 p-0 mx-2" style={{color : "red"}} onClick={() => handleDelete(index)}>
                                                                <FontAwesomeIcon icon={faTrash} />
                                                            </button>
                                                            </>
                                                        )
                                                    }
                                                    
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )
                        }
                    </div>
                </div>
            </div>
        </div>
       

    );
};

export default Todo;