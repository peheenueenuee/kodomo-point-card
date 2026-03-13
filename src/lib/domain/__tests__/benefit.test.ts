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

const mockUUID = "benefit-uuid-1234";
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

import { createBenefit, getBenefits } from "@/lib/domain/benefit";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("createBenefit", () => {
  test("setDoc で特典を作成し benefitId を返す", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);

    const benefitId = await createBenefit("card-001", {
      title: "アイスクリーム",
      description: "1個プレゼント",
      requiredPoints: 100,
      limitPerChild: null,
      limitPerChildPerDay: 1,
      limitPerChildPerMonth: null,
      totalLimit: null,
    });

    expect(benefitId).toBe(mockUUID);
    const [, data] = mockSetDoc.mock.calls[0];
    expect(data).toMatchObject({
      title: "アイスクリーム",
      requiredPoints: 100,
      isActive: true,
    });
  });
});

describe("getBenefits", () => {
  test("特典一覧を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: "benefit-1",
          data: () => ({
            title: "アイスクリーム",
            requiredPoints: 100,
            isActive: true,
          }),
        },
      ],
    });

    const benefits = await getBenefits("card-001");
    expect(benefits).toHaveLength(1);
    expect(benefits[0]).toMatchObject({ id: "benefit-1", title: "アイスクリーム" });
  });
});
