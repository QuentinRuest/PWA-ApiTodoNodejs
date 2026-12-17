import { and, desc, eq } from 'drizzle-orm';
import { bedrooms } from '../db/schema';
import { Bedroom, CreateBedroomRequest } from '../types/bedroom.types';
import { db } from '../db/connection';


export class BedroomRepository {

  async findAll(): Promise<Bedroom[]> {
    const result = await db.select().from(bedrooms);
    return result.map(this.mapToBedroom);
  }

  async findById(id: string): Promise<Bedroom> {
    const result = await db.select().from(bedrooms).where(eq(bedrooms.id, id)).limit(1);
    return this.mapToBedroom(result[0])
  }

  async create(bedroom: Bedroom): Promise<Bedroom> {
    await db.insert(bedrooms).values(bedroom);

    const result = await this.findById(bedroom.id);
    if (!result) {
      throw new Error('Failed to create bedroom');
    }
    return result;
  }
  async update(id: string, bedroom: Partial<Bedroom>): Promise<Bedroom> {
      await this.findById(id); // throw si le todo n'existe pas
      await db.update(bedrooms).set(bedroom).where(eq(bedrooms.id, id));
      return this.findById(id) as Promise<Bedroom>;
    }
  private mapToBedroom(row: any): Bedroom {
    return {
      id: row.id,
      bedroomNumber: row.bedroomNumber,
      sizeM2: row.sizeM2,
      bed1: row.bed1,
      bed2: row.bed2,
      price: row.price,
      isAvailable: row.isAvailable,
      dateAvailableStart: row.dateAvailableStart,
      dateAvailableEnd: row.dateAvailableEnd,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
  async findByBedroomNumber(bedroomNumber: number): Promise<Bedroom | null> {
    const result = await db.select().from(bedrooms).where(eq(bedrooms.bedroomNumber, bedroomNumber)).limit(1);
    return result.length > 0 ? this.mapToBedroom(result[0]) : null;
  }
  async transactionBooking( original: Bedroom, reserved: Bedroom, available: Bedroom[]): Promise<Bedroom> {
    return db.transaction(async (tx) => {
      const [result] = await tx
        .update(bedrooms)
        .set({
          isAvailable: false,
          userId: reserved.userId,
          dateAvailableStart: reserved.dateAvailableStart,
          dateAvailableEnd: reserved.dateAvailableEnd,
          updatedAt: reserved.updatedAt,
        })
        .where(
          and(
            eq(bedrooms.id, original.id),
            eq(bedrooms.isAvailable, true),
            eq(bedrooms.dateAvailableStart, original.dateAvailableStart),
            eq(bedrooms.dateAvailableEnd, original.dateAvailableEnd),
          ),
        );

      if (result.affectedRows === 0) {
        throw new Error('La plage de disponibilité a changé.')
      }

      if (available.length > 0) {
        await tx.insert(bedrooms).values(available);
      }

      return reserved;
    });
  }
  async findReservationsByUserId(userId: string): Promise<Bedroom[]> {
    const rows = await db
      .select()
      .from(bedrooms)
      .where(and(
        eq(bedrooms.userId, userId),
        eq(bedrooms.isAvailable, false),
      ))
      .orderBy(desc(bedrooms.dateAvailableStart));

    return rows.map(row => this.mapToBedroom(row));
  }
}