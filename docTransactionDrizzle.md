# Guide d’utilisation des transactions avec Drizzle ORM

Une transaction permet de regrouper plusieurs requêtes SQL. Par exemple, quand on supprime une garderie, on veut aussi supprimer son rapport. Si la suppression de la garderie échoue, il ne faut pas supprimer le rapport.

On utilise la méthode `transaction()` sur `db`, l’instance de Drizzle déjà dans le projet. Il faut l'utiliser dans les repositories pour suivre l'architecture de notre projet. Les repositories sont en charge de la gestion de la BD.

```typescript
import { db } from './db';
```

## Créer une transaction

On passe une fonction asynchrone à `db.transaction()`. Drizzle donne à cette fonction un objet `tx`, qu’on utilise pour exécuter les requêtes de la transaction.

```typescript
const resultat = await db.transaction(async (tx) => {
  // Exécuter les requêtes avec tx.
  return { message: 'Transaction réussie' };
});
```

Si la fonction se termine normalement, Drizzle valide les changements avec un **commit**. Si une erreur sort de la fonction, Drizzle annule les changements de la transaction avec un **rollback**. Le `return` permet de récupérer un résultat une fois la transaction validée.

Dans la transaction, on écrit `await tx.update(...)` ou `await tx.insert(...)`. Une requête exécutée avec `db` directement peut passer en dehors de la transaction.

## Exemple avec un déplacement de dinosaure

Dans le but d'améliorer nos connaissances avec des exemples concrets et divers, j'ai utilisé ChatGPT pour me faire un petit script utilisant un insert, un delete et un update dans une transaction. J'ai évidemment utilisé des dinosaures pour me représenter.

```typescript
import { eq } from 'drizzle-orm';
import { db } from './db';
import { dinosaurs } from './schema';

// On suppose que le T. rex a l'ID 1 et le Tricératops l'ID 2.
await db.transaction(async (tx) => {
  // 1. INSERT — Ajouter un Vélociraptor
  await tx.insert(dinosaurs).values({
    name: 'Vélociraptor',
    diet: 'carnivore',
  });

  // 2. UPDATE — Renommer le T. rex
  await tx.update(dinosaurs)
    .set({ name: 'Tyrannosaurus rex' })
    .where(eq(dinosaurs.id, 1));

  // 3. DELETE — Supprimer le Tricératops
  await tx.delete(dinosaurs)
    .where(eq(dinosaurs.id, 2));
});
```

Comme vous pouvez le voir, vous n'avez pas besoin d'écrire commit, rollback ou return pour que la transaction fonctionne ou échoue. Si une des requêtes ne fonctionne pas, la transaction fera un rollback automatique. Si la transaction arrive à son accolade fermante sans erreur, un commit automatique va se produire. De plus, le return sert seulement à se procurer une information à la fin de la transaction si nécessaire.

## Exemple utilisant mon code Quadrivago

Je vais vous présenter comment j'ai utilisé ce concept dans mon code afin de minimiser les erreurs possibles pendant mes réservations.

##### BedroomService **Pas le script complet**

```typescript
async bookRoom(data: BookBedroomRequest): Promise<Bedroom> {
  const roomToBook = await this.getBedroomById(data.roomId)
  const start = data.dateStart.getTime();
  const end = data.dateEnd.getTime();
  const availableStart = roomToBook.dateAvailableStart.getTime();
  const availableEnd = roomToBook.dateAvailableEnd.getTime();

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
}
```

##### La méthode dans bedroomRepository

```typescript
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
        throw Object.assign(
          new Error('La plage de disponibilité a changé.')
        );
      }

      if (available.length > 0) {
        await tx.insert(bedrooms).values(available);
      }

      return reserved;
    });
  }
```

`bookRoom` vérifie que les dates demandées sont dans la période disponible et prépare trois bedrooms : avant, pendant et après la réservation. `transactionBooking` réserve la room demandée si la chambre est toujours disponible aux mêmes dates, puis ajoute les deux rooms restantes. Si une erreur survient, Drizzle annule tous les changements de la transaction.

**Comment fonctionne le update?**

* update() : Sélectionne la table bedrooms à modifier.
* set() : Définit les valeurs à changer.
* where() : Trouve la chambre avec des conditions.
* and() : Groupe toutes les conditions.
* eq() : Vérifie qu’une colonne est égale à la valeur.

[Documentation officielle de Drizzle ORM sur les transactions](https://orm.drizzle.team/docs/transactions) |
[L'exemple de dinosaure de ChatGPT](https://chatgpt.com/share/6b163499-ad18-83ea-ae4c-e5844853e3c1)

***Crédit à Mathieu pour l'inspiration de sa documentation!!!***