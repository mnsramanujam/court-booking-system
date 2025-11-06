// Open/Closed Principle: New booking rules can be added without modifying existing code
export interface IBookingRule {
  validate(userId: number, courtId: number, date: string, startTime: string, endTime: string): Promise<void>;
}
