export default class InvalideDatesBedroom extends Error {
  readonly statusCode: number = 400;
  constructor(message: string) {
    super(message);
    this.name = 'InvalidDatesBedroom';
  }
}