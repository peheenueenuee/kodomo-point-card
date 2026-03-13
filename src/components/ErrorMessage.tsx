type Props = {
  message: string;
  className?: string;
};

export function ErrorMessage({ message, className = "" }: Props) {
  return (
    <div className={`rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 ${className}`}>
      {message}
    </div>
  );
}
