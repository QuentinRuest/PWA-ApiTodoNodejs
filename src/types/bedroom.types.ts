export interface Bedroom {
  id: string;
  bedroomNumber: number;
  sizeM2: number;
  bed1: string;
  bed2?: string;
  price: number;
  isAvailable: boolean;
  dateAvailableStart: Date;
  dateAvailableEnd: Date;
  createdAt: Date;
  updatedAt: Date;
  userId?: string;
}
export interface CreateBedroomRequest {
  bedroomNumber: number;
  sizeM2: number;
  bed1: string;
  bed2?: string;
  price: number;
  isAvailable: boolean;
  dateAvailableStart: Date;
  dateAvailableEnd: Date;
}
export interface BookBedroomRequest {
  dateStart: Date;
  dateEnd: Date;
  userId: string
  roomId: string
}