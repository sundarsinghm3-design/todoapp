# TODO List Application

This project is a simple TODO list application that consists of a frontend built with Angular and a backend powered by .NET Web API. The application allows users to view, add, and delete items from their TODO list, with all data managed in memory.

## Project Structure

The project is organized into two main parts: `frontend` and `backend`.

### Frontend

The frontend is developed using Angular and includes the following key files:

- **angular.json**: Configuration settings for the Angular project.
- **package.json**: Lists dependencies and scripts for the Angular application.
- **tsconfig.json**: TypeScript configuration file.
- **src/**: Contains the source code for the Angular application.
  - **main.ts**: Entry point of the Angular application.
  - **index.html**: Main HTML file for the application.
  - **styles.css**: Global styles for the application.
  - **app/**: Contains the main application module and components.
    - **app.module.ts**: Defines the root module.
    - **app.component.ts**: Root component of the application.
    - **app.component.html**: Template for the root component.
    - **todo/**: Contains the TODO component and service.
      - **todo.component.ts**: Manages the TODO list display and functionality.
      - **todo.component.html**: Template for the TODO component.
      - **todo.service.ts**: Service for managing TODO items in memory.
    - **models/**: Contains the data models.
      - **todo-item.ts**: Defines the structure of a TODO item.

### Backend

The backend is developed using .NET Web API and includes the following key files:

- **TodoApi.csproj**: Project file for the .NET Web API backend.
- **Program.cs**: Entry point of the .NET application.
- **appsettings.json**: Configuration settings for the .NET application.
- **Controllers/**: Contains the API controllers.
  - **TodoController.cs**: Handles HTTP requests related to TODO items.
- **Models/**: Contains the data models.
  - **TodoItem.cs**: Defines the structure of a TODO item for the backend.

## Getting Started

To get started with the application, follow these steps:

1. Clone the repository.
2. Navigate to the `frontend` directory and run `npm install` to install the Angular dependencies.
3. Navigate to the `backend` directory and run the .NET application.
4. Start the Angular application using `ng serve` and access it at `http://localhost:4200`.

## Features

- View TODO items
- Add new TODO items
- Delete existing TODO items

## License

This project is licensed under the MIT License.