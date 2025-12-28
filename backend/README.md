# TODO List API

This is a simple TODO list application built with Angular for the frontend and .NET Web API for the backend. The application allows users to view, add, and delete items from their TODO list, with data managed in memory.

## Backend Overview

The backend is implemented using .NET Web API and provides the following endpoints:

- `GET /api/todos`: Retrieves the list of TODO items.
- `POST /api/todos`: Adds a new TODO item.
- `DELETE /api/todos/{id}`: Deletes a TODO item by its ID.

## Getting Started

### Prerequisites

- .NET SDK (latest version)
- A code editor (e.g., Visual Studio Code)

### Running the Backend

1. Navigate to the `backend` directory.
2. Restore the dependencies:
   ```
   dotnet restore
   ```
3. Run the application:
   ```
   dotnet run
   ```
4. The API will be available at `http://localhost:5000/api/todos`.

### Testing the API

You can use tools like Postman or curl to test the API endpoints.

## Contributing

Feel free to contribute to this project by submitting issues or pull requests. 

## License

This project is open-source and available under the MIT License.