public class TodoItem
{
    public int Id { get; set; }
    public string Title { get; set; }
    public bool IsCompleted { get; set; }
    // ISO 8601 timestamp for when the item was created
    public System.DateTime CreatedAt { get; set; }
    // optional description
    public string Description { get; set; }
    // optional category
    public string Category { get; set; }
    // optional status (e.g. Inprogress, Canceled, Completed)
    public string Status { get; set; }
}