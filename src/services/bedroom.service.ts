import { BedroomRepository } from '../repositories/bedroom.repository';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import { Bedroom, CreateBedroomRequest} from '../types/bedroom.types';
import InvalidBedroom from '../errors/InvalidBedroom';

const bedroomRepository = new BedroomRepository();

export class BedroomService {

  async getAllBedrooms(): Promise<Bedroom[]> {
    return await bedroomRepository.findAll();
  }

  async getBedroomById(id: string): Promise<Bedroom | null> {
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid bedroom ID');
    }
    return await bedroomRepository.findById(id);
  }

  async createBedroom(data: CreateBedroomRequest): Promise<Bedroom> {

    // Dans le service, on crée un bel objet tout propre à partir des données reçues.
    // On génère un ID unique pour l'utilisateur.
    const id = uuidv4();
    const now = new Date();
    // quand on crée un utilisateur, qu'est-ce qui est requis ?
    // qu'est-ce qui est optionnel (qu'on peut définir par défaut) ?
    const existingBedroom = await bedroomRepository.findByBedroomNumber(data.bedroomNumber);
    
        if (existingBedroom) {
        throw new InvalidBedroom('Bedroom number already exists')
        }
    
    const bedroom = {
      id,
      bedroomNumber: data.bedroomNumber,
      bedroomType: data.bedroomType,
      description: data.description,
      nbMaxClients: data.nbMaxClients,
      sizeM2: data.sizeM2,
      bed1: data.bed1,
      bed2: data.bed2,
      price: data.price,
      isAvailable: data.isAvailable,
      dateAvailableStart: new Date(data.dateAvailableStart),
      dateAvailableEnd: new Date(data.dateAvailableEnd),
      hotelName: data.hotelName,
      createdAt: now,
      updatedAt: now
    };
    // On appel le repo pour créer le lit.
    // Ensuite, on retourne le lit créé au contrôleur.
    return await bedroomRepository.create(bedroom);
  }
  
}

