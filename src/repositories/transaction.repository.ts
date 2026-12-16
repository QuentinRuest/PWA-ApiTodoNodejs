import { eq } from 'drizzle-orm';
import { db } from '../db/connection';
import { transactions } from '../db/schema';

export class TransactionRepository {
  async findByTransactionId(transactionId: string) {
    const result = await db.select().from(transactions).where(eq(transactions.transactionId, transactionId)).limit(1);
    return result.length > 0 ? result[0] : null;
  }

  async createPending(id: string, transactionId: string, totalPrice: number) {
    await db.insert(transactions).values({
      id,
      transactionId,
      totalPrice,
      status: 'pending',
      isCanceled: false,
    });
  }

  async approve(transactionId: string, amountCents: number): Promise<boolean> {
    return db.transaction(async tx => {
      const [payment] = await tx
        .select()
        .from(transactions)
        .where(eq(transactions.transactionId, transactionId))
        .for('update');

      if (
        !payment ||
        payment.isCanceled ||
        Math.round(payment.totalPrice * 100) !== amountCents
      ) {
        return false;
      }

      if (payment.status === 'approved') return true;
      if (payment.status !== 'pending') return false;

      await tx.update(transactions)
        .set({ status: 'approved' })
        .where(eq(transactions.id, payment.id));

      return true;
    });
  }
}