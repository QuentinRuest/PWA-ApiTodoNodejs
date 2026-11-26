import { Request, Response, NextFunction } from 'express';
import { BedroomService } from '../services/bedroom.service';
import { CreateBedroomRequest } from '../types/bedroom.types';

const bedroomService = new BedroomService();

export class BedroomController {

  getAllBedrooms = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bedrooms = await bedroomService.getAllBedrooms();
      res.json(bedrooms);
    } catch (error) {
      next(error);
    }
  };

  getBedroomById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
        
        if (typeof id !== 'string') {
          res.status(400).json({ error: 'ID invalide' });
          return;
        }
      const bedroom = await bedroomService.getBedroomById(id);
      
      if (!bedroom) {
        res.status(404).json({ error: 'Bedroom not found' });
        return;
      }

      res.json(bedroom);
    } catch (error) {
      next(error);
    }
  };

  createBedroom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const bedroomRequest : CreateBedroomRequest = req.body;
    try {
      const bedroom = await bedroomService.createBedroom(bedroomRequest);
      res.status(201).json(bedroom);
    } catch (error) {
      next(error);
    }
  };
}