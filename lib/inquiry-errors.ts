/** Safe, non-sensitive error types shared by the inquiry boundary. */
export class InquiryStoreError extends Error {
  constructor() {
    super("The inquiry store is temporarily unavailable.");
    this.name = "InquiryStoreError";
  }
}
