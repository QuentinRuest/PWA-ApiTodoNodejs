import { Router } from 'express';
import { BedroomController } from '../controllers/bedroom.controller';
import admin from '../middleware/admin.middleware';
import checkBank from '../middleware/checkBank.middleware';

export const createBedroomRoutes = (): Router => {
  
  const bedroomController = new BedroomController();
  
  const router = Router();

  router.get('/getAll', bedroomController.getAllBedrooms);
  router.get('/get/:id', bedroomController.getBedroomById);
  router.post('/create', bedroomController.createBedroom);
  router.post('/bedroom/hotel', admin, bedroomController.getHotelRooms);
  router.post('/bedroom/book', admin, bedroomController.bookRoom);
  router.post('/bedroom/book/hotel', admin, bedroomController.bookRoomHotel);
  router.post('/bedroom/transaction/start', bedroomController.startTransaction);
  router.post('/payment/:transactionId', checkBank, bedroomController.confirmTransaction);
  router.post('/bedroom/sendInfoToHotel', admin, bedroomController.sendInfoToHotel);
  return router;
};