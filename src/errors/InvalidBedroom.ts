export default class InvalidBedroom extends Error {
  readonly statusCode: number = 401;
  constructor(message: string) {
    super(message);
    this.name = 'InvalidBedroom';
  }
}