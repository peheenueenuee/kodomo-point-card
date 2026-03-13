import {
  CheckInTaskSchema,
  MembershipSchema,
  PointLogSchema,
  PointCardSchema,
  RedemptionRequestSchema,
  UserSchema,
} from "@/types/firestore";

describe("UserSchema", () => {
  it("isParent と isStaff を独立して持てる", () => {
    const result = UserSchema.safeParse({
      displayName: "山田太郎",
      email: "taro@example.com",
      isParent: true,
      isStaff: false,
      childIds: [],
      managedCardIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(result.success).toBe(true);
  });

  it("email がない場合はバリデーションエラー", () => {
    const result = UserSchema.safeParse({
      displayName: "山田太郎",
      isParent: true,
      isStaff: false,
    });
    expect(result.success).toBe(false);
  });
});

describe("CheckInTaskSchema", () => {
  it("有効なチェックインタスクをパースできる", () => {
    const result = CheckInTaskSchema.safeParse({
      title: "きょうのしゅっせき",
      icon: "star",
      pointAmount: 10,
      dailyLimit: 1,
      displayStartTime: "08:00",
      displayEndTime: "18:00",
      isAttendance: true,
      isActive: true,
      sortOrder: 0,
    });
    expect(result.success).toBe(true);
  });

  it("pointAmount が負の場合はエラー", () => {
    const result = CheckInTaskSchema.safeParse({
      title: "きょうのしゅっせき",
      icon: "star",
      pointAmount: -1,
      dailyLimit: 1,
      displayStartTime: "08:00",
      displayEndTime: "18:00",
      isAttendance: true,
      isActive: true,
      sortOrder: 0,
    });
    expect(result.success).toBe(false);
  });

  it("displayStartTime のフォーマットが不正な場合はエラー", () => {
    const result = CheckInTaskSchema.safeParse({
      title: "タスク",
      icon: "star",
      pointAmount: 10,
      dailyLimit: 1,
      displayStartTime: "8時",
      displayEndTime: "18:00",
      isAttendance: false,
      isActive: true,
      sortOrder: 0,
    });
    expect(result.success).toBe(false);
  });
});

describe("MembershipSchema", () => {
  it("pointBalance が 0 以上であれば有効", () => {
    const result = MembershipSchema.safeParse({
      childId: "child-001",
      cardId: "card-001",
      pointBalance: 0,
      joinedAt: new Date(),
      isActive: true,
    });
    expect(result.success).toBe(true);
  });

  it("pointBalance が負の場合はエラー", () => {
    const result = MembershipSchema.safeParse({
      childId: "child-001",
      cardId: "card-001",
      pointBalance: -100,
      joinedAt: new Date(),
      isActive: true,
    });
    expect(result.success).toBe(false);
  });
});

describe("PointLogSchema", () => {
  it("チェックインのログをパースできる", () => {
    const result = PointLogSchema.safeParse({
      delta: 10,
      reason: "checkin",
      reasonDetail: "きょうのしゅっせき",
      taskId: "task-001",
      ticketId: null,
      benefitId: null,
      redemptionRequestId: null,
      operatorUserId: null,
      createdAt: new Date(),
    });
    expect(result.success).toBe(true);
  });

  it("reason が不正な値の場合はエラー", () => {
    const result = PointLogSchema.safeParse({
      delta: 10,
      reason: "invalid-reason",
      reasonDetail: "",
      taskId: null,
      ticketId: null,
      benefitId: null,
      redemptionRequestId: null,
      operatorUserId: null,
      createdAt: new Date(),
    });
    expect(result.success).toBe(false);
  });
});

describe("RedemptionRequestSchema", () => {
  it("pending 状態の申請をパースできる", () => {
    const result = RedemptionRequestSchema.safeParse({
      childId: "child-001",
      cardId: "card-001",
      membershipId: "child-001",
      benefitId: "benefit-001",
      benefitTitle: "アイスクリーム",
      requiredPoints: 100,
      status: "pending",
      requestedAt: new Date(),
      processedAt: null,
      processedBy: null,
      cancelReason: null,
    });
    expect(result.success).toBe(true);
  });

  it("status が不正な値の場合はエラー", () => {
    const result = RedemptionRequestSchema.safeParse({
      childId: "child-001",
      cardId: "card-001",
      membershipId: "child-001",
      benefitId: "benefit-001",
      benefitTitle: "アイスクリーム",
      requiredPoints: 100,
      status: "unknown",
      requestedAt: new Date(),
      processedAt: null,
      processedBy: null,
      cancelReason: null,
    });
    expect(result.success).toBe(false);
  });
});

describe("PointCardSchema", () => {
  it("有効なポイントカードをパースできる", () => {
    const result = PointCardSchema.safeParse({
      title: "おうちポイントカード",
      description: "家族で使うポイントカード",
      ownerUserIds: ["user-001"],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(result.success).toBe(true);
  });

  it("ownerUserIds が空の場合はエラー", () => {
    const result = PointCardSchema.safeParse({
      title: "おうちポイントカード",
      description: "",
      ownerUserIds: [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(result.success).toBe(false);
  });
});
