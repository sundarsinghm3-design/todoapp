import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './todo/todo.service';
import { TodoItem } from './models/todo-item';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'TODO List Application';
  todos = [] as any[];
  newTodo = '';
  newTodoDescription = '';
  newTodoCategory = '';
  newTodoStatus = '';
  lastSaved: any = null;
  // text announced for screen readers when a save completes
  savedMessage = '';

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.loadTodos();
  }

  addTodo() {
    if (this.newTodo.trim()) {
      const payload: TodoItem = {
        id: Date.now(),
        title: this.newTodo,
        completed: false,
        createdAt: new Date().toISOString(),
        description: this.newTodoDescription || undefined,
        category: this.newTodoCategory || undefined,
        status: this.newTodoStatus || undefined
      } as any;

      this.todoService.addTodo(payload).subscribe(result => {
        const saved = result || payload;
        if (saved) {
          this.lastSaved = saved;
          // clear the saved banner after 5s
          setTimeout(() => this.lastSaved = null, 5000);
          // set ARIA message for screen readers
          this.savedMessage = `${(this.lastSaved?.Title ?? this.lastSaved?.title ?? this.lastSaved?.text) || 'Todo'} saved`;
          // clear the message a bit later
          setTimeout(() => this.savedMessage = '', 3000);

          // Optimistically add the saved item to the local list so it appears immediately
          const normalizedSaved = this.normalizeTodo(saved) as any;
          // mark the optimistic item as new so it animates when added
          normalizedSaved.justAdded = true;
          setTimeout(() => normalizedSaved.justAdded = false, 420);
          // remove any previous item with same id then prepend
          this.todos = [normalizedSaved, ...this.todos.filter(t => t.id !== normalizedSaved.id)];

          // Also refresh from server (best-effort) to keep in sync
          this.loadTodos();

          this.newTodo = '';
          this.newTodoDescription = '';
          this.newTodoCategory = '';
          this.newTodoStatus = '';
        } else {
          console.error('Failed to save todo to backend');
        }
      });
    }
  }

  deleteTodo(item: any) {
    // if item has an id, call API; otherwise remove locally
    const id = item?.id;
    if (id) {
      // mark item removing to play animation, then delete after animation completes
      const t = this.todos.find(x => x.id === id) as any;
      if (t) {
        t.removing = true;
        // after animation duration remove locally and call backend
        setTimeout(() => {
          this.todos = this.todos.filter(x => x.id !== id);
          this.todoService.deleteTodo(id).subscribe(() => this.loadTodos());
        }, 380);
      } else {
        this.todoService.deleteTodo(id).subscribe(() => this.loadTodos());
      }
    } else {
      this.todos = this.todos.filter(t => t !== item);
    }
  }

  editTodo(todo: any) {
    // Set editing mode and store original values for potential cancellation
    todo.editing = true;
    todo.editText = todo.text || todo.title || '';
    todo.editDescription = todo.description || '';
    todo.editCategory = todo.category || '';
    todo.editStatus = todo.status || '';
  }

  saveTodoEdit(todo: any) {
    if (!todo.editText || todo.editText.trim() === '') {
      return;
    }

    // Prepare the data payload for the backend
    const updatedTodo = {
      Id: todo.id,
      Title: todo.editText.trim(),              // ← Title field
      Description: todo.editDescription || '',  // ← Description field
      Category: todo.editCategory || '',        // ← Category field
      Status: todo.editStatus || '',           // ← Status field
      IsCompleted: todo.isCompleted || false,  // ← Completion status
      CreatedAt: todo.createdAt || new Date().toISOString()
    };

    console.log('Posting to backend:', updatedTodo);

    this.todoService.updateTodo(todo.id, updatedTodo).subscribe({
      next: (response) => {
        console.log('Backend response:', response);
        if (response) {
          // Update local todo with saved values
          todo.text = updatedTodo.Title;
          todo.title = updatedTodo.Title;
          todo.description = updatedTodo.Description;
          todo.category = updatedTodo.Category;
          todo.status = updatedTodo.Status;
          todo.editing = false;
          
          // Clean up edit properties
          delete todo.editText;
          delete todo.editDescription;
          delete todo.editCategory;
          delete todo.editStatus;
          
          console.log('✅ Todo successfully updated!');
          // Refresh from server to ensure sync
          this.loadTodos();
        } else {
          console.error('❌ Failed to update todo: No response');
          alert('Failed to save changes. Server returned no response.');
        }
      },
      error: (error) => {
        console.error('❌ Error updating todo:', error);
        alert(`Failed to save changes: ${error.error?.message || error.message || 'Server error'}`);
      }
    });
  }

  cancelTodoEdit(todo: any) {
    // Cancel editing and clean up edit properties
    todo.editing = false;
    delete todo.editText;
    delete todo.editDescription;
    delete todo.editCategory;
    delete todo.editStatus;
  }

  loadTodos() {
    this.todoService.getTodos().subscribe(list => {
      // mark items as freshly loaded so we can animate them briefly
      this.todos = (list || []).map((item: any) => {
        const t = this.normalizeTodo(item) as any;
        t.justAdded = true;
        // remove the flag after the animation completes
        setTimeout(() => t.justAdded = false, 420);
        return t;
      });
    });
  }

  // keep normalization in one place so both loadTodos and optimistic updates match
  private normalizeTodo(item: any) {
    return {
      id: item.Id ?? item.id,
      title: item.Title ?? item.title ?? item.text,
      text: item.Title ?? item.title ?? item.text,
      description: item.Description ?? item.description,
      category: item.Category ?? item.category,
      status: item.Status ?? item.status,
      createdAt: item.CreatedAt ?? item.createdAt
    };
  }
}