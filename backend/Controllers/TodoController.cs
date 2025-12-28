using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Linq;
using System.IO;

namespace TodoApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TodoController : ControllerBase
    {
    // Persist data under workspace middleware/data/value.json as requested
    // Use Path.GetFullPath with '..' so the file is placed at ../middleware/data/value.json (relative to backend folder)
    private static readonly string DataFile = Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "middleware", "data", "value.json"));
    private static readonly object FileLock = new object();
    private static List<TodoItem> _todoItems = LoadFromFile();

        [HttpGet]
        public ActionResult<IEnumerable<TodoItem>> GetTodoItems()
        {
            // return the current list (loaded from file at startup)
            return Ok(_todoItems);
        }

        [HttpPost]
        public ActionResult<TodoItem> AddTodoItem([FromBody] TodoItem todoItem)
        {
            try
            {
                todoItem.Id = _todoItems.Count > 0 ? _todoItems.Max(x => x.Id) + 1 : 1;
                _todoItems.Add(todoItem);
                SaveToFile();
                return CreatedAtAction(nameof(GetTodoItems), new { id = todoItem.Id }, todoItem);
            }
            catch (System.Exception ex)
            {
                // Log and return generic 500 instead of letting the app crash
                System.Console.Error.WriteLine($"AddTodoItem error: {ex}");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpDelete("{id}")]
        public ActionResult DeleteTodoItem(int id)
        {
            try
            {
                var todoItem = _todoItems.FirstOrDefault(x => x.Id == id);
                if (todoItem == null)
                {
                    return NotFound();
                }

                _todoItems.Remove(todoItem);
                SaveToFile();
                return NoContent();
            }
            catch (System.Exception ex)
            {
                System.Console.Error.WriteLine($"DeleteTodoItem error: {ex}");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPut("{id}")]
        public ActionResult<TodoItem> UpdateTodoItem(int id, [FromBody] TodoItem updatedTodo)
        {
            try
            {
                // Log received data for debugging
                System.Console.WriteLine($"📥 Received PUT request for ID: {id}");
                System.Console.WriteLine($"📦 Title: '{updatedTodo.Title}'");
                System.Console.WriteLine($"📦 Description: '{updatedTodo.Description}'");
                System.Console.WriteLine($"📦 Category: '{updatedTodo.Category}'");
                System.Console.WriteLine($"📦 Status: '{updatedTodo.Status}'");
                System.Console.WriteLine($"📦 IsCompleted: {updatedTodo.IsCompleted}");

                var todoItem = _todoItems.FirstOrDefault(x => x.Id == id);
                if (todoItem == null)
                {
                    System.Console.WriteLine($"❌ Todo with ID {id} not found");
                    return NotFound();
                }

                // Update each field individually
                todoItem.Title = updatedTodo.Title;              // ← Title field saved
                todoItem.Description = updatedTodo.Description;  // ← Description field saved
                todoItem.Category = updatedTodo.Category;        // ← Category field saved
                todoItem.Status = updatedTodo.Status;           // ← Status field saved
                todoItem.IsCompleted = updatedTodo.IsCompleted; // ← Completion status saved
                // Keep the original creation date
                // todoItem.CreatedAt stays the same
                
                SaveToFile();
                System.Console.WriteLine($"✅ Todo ID {id} updated successfully");
                return Ok(todoItem);
            }
            catch (System.Exception ex)
            {
                System.Console.Error.WriteLine($"UpdateTodoItem error: {ex}");
                return StatusCode(500, "Internal server error");
            }
        }

        // --- File persistence helpers ---
        private static List<TodoItem> LoadFromFile()
        {
            try
            {
                var dir = Path.GetDirectoryName(DataFile);
                if (!Directory.Exists(dir)) Directory.CreateDirectory(dir);
                if (!System.IO.File.Exists(DataFile))
                {
                    System.IO.File.WriteAllText(DataFile, "[]");
                    return new List<TodoItem>();
                }

                var json = System.IO.File.ReadAllText(DataFile);
                var items = System.Text.Json.JsonSerializer.Deserialize<List<TodoItem>>(json);
                return items ?? new List<TodoItem>();
            }
            catch (System.Exception ex)
            {
                System.Console.Error.WriteLine($"LoadFromFile error: {ex}");
                return new List<TodoItem>();
            }
        }

        private static void SaveToFile()
        {
            try
            {
                lock (FileLock)
                {
                    var json = System.Text.Json.JsonSerializer.Serialize(_todoItems, new System.Text.Json.JsonSerializerOptions { WriteIndented = true });
                    System.IO.File.WriteAllText(DataFile, json);
                }
            }
            catch (System.Exception ex)
            {
                System.Console.Error.WriteLine($"SaveToFile error: {ex}");
                // do not rethrow; we want API to return error but keep the host alive
            }
        }
    }
}