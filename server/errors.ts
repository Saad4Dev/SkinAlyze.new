export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function checked<T>({
  data,
  error,
}: {
  data: T;
  error: { message: string; code?: string } | null;
}): T {
  if (error) {
    if (error.message.includes("quota") || error.message.includes("rate limit"))
      throw new HttpError(
        429,
        "Your free usage limit has been reached. Try later or delete older records.",
      );
    throw new HttpError(
      503,
      "Your data service is temporarily unavailable. Please try again.",
    );
  }
  return data;
}
