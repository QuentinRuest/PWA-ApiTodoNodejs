export interface Bedroom {
  id: string;
  bedroomNumber: number;
  bedroomType: string;
  description: string;
  nbMaxClients: number;
  sizeM2: number;
  bed1: string;
  bed2?: string;
  price: number;
  isAvailable: boolean;
  dateAvailableStart: Date;
  dateAvailableEnd: Date;
  hotelName: string;
  createdAt: Date;
  updatedAt: Date;
}
export interface CreateBedroomRequest {
  bedroomNumber: number;
  bedroomType: string;
  description: string;
  nbMaxClients: number;
  sizeM2: number;
  bed1: string;
  bed2?: string;
  price: number;
  isAvailable: boolean;
  dateAvailableStart: Date;
  dateAvailableEnd: Date;
  hotelName: string;
}