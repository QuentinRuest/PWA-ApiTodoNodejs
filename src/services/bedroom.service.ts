import { BedroomRepository } from '../repositories/bedroom.repository';
import { v4 as uuidv4 } from 'uuid';
import { Bedroom, BookAdminBedroomResquest, BookBedroomRequest, CreateBedroomRequest} from '../types/bedroom.types';
import InvalidBedroom from '../errors/InvalidBedroom';
import InvalideDatesBedroom from '../errors/InvalideDatesBedroom';
import OutOfRangeBooking from '../errors/OutOfRangeBooking';

const bedroomRepository = new BedroomRepository();

export class BedroomService {

  async getAllBedrooms(): Promise<Bedroom[]> {
    return await bedroomRepository.findAll();
  }

  async getBedroomById(id: string): Promise<Bedroom> {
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
      sizeM2: data.sizeM2,
      bed1: data.bed1,
      bed2: data.bed2,
      price: data.price,
      isAvailable: data.isAvailable,
      dateAvailableStart: new Date(data.dateAvailableStart),
      dateAvailableEnd: new Date(data.dateAvailableEnd),
      createdAt: now,
      updatedAt: now
    };
    // On appel le repo pour créer le lit.
    // Ensuite, on retourne le lit créé au contrôleur.
    return await bedroomRepository.create(bedroom);
  }

  async getHotelRooms(DateStart: Date, DateEnd: Date): Promise<unknown> {
    const url = process.env.HOTEL2_ROOMS_URL;
    const appId = process.env.HOTEL2_APP_ID;
    const clientId = process.env.HOTEL2_CLIENT_ID;

    if (!url || !appId || !clientId) {
      throw new Error("La configuration de l’API de l’hôtel est incomplète.");
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-app-id": appId,
        "x-client-id": clientId,
      },
      body: JSON.stringify({
        startDate: DateStart,
        endDate: DateEnd
      })
    })

    if (!response.ok) {
      throw new Error(`L’API de l’hôtel a répondu avec le statut ${response.status}.`);
    }

    return response.json();
  }
  async bookRoom(data: BookBedroomRequest): Promise<Bedroom> {
    const roomToBook = await this.getBedroomById(data.roomId)
    const start = data.dateStart.getTime();
    const end = data.dateEnd.getTime();
    const availableStart = roomToBook.dateAvailableStart.getTime();
    const availableEnd = roomToBook.dateAvailableEnd.getTime();

    if (!start || !end || start >= end) {
      throw Object.assign(
        new InvalideDatesBedroom('Invalid date range.'),
      );
    }
    if (!roomToBook.isAvailable || start < availableStart || end > availableEnd) {
      throw Object.assign(
        new OutOfRangeBooking('Date range is out of available period.'),
      );
    }
    if(start > availableStart && end == availableEnd){
      const ReservedRoom = {
        ...roomToBook,
        dateAvailableStart: new Date(start),
        isAvailable: false,
        userId: data.userId
      };
      const Room = {
        ...roomToBook,
        id: uuidv4(),
        dateAvailableEnd: new Date(start),
      }
      return bedroomRepository.transactionBooking(
        roomToBook,
        ReservedRoom,
        [Room]
      );
    }
    if(start == availableStart && end < availableEnd){
      const ReservedRoom = {
        ...roomToBook,
        dateAvailableEnd: new Date(end),
        isAvailable: false,
        userId: data.userId
      };
      const Room = {
        ...roomToBook,
        id: uuidv4(),
        dateAvailableStart: new Date(end),
      }
      return bedroomRepository.transactionBooking(
        roomToBook,
        ReservedRoom,
        [Room]
      );
    }
    if(start > availableStart && end < availableEnd){
      const ReservedRoom = {
        ...roomToBook,
        dateAvailableStart: new Date(start),
        dateAvailableEnd: new Date(end),
        isAvailable: false,
        userId: data.userId
      };
      const RoomBefore = {
        ...roomToBook,
        id: uuidv4(),
        dateAvailableEnd: new Date(start),
      }
      const RoomAfter = {
        ...roomToBook,
        id: uuidv4(),
        dateAvailableStart: new Date(end),
      }
      return bedroomRepository.transactionBooking(
        roomToBook,
        ReservedRoom,
        [RoomBefore, RoomAfter]
      );
    }
    //Si pour la durée total de l'availability
    const Room = {
        ...roomToBook,
        isAvailable: false,
        userId: data.userId
    };
    return bedroomRepository.transactionBooking(roomToBook, Room, []);
  }
  async bookRoomHotel(data: BookAdminBedroomResquest): Promise<unknown> {
    const url = process.env.ADD_HOTEL2_ROOMS_URL;
    const appId = process.env.HOTEL2_APP_ID;
    const clientId = process.env.HOTEL2_CLIENT_ID;

    if (!url || !appId || !clientId) {
      throw new Error("La configuration de l’API de l’hôtel est incomplète.");
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-app-id": appId,
        "x-client-id": clientId,
      },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error(`L’API de l’hôtel a répondu avec le statut ${response.status}.`);
    }

    return response.json();
  }

  async startTransaction(ClientToken: string, amount: number, description: string): Promise<string> {
    const url = process.env.BANK_TRANSACTION_URL;
    const appId = process.env.BANK_APP_ID;
    const clientId = process.env.BANK_CLIENT_ID;

    if (!url || !appId || !clientId) {
      throw new Error("La configuration de l’API de la banque est incomplète.");
    }
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ClientToken}`,
        "x-app-id": appId,
        "x-client-id": clientId,
      },
      body: JSON.stringify({
        amount: amount,
        description: description
      })
    })

    if (!response.ok) {
      throw new Error(`L’API de la bank a répondu avec le statut ${response.status}.`);
    }

    const data : any = await response.json();
    return data.transactionId;

  }

  async confirmTransaction(ClientToken: string, transactionId: string): Promise<boolean> {
    const url = process.env.BANK_CONFIRM_TRANSACTION_URL;
    const appId = process.env.BANK_APP_ID;
    const clientId = process.env.BANK_CLIENT_ID;

    if (!url || !appId || !clientId) {
      throw new Error("La configuration de l’API de la banque est incomplète.");
    }
    const response = await fetch(url + transactionId, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ClientToken}`,
        "x-app-id": appId,
        "x-client-id": clientId,
      }
    })

    if (!response.ok) {
      throw new Error(`L’API de la bank a répondu avec le statut ${response.status}.`);
    }
    const data : any = await response.json();
    return data.status === "success";
  }
}

