import { Membership, CreateMembershipDTO, UpdateMembershipDTO } from '../models/Membership';

export interface IMembershipRepository {
  create(membership: CreateMembershipDTO): Promise<Membership>;
  findById(membershipId: number): Promise<Membership | null>;
  findByUserId(userId: number): Promise<Membership | null>;
  findActiveByUserId(userId: number): Promise<Membership | null>;
  update(membershipId: number, data: UpdateMembershipDTO): Promise<Membership | null>;
  updateBlockedAmount(membershipId: number, amount: number): Promise<void>;
  findExpiring(daysBeforeExpiry: number): Promise<Membership[]>;
  findAll(): Promise<Membership[]>;
}
