export interface TodoItem {
    id: number;
    title: string;
    completed: boolean;
    // ISO string
    createdAt?: string;
    // optional description for the todo
    description?: string;
    // optional category selected from the listbox
    category?: string;
    // optional status
    status?: string;
}