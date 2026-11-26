import { Router } from 'express';
import { TodoController } from '../controllers/todo.controller';

export const createTodoRoutes = (): Router => {
  
  const todoController = new TodoController();
  
  const router = Router();

  router.get('/getAll', todoController.getAllTodos);
  router.get('/get/:id', todoController.getTodoById);
  router.post('/create', todoController.createTodo);
  router.patch('/update/:id', todoController.updateTodo);
  router.delete('/delete/:id', todoController.deleteTodo);
  // Ajouter les routes pour le patch et le delete
  return router;
};