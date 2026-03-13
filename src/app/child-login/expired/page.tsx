export default function ChildLoginExpiredPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <p className="text-4xl mb-4">😢</p>
        <h1 className="text-xl font-bold text-gray-800 mb-2">
          URLが使えません
        </h1>
        <p className="text-sm text-gray-500">
          URLの有効期限が切れているか、すでに使用済みです。
          <br />
          保護者の方に新しいURLを発行してもらってください。
        </p>
      </div>
    </div>
  );
}
