from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
from typing import List, Optional, Dict, Any
import os
from datetime import datetime, date
import uuid

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'spiderwick_diary')

client = MongoClient(MONGO_URL)
db = client[DB_NAME]

# Collections
diary_entries = db.diary_entries
dev_tracking = db.dev_tracking
todos = db.todos

# Pydantic models
class DiaryEntry(BaseModel):
    id: Optional[str] = None
    title: str
    content: str
    date: str
    category: Optional[str] = None
    tags: Optional[List[str]] = []
    media: Optional[List[str]] = []
    created_at: Optional[datetime] = None

class PersonalDevEntry(BaseModel):
    id: Optional[str] = None
    date: str
    habits: Optional[Dict[str, bool]] = {}
    mood: Optional[int] = None
    sleep_hours: Optional[float] = None
    goals_progress: Optional[Dict[str, int]] = {}
    skills_practiced: Optional[List[str]] = []
    achievements: Optional[List[str]] = []
    daily_reflection: Optional[str] = None
    created_at: Optional[datetime] = None

class Todo(BaseModel):
    id: Optional[str] = None
    text: str
    completed: bool = False
    date: str
    priority: str = "medium"
    created_at: Optional[datetime] = None

class HabitEntry(BaseModel):
    id: Optional[str] = None
    date: str
    habit_name: str
    completed: bool = False
    created_at: Optional[datetime] = None

# API endpoints
@app.get("/api/health")
async def health():
    return {"status": "healthy", "message": "Spiderwick Diary API is running"}

# Diary Entries endpoints
@app.get("/api/diary-entries")
async def get_diary_entries(
    limit: int = 50,
    category: Optional[str] = None,
    tag: Optional[str] = None
):
    query = {}
    if category:
        query["category"] = category
    if tag:
        query["tags"] = {"$in": [tag]}
    
    entries = list(diary_entries.find(query).sort("date", -1).limit(limit))
    for entry in entries:
        entry["_id"] = str(entry["_id"])
    return {"entries": entries}

@app.post("/api/diary-entries")
async def create_diary_entry(entry: DiaryEntry):
    entry_dict = entry.dict()
    entry_dict["id"] = str(uuid.uuid4())
    entry_dict["created_at"] = datetime.now()
    
    result = diary_entries.insert_one(entry_dict)
    entry_dict["_id"] = str(result.inserted_id)
    return {"message": "Entry created successfully", "entry": entry_dict}

@app.get("/api/diary-entries/{entry_id}")
async def get_diary_entry(entry_id: str):
    entry = diary_entries.find_one({"id": entry_id})
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    entry["_id"] = str(entry["_id"])
    return entry

@app.put("/api/diary-entries/{entry_id}")
async def update_diary_entry(entry_id: str, entry: DiaryEntry):
    entry_dict = entry.dict()
    del entry_dict["id"]
    
    result = diary_entries.update_one(
        {"id": entry_id},
        {"$set": entry_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    
    return {"message": "Entry updated successfully"}

@app.delete("/api/diary-entries/{entry_id}")
async def delete_diary_entry(entry_id: str):
    result = diary_entries.delete_one({"id": entry_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    return {"message": "Entry deleted successfully"}

# Personal Development endpoints
@app.get("/api/personal-development")
async def get_dev_entries(limit: int = 30):
    entries = list(dev_tracking.find().sort("date", -1).limit(limit))
    for entry in entries:
        entry["_id"] = str(entry["_id"])
    return {"entries": entries}

@app.post("/api/personal-development")
async def create_dev_entry(entry: PersonalDevEntry):
    entry_dict = entry.dict()
    entry_dict["id"] = str(uuid.uuid4())
    entry_dict["created_at"] = datetime.now()
    
    result = dev_tracking.insert_one(entry_dict)
    entry_dict["_id"] = str(result.inserted_id)
    return {"message": "Development entry created successfully", "entry": entry_dict}

@app.get("/api/personal-development/stats")
async def get_dev_stats():
    # Get recent entries for stats calculation
    recent_entries = list(dev_tracking.find().sort("date", -1).limit(30))
    
    # Calculate streaks, averages, etc.
    habit_streaks = {}
    mood_average = 0
    sleep_average = 0
    
    if recent_entries:
        # Calculate mood average
        mood_values = [entry.get("mood", 0) for entry in recent_entries if entry.get("mood")]
        mood_average = sum(mood_values) / len(mood_values) if mood_values else 0
        
        # Calculate sleep average
        sleep_values = [entry.get("sleep_hours", 0) for entry in recent_entries if entry.get("sleep_hours")]
        sleep_average = sum(sleep_values) / len(sleep_values) if sleep_values else 0
        
        # Calculate habit streaks (simplified)
        for entry in recent_entries:
            habits = entry.get("habits", {})
            for habit, completed in habits.items():
                if habit not in habit_streaks:
                    habit_streaks[habit] = 0
                if completed:
                    habit_streaks[habit] += 1
    
    return {
        "habit_streaks": habit_streaks,
        "mood_average": round(mood_average, 1),
        "sleep_average": round(sleep_average, 1),
        "total_entries": len(recent_entries)
    }

@app.get("/api/categories")
async def get_categories():
    categories = diary_entries.distinct("category")
    return {"categories": [cat for cat in categories if cat]}

@app.get("/api/tags")
async def get_tags():
    tags = diary_entries.distinct("tags")
    all_tags = []
    for tag_list in tags:
        if tag_list:
            all_tags.extend(tag_list)
    return {"tags": list(set(all_tags))}

# Todo endpoints
@app.get("/api/todos")
async def get_todos(date: Optional[str] = None):
    query = {}
    if date:
        query["date"] = date
    
    todos_list = list(todos.find(query).sort("created_at", -1))
    for todo in todos_list:
        todo["_id"] = str(todo["_id"])
    return {"todos": todos_list}

@app.post("/api/todos")
async def create_todo(todo: Todo):
    todo_dict = todo.dict()
    todo_dict["id"] = str(uuid.uuid4())
    todo_dict["created_at"] = datetime.now()
    
    result = todos.insert_one(todo_dict)
    todo_dict["_id"] = str(result.inserted_id)
    return {"message": "Todo created successfully", "todo": todo_dict}

@app.put("/api/todos/{todo_id}")
async def update_todo(todo_id: str, todo: Todo):
    todo_dict = todo.dict()
    del todo_dict["id"]
    
    result = todos.update_one(
        {"id": todo_id},
        {"$set": todo_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    return {"message": "Todo updated successfully"}

@app.delete("/api/todos/{todo_id}")
async def delete_todo(todo_id: str):
    result = todos.delete_one({"id": todo_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Todo not found")
    return {"message": "Todo deleted successfully"}

# Habit tracking endpoints  
@app.get("/api/habits")
async def get_habits(date: Optional[str] = None, days: int = 30):
    query = {}
    if date:
        query["date"] = date
    
    # Get recent habits for analysis
    habits_list = list(dev_tracking.find().sort("date", -1).limit(days))
    
    # Extract unique habits and their completion status
    habit_data = {}
    for entry in habits_list:
        entry_date = entry.get("date")
        habits = entry.get("habits", {})
        for habit_name, completed in habits.items():
            if habit_name not in habit_data:
                habit_data[habit_name] = []
            habit_data[habit_name].append({
                "date": entry_date,
                "completed": completed
            })
    
    return {"habits": habit_data}

@app.post("/api/habits/toggle")
async def toggle_habit(data: dict):
    habit_name = data.get("habit_name")
    date_str = data.get("date")
    
    if not habit_name or not date_str:
        raise HTTPException(status_code=400, detail="habit_name and date are required")
    
    # Find existing entry for the date
    existing_entry = dev_tracking.find_one({"date": date_str})
    
    if existing_entry:
        # Update existing entry
        habits = existing_entry.get("habits", {})
        habits[habit_name] = not habits.get(habit_name, False)
        
        result = dev_tracking.update_one(
            {"date": date_str},
            {"$set": {"habits": habits}}
        )
    else:
        # Create new entry
        new_entry = {
            "id": str(uuid.uuid4()),
            "date": date_str,
            "habits": {habit_name: True},
            "created_at": datetime.now()
        }
        result = dev_tracking.insert_one(new_entry)
    
    return {"message": "Habit toggled successfully", "habit_name": habit_name}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)