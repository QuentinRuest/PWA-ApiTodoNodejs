import { Router } from 'express';
import { UserController } from '../controllers/user.controller';

export const createUserRoutes = (): Router => {
  
  const userController = new UserController();
  
  const router = Router();

  router.get('/getAll', userController.getAllUsers);
  router.get('/get/:id', userController.getUserById);
  router.post('/create', userController.createUser);
  router.patch('/update/:id', userController.updateUser);
  router.delete('/delete/:id', userController.deleteUser);
  // Ajouter les routes pour le patch et le delete
  return router;
};