import { Subconscious } from "subconscious";

let client: Subconscious | null = null;

export function getSubconsciousClient(): Subconscious {
  if (!client) {
    if (!process.env.SUBCONSCIOUS_API_KEY) {
      throw new Error(
        "SUBCONSCIOUS_API_KEY environment variable is not set. " +
        "Add it to .env.local for local development."
      );
    }
    client = new Subconscious({
      apiKey: process.env.SUBCONSCIOUS_API_KEY,
    });
  }
  return client;
}
