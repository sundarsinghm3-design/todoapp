import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TodoItem } from '../models/todo-item';
import { catchError, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  // backend is run on port 5000   in this workspace; adjust if you run backend on other ports
  private apiBase = 'http://localhost:5000/api/todo';

  constructor(private http: HttpClient) { }

  getTodos(): Observable<TodoItem[]> {
    return this.http.get<TodoItem[]>(this.apiBase)
      .pipe(catchError(err => {
        console.error('Failed to load todos from backend, returning empty list', err);
        return of([] as TodoItem[]);
      }));
  }

  addTodo(todo: TodoItem): Observable<TodoItem | null> {
    // Map to backend model property names (Title, IsCompleted, CreatedAt)
    const payload: any = {
      Title: (todo as any).title ?? (todo as any).Title ?? '',
      IsCompleted: (todo as any).completed ?? (todo as any).IsCompleted ?? false,
      CreatedAt: (todo as any).createdAt ?? (todo as any).CreatedAt ?? new Date().toISOString(),
      Description: (todo as any).description ?? (todo as any).Description ?? '',
      Category: (todo as any).category ?? (todo as any).Category ?? ''
    };
    // include status if provided
    if ((todo as any).status) payload.Status = (todo as any).status;

    return this.http.post<TodoItem>(this.apiBase, payload)
      .pipe(catchError(err => {
        console.error('Failed to add todo to backend', err);
        return of(null);
      }));
  }

  updateTodo(id: number, todo: any): Observable<TodoItem | null> {
    // Map frontend data to backend API format
    const payload: any = {
      Id: id,                                   // ← Todo ID
      Title: todo.Title || '',                  // ← Title field
      Description: todo.Description || '',      // ← Description field
      Category: todo.Category || '',            // ← Category field
      Status: todo.Status || '',               // ← Status field
      IsCompleted: todo.IsCompleted ?? false,  // ← Completion status
      CreatedAt: todo.CreatedAt || new Date().toISOString()
    };

    console.log('🚀 Sending HTTP PUT to:', `${this.apiBase}/${id}`);
    console.log('📦 Payload:', payload);

    return this.http.put<TodoItem>(`${this.apiBase}/${id}`, payload)
      .pipe(
        catchError(err => {
          console.error('❌ HTTP PUT failed:', err);
          console.error('Response status:', err.status);
          console.error('Response body:', err.error);
          return of(null);
        })
      );
  }

  deleteTodo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/${id}`)
      .pipe(catchError(err => {
        console.error('Failed to delete todo on backend', err);
        return of(undefined as void);
      }));
  }
}