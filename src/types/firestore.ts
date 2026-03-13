import { z } from "zod";

// HH:mm フォーマットの正規表現
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ─── /users/{userId} ───────────────────────────────────────────────────────

export const UserSchema = z.object({
  displayName: z.string().min(1),
  email: z.string().email(),
  isParent: z.boolean(),
  isStaff: z.boolean(),
  childIds: z.array(z.string()),
  managedCardIds: z.array(z.string()),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserDocument = z.infer<typeof UserSchema>;

// ─── /children/{childId} ───────────────────────────────────────────────────

export const ChildSchema = z.object({
  displayName: z.string().min(1),
  parentIds: z.array(z.string()).min(1),
  activeCardId: z.string().nullable(),
  colorTheme: z.string().default("default"),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ChildDocument = z.infer<typeof ChildSchema>;

// ─── /childLoginTokens/{tokenId} ───────────────────────────────────────────

export const ChildLoginTokenSchema = z.object({
  childId: z.string().min(1),
  issuedBy: z.string().min(1),
  expiresAt: z.date(),
  used: z.boolean(),
  createdAt: z.date(),
});

export type ChildLoginTokenDocument = z.infer<typeof ChildLoginTokenSchema>;

// ─── /pointCards/{cardId} ──────────────────────────────────────────────────

export const PointCardSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  ownerUserIds: z.array(z.string()).min(1),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PointCardDocument = z.infer<typeof PointCardSchema>;

// ─── /pointCards/{cardId}/checkInTasks/{taskId} ────────────────────────────

export const CheckInTaskSchema = z.object({
  title: z.string().min(1),
  icon: z.string().min(1),
  pointAmount: z.number().int().min(0),
  dailyLimit: z.number().int().min(1),
  displayStartTime: z.string().regex(timeRegex, "HH:mm 形式で入力してください"),
  displayEndTime: z.string().regex(timeRegex, "HH:mm 形式で入力してください"),
  isAttendance: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0),
});

export type CheckInTaskDocument = z.infer<typeof CheckInTaskSchema>;

// ─── /pointCards/{cardId}/pointTickets/{ticketId} ─────────────────────────

export const PointTicketSchema = z.object({
  title: z.string().min(1),
  pointAmount: z.number().int().min(1),
  dailyIssueLimitPerCard: z.number().int().min(1).nullable(),
  totalIssueLimitPerCard: z.number().int().min(1).nullable(),
  issuedCount: z.number().int().min(0),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export type PointTicketDocument = z.infer<typeof PointTicketSchema>;

// ─── /pointCards/{cardId}/benefits/{benefitId} ────────────────────────────

export const BenefitSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  requiredPoints: z.number().int().min(1),
  limitPerChild: z.number().int().min(1).nullable(),
  limitPerChildPerDay: z.number().int().min(1).nullable(),
  limitPerChildPerMonth: z.number().int().min(1).nullable(),
  totalLimit: z.number().int().min(1).nullable(),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export type BenefitDocument = z.infer<typeof BenefitSchema>;

// ─── /pointCards/{cardId}/memberships/{membershipId} ──────────────────────

export const MembershipSchema = z.object({
  childId: z.string().min(1),
  cardId: z.string().min(1),
  pointBalance: z.number().int().min(0),
  joinedAt: z.date(),
  isActive: z.boolean(),
});

export type MembershipDocument = z.infer<typeof MembershipSchema>;

// ─── /pointCards/{cardId}/memberships/{membershipId}/pointLogs/{logId} ────

export const PointLogReasonSchema = z.enum([
  "checkin",
  "ticket",
  "manual",
  "redemption",
]);

export type PointLogReason = z.infer<typeof PointLogReasonSchema>;

export const PointLogSchema = z.object({
  delta: z.number().int(),
  reason: PointLogReasonSchema,
  reasonDetail: z.string(),
  taskId: z.string().nullable(),
  ticketId: z.string().nullable(),
  benefitId: z.string().nullable(),
  redemptionRequestId: z.string().nullable(),
  operatorUserId: z.string().nullable(),
  createdAt: z.date(),
});

export type PointLogDocument = z.infer<typeof PointLogSchema>;

// ─── /redemptionRequests/{requestId} ──────────────────────────────────────

export const RedemptionStatusSchema = z.enum([
  "pending",
  "approved",
  "cancelled",
]);

export type RedemptionStatus = z.infer<typeof RedemptionStatusSchema>;

export const RedemptionRequestSchema = z.object({
  childId: z.string().min(1),
  cardId: z.string().min(1),
  membershipId: z.string().min(1),
  benefitId: z.string().min(1),
  benefitTitle: z.string().min(1),
  requiredPoints: z.number().int().min(1),
  status: RedemptionStatusSchema,
  requestedAt: z.date(),
  processedAt: z.date().nullable(),
  processedBy: z.string().nullable(),
  cancelReason: z.string().nullable(),
});

export type RedemptionRequestDocument = z.infer<typeof RedemptionRequestSchema>;
