import requests
import sys
import json
from datetime import datetime, date
import uuid

class SpiderwickAPITester:
    def __init__(self, base_url="https://f63bf479-3228-49b5-924d-7c3aed1918b8.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_diary_id = None
        self.created_dev_id = None
        self.created_todo_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_endpoint(self):
        """Test health check endpoint"""
        return self.run_test("Health Check", "GET", "api/health", 200)

    def test_create_diary_entry(self):
        """Test creating a diary entry"""
        test_entry = {
            "title": "Test Diary Entry",
            "content": "This is a test entry for the mystical diary. It contains thoughts about magical creatures and spells.",
            "date": date.today().isoformat(),
            "category": "Magic",
            "tags": ["test", "magic", "creatures"]
        }
        
        success, response = self.run_test(
            "Create Diary Entry", "POST", "api/diary-entries", 200, data=test_entry
        )
        
        if success and 'entry' in response:
            self.created_diary_id = response['entry'].get('id')
            print(f"   Created diary entry with ID: {self.created_diary_id}")
        
        return success

    def test_get_diary_entries(self):
        """Test getting all diary entries"""
        return self.run_test("Get Diary Entries", "GET", "api/diary-entries", 200)

    def test_get_single_diary_entry(self):
        """Test getting a single diary entry by ID"""
        if not self.created_diary_id:
            print("❌ Skipping - No diary entry ID available")
            return False
            
        return self.run_test(
            "Get Single Diary Entry", "GET", f"api/diary-entries/{self.created_diary_id}", 200
        )

    def test_create_dev_entry(self):
        """Test creating a personal development entry"""
        test_dev_entry = {
            "date": date.today().isoformat(),
            "habits": {"meditation": True, "exercise": False, "reading": True},
            "mood": 8,
            "sleep_hours": 7.5,
            "goals_progress": {"learn_python": 75, "fitness": 60},
            "skills_practiced": ["coding", "meditation"],
            "achievements": ["completed a difficult task"],
            "daily_reflection": "Today was productive. I learned new things about FastAPI and felt accomplished."
        }
        
        success, response = self.run_test(
            "Create Development Entry", "POST", "api/personal-development", 200, data=test_dev_entry
        )
        
        if success and 'entry' in response:
            self.created_dev_id = response['entry'].get('id')
            print(f"   Created dev entry with ID: {self.created_dev_id}")
        
        return success

    def test_get_dev_entries(self):
        """Test getting personal development entries"""
        return self.run_test("Get Development Entries", "GET", "api/personal-development", 200)

    def test_get_dev_stats(self):
        """Test getting development statistics"""
        success, response = self.run_test("Get Development Stats", "GET", "api/personal-development/stats", 200)
        
        if success:
            # Verify stats structure
            expected_keys = ['habit_streaks', 'mood_average', 'sleep_average', 'total_entries']
            for key in expected_keys:
                if key not in response:
                    print(f"❌ Missing key in stats: {key}")
                    return False
            print("✅ Stats structure is correct")
        
        return success

    def test_get_categories(self):
        """Test getting categories"""
        return self.run_test("Get Categories", "GET", "api/categories", 200)

    def test_get_tags(self):
        """Test getting tags"""
        return self.run_test("Get Tags", "GET", "api/tags", 200)

    def test_diary_filtering(self):
        """Test diary entry filtering"""
        # Test category filtering
        success1, _ = self.run_test(
            "Filter by Category", "GET", "api/diary-entries", 200, 
            params={"category": "Magic"}
        )
        
        # Test tag filtering
        success2, _ = self.run_test(
            "Filter by Tag", "GET", "api/diary-entries", 200, 
            params={"tag": "test"}
        )
        
        return success1 and success2

    def test_create_todo(self):
        """Test creating a todo"""
        test_todo = {
            "text": "Test todo item",
            "completed": False,
            "date": date.today().isoformat(),
            "priority": "high"
        }
        
        success, response = self.run_test(
            "Create Todo", "POST", "api/todos", 200, data=test_todo
        )
        
        if success and 'todo' in response:
            self.created_todo_id = response['todo'].get('id')
            print(f"   Created todo with ID: {self.created_todo_id}")
        
        return success

    def test_get_todos(self):
        """Test getting todos"""
        return self.run_test("Get Todos", "GET", "api/todos", 200)

    def test_get_todos_by_date(self):
        """Test getting todos by date"""
        today = date.today().isoformat()
        return self.run_test(
            "Get Todos by Date", "GET", "api/todos", 200, 
            params={"date": today}
        )

    def test_update_todo(self):
        """Test updating a todo"""
        if not hasattr(self, 'created_todo_id') or not self.created_todo_id:
            print("❌ Skipping - No todo ID available")
            return False
            
        updated_todo = {
            "text": "Updated test todo item",
            "completed": True,
            "date": date.today().isoformat(),
            "priority": "medium"
        }
        
        return self.run_test(
            "Update Todo", "PUT", f"api/todos/{self.created_todo_id}", 200, data=updated_todo
        )

    def test_delete_todo(self):
        """Test deleting a todo"""
        if not hasattr(self, 'created_todo_id') or not self.created_todo_id:
            print("❌ Skipping - No todo ID available")
            return False
            
        return self.run_test(
            "Delete Todo", "DELETE", f"api/todos/{self.created_todo_id}", 200
        )

    def test_get_habits(self):
        """Test getting habits"""
        return self.run_test("Get Habits", "GET", "api/habits", 200)

    def test_toggle_habit(self):
        """Test toggling a habit"""
        habit_data = {
            "habit_name": "test_habit",
            "date": date.today().isoformat()
        }
        
        success, _ = self.run_test(
            "Toggle Habit", "POST", "api/habits/toggle", 200, data=habit_data
        )
        
        # Toggle it again to test the toggle functionality
        if success:
            success2, _ = self.run_test(
                "Toggle Habit Again", "POST", "api/habits/toggle", 200, data=habit_data
            )
            return success2
        
        return success

    def test_error_handling(self):
        """Test error handling for non-existent resources"""
        fake_id = str(uuid.uuid4())
        success, _ = self.run_test(
            "Get Non-existent Diary Entry", "GET", f"api/diary-entries/{fake_id}", 404
        )
        return success

def main():
    print("🧙‍♂️ Starting Spiderwick Chronicles API Tests...")
    print("=" * 60)
    
    tester = SpiderwickAPITester()
    
    # Run all tests
    test_methods = [
        tester.test_health_endpoint,
        tester.test_create_diary_entry,
        tester.test_get_diary_entries,
        tester.test_get_single_diary_entry,
        tester.test_create_dev_entry,
        tester.test_get_dev_entries,
        tester.test_get_dev_stats,
        tester.test_get_categories,
        tester.test_get_tags,
        tester.test_diary_filtering,
        tester.test_create_todo,
        tester.test_get_todos,
        tester.test_get_todos_by_date,
        tester.test_update_todo,
        tester.test_delete_todo,
        tester.test_get_habits,
        tester.test_toggle_habit,
        tester.test_error_handling
    ]
    
    for test_method in test_methods:
        try:
            test_method()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the backend implementation.")
        return 1

if __name__ == "__main__":
    sys.exit(main())