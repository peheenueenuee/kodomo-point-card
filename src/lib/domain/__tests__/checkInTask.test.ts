// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockGetDocs = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

const mockUUID = "task-uuid-1234";
Object.defineProperty(globalThis, "crypto", {
  value: { randomUUID: jest.fn(() => mockUUID) },
  writable: true,
});

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

import {
  validateCheckInTaskInput,
  createCheckInTask,
  getCheckInTasks,
} from "@/lib/domain/checkInTask";

beforeEach(() => {
  jest.clearAllMocks();
});

const validInput = {
  title: "出席",
  icon: "🏫",
  pointAmount: 10,
  dailyLimit: 1,
  displayStartTime: "08:00",
  displayEndTime: "17:00",
  isAttendance: true,
};

// ─── validateCheckInTaskInput ─────────────────────────────────────────────────

describe("validateCheckInTaskInput", () => {
  test("正常な入力はエラーなし", () => {
    expect(validateCheckInTaskInput(validInput)).toBeNull();
  });

  test("タイトルが空の場合はエラー", () => {
    expect(validateCheckInTaskInput({ ...validInput, title: "" })).not.toBeNull();
  });

  test("ポイントが負の場合はエラー", () => {
    expect(
      validateCheckInTaskInput({ ...validInput, pointAmount: -1 })
    ).not.toBeNull();
  });

  test("dailyLimit が 0 の場合はエラー", () => {
    expect(
      validateCheckInTaskInput({ ...validInput, dailyLimit: 0 })
    ).not.toBeNull();
  });

  test("時間フォーマットが不正の場合はエラー", () => {
    expect(
      validateCheckInTaskInput({ ...validInput, displayStartTime: "25:00" })
    ).not.toBeNull();
  });
});

// ─── createCheckInTask ────────────────────────────────────────────────────────

describe("createCheckInTask", () => {
  test("setDoc でタスクを作成し taskId を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] }); // sortOrder 計算用
    mockSetDoc.mockResolvedValueOnce(undefined);

    const taskId = await createCheckInTask("card-001", validInput);

    expect(taskId).toBe(mockUUID);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const [, data] = mockSetDoc.mock.calls[0];
    expect(data).toMatchObject({
      ...validInput,
      isActive: true,
      sortOrder: 0,
    });
  });
});

// ─── getCheckInTasks ──────────────────────────────────────────────────────────

describe("getCheckInTasks", () => {
  test("sortOrder 昇順でタスクリストを返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: "task-1",
          data: () => ({ ...validInput, sortOrder: 0, isActive: true }),
        },
        {
          id: "task-2",
          data: () => ({
            title: "食事",
            icon: "🍱",
            pointAmount: 5,
            sortOrder: 1,
            isActive: true,
          }),
        },
      ],
    });

    const tasks = await getCheckInTasks("card-001");

    expect(tasks).toHaveLength(2);
    expect(tasks[0].id).toBe("task-1");
    expect(tasks[1].id).toBe("task-2");
  });
});
