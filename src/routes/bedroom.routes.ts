import { Router } from 'express';
import { BedroomController } from '../controllers/bedroom.controller';

export const createBedroomRoutes = (): Router => {
  
  const bedroomController = new BedroomController();
  
  const router = Router();

  router.get('/getAll', bedroomController.getAllBedrooms);
  router.get('/get/:id', bedroomController.getBedroomById);
  router.post('/create', bedroomController.createBedroom);
  router.get('/bedroom/hotel', bedroomController.getHotelRooms);
  router.post('/bedroom/book', bedroomController.bookRoom);
  return router;
};