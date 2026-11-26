export interface Login {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface Register {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
}
export interface RegisterResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}