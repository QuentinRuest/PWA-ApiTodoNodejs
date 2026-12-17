import { BedroomRepository } from '../repositories/bedroom.repository';
import { TransactionRepository } from '../repositories/transaction.repository';
import { v4 as uuidv4 } from 'uuid';
import { Bedroom, BookAdminBedroomResquest, BookBedroomRequest, CreateBedroomRequest, InfoHotel } from '../types/bedroom.types';
import InvalidBedroom from '../errors/InvalidBedroom';
import InvalideDatesBedroom from '../errors/InvalideDatesBedroom';
import OutOfRangeBooking from '../errors/OutOfRangeBooking';

const transactionRepository = new TransactionRepository();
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
    if (start > availableStart && end == availableEnd) {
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
    if (start == availableStart && end < availableEnd) {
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
    if (start > availableStart && end < availableEnd) {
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
    const start = new Date(data.startAt);
    const end = new Date(data.endAt);
    if (
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      end <= start
    ) {
      throw new InvalideDatesBedroom('Invalid date range.');
    }
    const rooms = await this.getHotelRooms(start, end) as {
      id: string;
      bedroomNumber: number;
      sizeInMeterSquare: number;
      bed1: string;
      bed2?: string | null;
    }[];

    const roomToBook = rooms.find(room => room.id === data.bedroomId);
    if (!roomToBook) {
      throw new Error('Chambre introuvable');
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-app-id": appId,
        "x-client-id": clientId,
      },
      body: JSON.stringify({
        bedroomId: data.bedroomId,
        nbClients: data.nbClients,
        startDate: start.toISOString().slice(0, 19),
        endDate: end.toISOString().slice(0, 19),
        totalPrice: data.totalPrice,
      }),
    })

    if (!response.ok) {
      throw new Error(`L’API de l’hôtel a répondu avec le statut ${response.status}.`);
    }
    const reservation = await response.json() as {
      id: string;
      startDate: string;
      endDate: string;
      totalPrice: number;
    };

    const bookedStart = new Date(reservation.startDate);
    const bookedEnd = new Date(reservation.endDate);
    const startDay = new Date(bookedStart);
    const endDay = new Date(bookedEnd);
    startDay.setUTCHours(0, 0, 0, 0);
    endDay.setUTCHours(0, 0, 0, 0);
    const nights = (endDay.getTime() - startDay.getTime()) / 86_400_000;

    if (!Number.isFinite(nights) || nights <= 0 ||
      !Number.isFinite(reservation.totalPrice) || reservation.totalPrice < 0) {
      throw new Error("Le reçu de l’hôtel ne permet pas de calculer le prix par nuit.");
    }

    await bedroomRepository.create({
      id: uuidv4(),
      bedroomNumber: roomToBook.bedroomNumber,
      sizeM2: roomToBook.sizeInMeterSquare,
      bed1: roomToBook.bed1,
      bed2: roomToBook.bed2 ?? undefined,
      price: Math.round((reservation.totalPrice / nights) * 100) / 100,
      isAvailable: true,
      dateAvailableStart: bookedStart,
      dateAvailableEnd: bookedEnd,
      createdAt: new Date(),
      updatedAt: new Date(),
      reservationId: reservation.id,
    });

    return reservation;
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

    const data = await response.json() as { transactionId?: unknown };
    const transactionId = data.transactionId;

    if (!transactionId || typeof transactionId !== 'string') {
      throw new Error('Invalid transaction ID received from bank API.');
    }

    await transactionRepository.createPending(uuidv4(), transactionId, amount);
    return transactionId;

  }

  async confirmTransaction(transactionId: string): Promise<boolean> {
    const transaction = await transactionRepository.findByTransactionId(transactionId);
    if (!transaction) {
      return false;
    }
    if (
      !transactionId ||
      transaction.status !== 'pending' ||
      typeof transaction.totalPrice !== 'number' ||
      !Number.isSafeInteger(transaction.totalPrice) ||
      transaction.totalPrice <= 0
    ) {
      return false;
    }

    return transactionRepository.approve(transactionId, transaction.totalPrice);
  }
  async sendInfoToHotel(data: InfoHotel): Promise<unknown> {
    const url = process.env.SEND_HOTEL2_INFO_URL;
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
  async getMyReservations(userId: string): Promise<Bedroom[]> {
    return bedroomRepository.findReservationsByUserId(userId);
  }
}

