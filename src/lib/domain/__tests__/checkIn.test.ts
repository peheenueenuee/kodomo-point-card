// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockAddDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));
const mockIncrement = jest.fn((n: number) => ({ _type: "increment", n }));

jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  doc: (...args: unknown[]) => mockDocFn(...args),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
  increment: (n: number) => mockIncrement(n),
}));

import { checkIn } from "@/lib/domain/checkIn";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("checkIn", () => {
  test("pointLog を作成し membership のポイントを加算する", async () => {
    mockAddDoc.mockResolvedValueOnce({ id: "log-001" });
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await checkIn({
      cardId: "card-001",
      childId: "child-1",
      checkInTaskId: "task-001",
      taskName: "通常チェックイン",
      pointAmount: 10,
    });

    // pointLog 作成
    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    const [, logData] = mockAddDoc.mock.calls[0];
    expect(logData).toMatchObject({
      reason: "checkin",
      reasonDetail: "通常チェックイン",
      delta: 10,
      checkInTaskId: "task-001",
    });

    // membership のポイント加算
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ pointBalance: { _type: "increment", n: 10 } })
    );
  });
});
