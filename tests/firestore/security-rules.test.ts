import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
} from "firebase/firestore";
import { readFileSync } from "fs";
import { resolve } from "path";

const PROJECT_ID = "kodomo-point-card-test";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(resolve(__dirname, "../../firestore.rules"), "utf8"),
      host: "127.0.0.1",
      port: 8181,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

afterEach(async () => {
  await testEnv.clearFirestore();
});

// ─── ヘルパー ────────────────────────────────────────────────────────────────

function authedDb(uid: string) {
  return testEnv.authenticatedContext(uid).firestore();
}

function unauthDb() {
  return testEnv.unauthenticatedContext().firestore();
}

// Emulator 管理者権限でデータをセットアップ
async function setupDoc(path: string, data: Record<string, unknown>) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), path), data);
  });
}

// ─── /users/{userId} ─────────────────────────────────────────────────────────

describe("/users/{userId}", () => {
  const uid = "user-alice";
  const otherUid = "user-bob";
  const userRef = (db: ReturnType<typeof authedDb>) => doc(db, "users", uid);
  const userData = {
    displayName: "Alice",
    email: "alice@example.com",
    isParent: true,
    isStaff: false,
    childIds: [],
    managedCardIds: [],
  };

  beforeEach(async () => {
    await setupDoc(`users/${uid}`, userData);
  });

  test("未認証ユーザーは読み取り不可", async () => {
    await assertFails(getDoc(doc(unauthDb(), "users", uid)));
  });

  test("本人は自分のドキュメントを読み取れる", async () => {
    await assertSucceeds(getDoc(userRef(authedDb(uid))));
  });

  test("他のユーザーは読み取り不可", async () => {
    await assertFails(getDoc(doc(authedDb(otherUid), "users", uid)));
  });

  test("本人は自分のドキュメントを更新できる", async () => {
    await assertSucceeds(
      updateDoc(userRef(authedDb(uid)), { displayName: "Alice Updated" })
    );
  });

  test("他のユーザーは更新不可", async () => {
    await assertFails(
      updateDoc(doc(authedDb(otherUid), "users", uid), {
        displayName: "Hacked",
      })
    );
  });

  test("本人は自分のドキュメントを作成できる", async () => {
    const db = authedDb(uid);
    await assertSucceeds(setDoc(doc(db, "users", uid), userData));
  });

  test("他人のIDでドキュメントを作成することはできない", async () => {
    const db = authedDb(otherUid);
    await assertFails(setDoc(doc(db, "users", uid), userData));
  });
});

// ─── /children/{childId} ─────────────────────────────────────────────────────

describe("/children/{childId}", () => {
  const parentUid = "parent-alice";
  const otherUid = "user-bob";
  const childId = "child-taro";
  const childData = {
    displayName: "Taro",
    parentIds: [parentUid],
    activeCardId: null,
    colorTheme: "default",
  };

  beforeEach(async () => {
    await setupDoc(`children/${childId}`, childData);
  });

  test("未認証ユーザーは読み取り不可", async () => {
    await assertFails(getDoc(doc(unauthDb(), "children", childId)));
  });

  test("parentIds に含まれる保護者は読み取れる", async () => {
    await assertSucceeds(
      getDoc(doc(authedDb(parentUid), "children", childId))
    );
  });

  test("parentIds に含まれない人は読み取り不可", async () => {
    await assertFails(getDoc(doc(authedDb(otherUid), "children", childId)));
  });

  test("parentIds に含まれる保護者は更新できる", async () => {
    await assertSucceeds(
      updateDoc(doc(authedDb(parentUid), "children", childId), {
        displayName: "Taro Updated",
      })
    );
  });

  test("parentIds に含まれない人は更新不可", async () => {
    await assertFails(
      updateDoc(doc(authedDb(otherUid), "children", childId), {
        displayName: "Hacked",
      })
    );
  });

  test("保護者は自分を parentIds に含めて子供ドキュメントを作成できる", async () => {
    await assertSucceeds(
      setDoc(doc(authedDb(parentUid), "children", "child-new"), {
        ...childData,
        parentIds: [parentUid],
      })
    );
  });

  test("自分を parentIds に含まない子供ドキュメントは作成不可", async () => {
    await assertFails(
      setDoc(doc(authedDb(otherUid), "children", "child-new2"), {
        ...childData,
        parentIds: [parentUid],
      })
    );
  });
});

// ─── /childLoginTokens/{tokenId} ─────────────────────────────────────────────

describe("/childLoginTokens/{tokenId}", () => {
  const issuerUid = "parent-alice";
  const otherUid = "user-bob";
  const tokenId = "token-001";
  const tokenData = {
    childId: "child-taro",
    issuedBy: issuerUid,
    expiresAt: new Date(Date.now() + 600_000),
    used: false,
  };

  beforeEach(async () => {
    await setupDoc(`childLoginTokens/${tokenId}`, tokenData);
  });

  test("未認証ユーザーはトークンを読み取り不可", async () => {
    await assertFails(
      getDoc(doc(unauthDb(), "childLoginTokens", tokenId))
    );
  });

  test("発行者は自分のトークンを読み取れる", async () => {
    await assertSucceeds(
      getDoc(doc(authedDb(issuerUid), "childLoginTokens", tokenId))
    );
  });

  test("発行者以外はトークンを読み取り不可", async () => {
    await assertFails(
      getDoc(doc(authedDb(otherUid), "childLoginTokens", tokenId))
    );
  });

  test("issuedBy に自分を指定してトークンを作成できる", async () => {
    await assertSucceeds(
      setDoc(doc(authedDb(issuerUid), "childLoginTokens", "token-new"), {
        ...tokenData,
        issuedBy: issuerUid,
      })
    );
  });

  test("issuedBy に他人を指定したトークンは作成不可", async () => {
    await assertFails(
      setDoc(doc(authedDb(issuerUid), "childLoginTokens", "token-fake"), {
        ...tokenData,
        issuedBy: otherUid,
      })
    );
  });
});

// ─── /pointCards/{cardId} ────────────────────────────────────────────────────

describe("/pointCards/{cardId}", () => {
  const ownerUid = "staff-owner";
  const otherUid = "user-bob";
  const cardId = "card-001";
  const cardData = {
    title: "テストカード",
    description: "",
    ownerUserIds: [ownerUid],
    isActive: true,
  };

  beforeEach(async () => {
    await setupDoc(`pointCards/${cardId}`, cardData);
  });

  test("未認証ユーザーはカードを読み取り不可", async () => {
    await assertFails(getDoc(doc(unauthDb(), "pointCards", cardId)));
  });

  test("ownerUserIds に含まれるユーザーはカードを読み取れる", async () => {
    await assertSucceeds(
      getDoc(doc(authedDb(ownerUid), "pointCards", cardId))
    );
  });

  test("ownerUserIds に含まれないユーザーは読み取り不可", async () => {
    await assertFails(
      getDoc(doc(authedDb(otherUid), "pointCards", cardId))
    );
  });

  test("ownerUserIds に自分を含めてカードを作成できる", async () => {
    await assertSucceeds(
      setDoc(doc(authedDb(ownerUid), "pointCards", "card-new"), {
        ...cardData,
        ownerUserIds: [ownerUid],
      })
    );
  });

  test("ownerUserIds に自分を含まないカードは作成不可", async () => {
    await assertFails(
      setDoc(doc(authedDb(ownerUid), "pointCards", "card-fake"), {
        ...cardData,
        ownerUserIds: [otherUid],
      })
    );
  });

  test("オーナーはカードを更新できる", async () => {
    await assertSucceeds(
      updateDoc(doc(authedDb(ownerUid), "pointCards", cardId), {
        title: "更新済み",
      })
    );
  });

  test("非オーナーはカードを更新不可", async () => {
    await assertFails(
      updateDoc(doc(authedDb(otherUid), "pointCards", cardId), {
        title: "Hacked",
      })
    );
  });
});

// ─── /pointCards/{cardId}/checkInTasks/{taskId} ───────────────────────────────

describe("/pointCards/{cardId}/checkInTasks/{taskId}", () => {
  const ownerUid = "staff-owner";
  const otherUid = "user-bob";
  const cardId = "card-001";
  const taskId = "task-001";

  beforeEach(async () => {
    await setupDoc(`pointCards/${cardId}`, {
      title: "テストカード",
      ownerUserIds: [ownerUid],
      isActive: true,
    });
    await setupDoc(`pointCards/${cardId}/checkInTasks/${taskId}`, {
      title: "出席",
      pointAmount: 10,
      isActive: true,
    });
  });

  test("オーナーはチェックインタスクを読み取れる", async () => {
    await assertSucceeds(
      getDoc(doc(authedDb(ownerUid), `pointCards/${cardId}/checkInTasks`, taskId))
    );
  });

  test("非オーナーはチェックインタスクを読み取り不可", async () => {
    await assertFails(
      getDoc(doc(authedDb(otherUid), `pointCards/${cardId}/checkInTasks`, taskId))
    );
  });

  test("オーナーはチェックインタスクを作成できる", async () => {
    await assertSucceeds(
      setDoc(
        doc(authedDb(ownerUid), `pointCards/${cardId}/checkInTasks`, "task-new"),
        { title: "食事", pointAmount: 5, isActive: true }
      )
    );
  });

  test("非オーナーはチェックインタスクを作成不可", async () => {
    await assertFails(
      setDoc(
        doc(authedDb(otherUid), `pointCards/${cardId}/checkInTasks`, "task-new"),
        { title: "Hacked", pointAmount: 999, isActive: true }
      )
    );
  });
});

// ─── /pointCards/{cardId}/memberships/{membershipId} ─────────────────────────

describe("/pointCards/{cardId}/memberships/{membershipId}", () => {
  const ownerUid = "staff-owner";
  const parentUid = "parent-alice";
  const otherUid = "user-bob";
  const cardId = "card-001";
  const childId = "child-taro";
  const membershipId = "membership-001";

  beforeEach(async () => {
    await setupDoc(`pointCards/${cardId}`, {
      title: "テストカード",
      ownerUserIds: [ownerUid],
      isActive: true,
    });
    await setupDoc(`children/${childId}`, {
      displayName: "Taro",
      parentIds: [parentUid],
    });
    await setupDoc(`pointCards/${cardId}/memberships/${membershipId}`, {
      childId,
      cardId,
      pointBalance: 100,
      isActive: true,
    });
  });

  test("カードオーナーはメンバーシップを読み取れる", async () => {
    await assertSucceeds(
      getDoc(
        doc(authedDb(ownerUid), `pointCards/${cardId}/memberships`, membershipId)
      )
    );
  });

  test("子供の保護者はメンバーシップを読み取れる", async () => {
    await assertSucceeds(
      getDoc(
        doc(authedDb(parentUid), `pointCards/${cardId}/memberships`, membershipId)
      )
    );
  });

  test("無関係なユーザーはメンバーシップを読み取り不可", async () => {
    await assertFails(
      getDoc(
        doc(authedDb(otherUid), `pointCards/${cardId}/memberships`, membershipId)
      )
    );
  });

  test("カードオーナーはメンバーシップを更新できる", async () => {
    await assertSucceeds(
      updateDoc(
        doc(authedDb(ownerUid), `pointCards/${cardId}/memberships`, membershipId),
        { pointBalance: 200 }
      )
    );
  });

  test("子供の保護者はメンバーシップを更新不可（読み取り専用）", async () => {
    await assertFails(
      updateDoc(
        doc(
          authedDb(parentUid),
          `pointCards/${cardId}/memberships`,
          membershipId
        ),
        { pointBalance: 200 }
      )
    );
  });
});

// ─── /pointCards/{cardId}/memberships/{membershipId}/pointLogs/{logId} ────────

describe("/pointCards/{cardId}/memberships/{membershipId}/pointLogs/{logId}", () => {
  const ownerUid = "staff-owner";
  const parentUid = "parent-alice";
  const otherUid = "user-bob";
  const cardId = "card-001";
  const childId = "child-taro";
  const membershipId = "membership-001";
  const logId = "log-001";

  beforeEach(async () => {
    await setupDoc(`pointCards/${cardId}`, {
      title: "テストカード",
      ownerUserIds: [ownerUid],
      isActive: true,
    });
    await setupDoc(`children/${childId}`, {
      displayName: "Taro",
      parentIds: [parentUid],
    });
    await setupDoc(`pointCards/${cardId}/memberships/${membershipId}`, {
      childId,
      cardId,
      pointBalance: 100,
      isActive: true,
    });
    await setupDoc(
      `pointCards/${cardId}/memberships/${membershipId}/pointLogs/${logId}`,
      { delta: 10, reason: "checkin", createdAt: new Date() }
    );
  });

  test("カードオーナーはポイントログを読み取れる", async () => {
    await assertSucceeds(
      getDoc(
        doc(
          authedDb(ownerUid),
          `pointCards/${cardId}/memberships/${membershipId}/pointLogs`,
          logId
        )
      )
    );
  });

  test("子供の保護者はポイントログを読み取れる", async () => {
    await assertSucceeds(
      getDoc(
        doc(
          authedDb(parentUid),
          `pointCards/${cardId}/memberships/${membershipId}/pointLogs`,
          logId
        )
      )
    );
  });

  test("無関係なユーザーはポイントログを読み取り不可", async () => {
    await assertFails(
      getDoc(
        doc(
          authedDb(otherUid),
          `pointCards/${cardId}/memberships/${membershipId}/pointLogs`,
          logId
        )
      )
    );
  });

  test("カードオーナーはポイントログを作成できる", async () => {
    await assertSucceeds(
      setDoc(
        doc(
          authedDb(ownerUid),
          `pointCards/${cardId}/memberships/${membershipId}/pointLogs`,
          "log-new"
        ),
        { delta: 10, reason: "manual", createdAt: new Date() }
      )
    );
  });

  test("無関係なユーザーはポイントログを書き込み不可", async () => {
    await assertFails(
      setDoc(
        doc(
          authedDb(otherUid),
          `pointCards/${cardId}/memberships/${membershipId}/pointLogs`,
          "log-new"
        ),
        { delta: 10, reason: "manual", createdAt: new Date() }
      )
    );
  });
});

// ─── /redemptionRequests/{requestId} ─────────────────────────────────────────

describe("/redemptionRequests/{requestId}", () => {
  const ownerUid = "staff-owner";
  const parentUid = "parent-alice";
  const otherUid = "user-bob";
  const cardId = "card-001";
  const childId = "child-taro";
  const requestId = "request-001";
  const requestData = {
    childId,
    cardId,
    membershipId: "membership-001",
    benefitId: "benefit-001",
    benefitTitle: "アイスクリーム",
    requiredPoints: 50,
    status: "pending",
    requestedAt: new Date(),
    processedAt: null,
    processedBy: null,
    cancelReason: null,
  };

  beforeEach(async () => {
    await setupDoc(`pointCards/${cardId}`, {
      title: "テストカード",
      ownerUserIds: [ownerUid],
      isActive: true,
    });
    await setupDoc(`children/${childId}`, {
      displayName: "Taro",
      parentIds: [parentUid],
    });
    await setupDoc(`redemptionRequests/${requestId}`, requestData);
  });

  test("カードオーナーは交換申請を読み取れる", async () => {
    await assertSucceeds(
      getDoc(doc(authedDb(ownerUid), "redemptionRequests", requestId))
    );
  });

  test("子供の保護者は交換申請を読み取れる", async () => {
    await assertSucceeds(
      getDoc(doc(authedDb(parentUid), "redemptionRequests", requestId))
    );
  });

  test("無関係なユーザーは交換申請を読み取り不可", async () => {
    await assertFails(
      getDoc(doc(authedDb(otherUid), "redemptionRequests", requestId))
    );
  });

  test("保護者は pending 状態で申請を作成できる", async () => {
    await assertSucceeds(
      setDoc(doc(authedDb(parentUid), "redemptionRequests", "request-new"), {
        ...requestData,
        status: "pending",
      })
    );
  });

  test("保護者は approved 状態での申請作成不可", async () => {
    await assertFails(
      setDoc(
        doc(authedDb(parentUid), "redemptionRequests", "request-invalid"),
        { ...requestData, status: "approved" }
      )
    );
  });

  test("無関係なユーザーは申請を作成不可", async () => {
    await assertFails(
      setDoc(
        doc(authedDb(otherUid), "redemptionRequests", "request-other"),
        { ...requestData, status: "pending" }
      )
    );
  });

  test("カードオーナーは申請を approved に更新できる", async () => {
    await assertSucceeds(
      updateDoc(doc(authedDb(ownerUid), "redemptionRequests", requestId), {
        status: "approved",
        processedAt: new Date(),
        processedBy: ownerUid,
      })
    );
  });

  test("保護者はステータスを更新不可", async () => {
    await assertFails(
      updateDoc(doc(authedDb(parentUid), "redemptionRequests", requestId), {
        status: "approved",
      })
    );
  });
});
