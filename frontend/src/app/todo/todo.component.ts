import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './todo.service';
import { TodoItem } from '../models/todo-item';

@Component({
  selector: 'app-todo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo.component.html',
  styleUrls: ['./todo.component.css']
})
export class TodoComponent implements OnInit {
  todoItems: TodoItem[] = [];
  newTodoTitle: string = '';
  newTodoDescription: string = '';
  newTodoCategory: string = '';
  newTodoStatus: string = '';
  saving = false;
  errorMessage: string | null = null;

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.loadTodos();
  }

  loadTodos(): void {
    this.todoService.getTodos().subscribe(list => this.todoItems = list);
  }

  addTodo(): void {
    if (this.newTodoTitle.trim()) {
      const todo: TodoItem = {
        id: Date.now(),
        title: this.newTodoTitle,
        completed: false,
        createdAt: new Date().toISOString(),
        description: this.newTodoDescription || undefined,
        category: this.newTodoCategory || undefined
        ,
        status: this.newTodoStatus || undefined
      };
      let saved = false;
      this.saving = true;
      this.errorMessage = null;
      this.todoService.addTodo(todo)
        .pipe(finalize(() => {
          // always reset saving; clear input only if save succeeded
          this.saving = false;
          if (saved) {
            this.newTodoTitle = '';
            this.newTodoDescription = '';
            this.newTodoCategory = '';
            this.newTodoStatus = '';
          }
        }))
        .subscribe(result => {
          saved = !!result;
          if (saved) {
            this.loadTodos();
          } else {
            this.errorMessage = 'Failed to save todo';
          }
        }, err => {
          this.errorMessage = 'Failed to save todo';
        });
    }
  }

  deleteTodo(id: number): void {
    let deleted = false;
    this.saving = true;
    this.errorMessage = null;
    this.todoService.deleteTodo(id)
      .pipe(finalize(() => {
        this.saving = false;
        if (deleted) {
          this.newTodoTitle = '';
          this.newTodoDescription = '';
          this.newTodoCategory = '';
        }
      }))
      .subscribe(() => {
        deleted = true;
        this.loadTodos();
      }, err => {
        this.errorMessage = 'Failed to delete todo';
      });
  }
}