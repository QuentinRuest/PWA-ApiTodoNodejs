import { eq } from 'drizzle-orm';
import { bedrooms } from '../db/schema';
import { Bedroom, CreateBedroomRequest } from '../types/bedroom.types';
import { db } from '../db/connection';

export class BedroomRepository {

  async findAll(): Promise<Bedroom[]> {
    const result = await db.select().from(bedrooms);
    return result.map(this.mapToBedroom);
  }

  async findById(id: string): Promise<Bedroom | null> {
    const result = await db.select().from(bedrooms).where(eq(bedrooms.id, id)).limit(1);
    return result.length > 0 ? this.mapToBedroom(result[0]) : null;
  }

  async create(bedroom: Bedroom): Promise<Bedroom> {
    await db.insert(bedrooms).values(bedroom);

    const result = await this.findById(bedroom.id);
    if (!result) {
      throw new Error('Failed to create bedroom');
    }
    return result;
  }
  
  private mapToBedroom(row: any): Bedroom {
    return {
      id: row.id,
      bedroomNumber: row.bedroomNumber,
      bedroomType: row.bedroomType,
      description: row.description,
      nbMaxClients: row.nbMaxClients,
      sizeM2: row.sizeM2,
      bed1: row.bed1,
      bed2: row.bed2,
      price: row.price,
      isAvailable: row.isAvailable,
      dateAvailableStart: row.dateAvailableStart,
      dateAvailableEnd: row.dateAvailableEnd,
      hotelName: row.hotelName,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
  async findByBedroomNumber(bedroomNumber: number): Promise<Bedroom | null> {
    const result = await db.select().from(bedrooms).where(eq(bedrooms.bedroomNumber, bedroomNumber)).limit(1);
    return result.length > 0 ? this.mapToBedroom(result[0]) : null;
  }
}