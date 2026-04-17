import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";

/**
 * Simplified tRPC client for PureLock (offline-first app)
 * This app primarily uses local storage, so minimal server integration
 */
export const trpc = createTRPCReact<any>();

/**
 * Creates the tRPC client with basic configuration.
 * Call this once in your app's root layout.
 */
export function createTRPCClient() {
  const apiUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/api/trpc`
    : "http://localhost:3000/api/trpc";

  return trpc.createClient({
    links: [
      httpBatchLink({
        url: apiUrl,
        transformer: superjson,
        async headers() {
          return {};
        },
        fetch(url, options) {
          return fetch(url, {
            ...options,
            credentials: "include",
          });
        },
      }),
    ],
  });
}
