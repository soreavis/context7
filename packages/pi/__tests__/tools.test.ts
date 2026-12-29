import { afterEach, describe, expect, it, vi } from "vitest";
import { queryDocsTool } from "../lib/tools/query-docs";
import { resolveLibraryIdTool } from "../lib/tools/resolve-library-id";

function stubFetch(status: number, body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status }))
  );
}

const resolveLibraryId = () =>
  resolveLibraryIdTool.execute(
    "test-call",
    { query: "q", libraryName: "react" },
    undefined,
    undefined,
    {} as never
  );

const queryDocs = () =>
  queryDocsTool.execute(
    "test-call",
    { query: "q", libraryId: "/vercel/next.js" },
    undefined,
    undefined,
    {} as never
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

// Pi only sets isError when execute throws; a resolved result is always a success.
describe("API errors", () => {
  it.each([429, 503])("resolve-library-id throws on HTTP %i", async (status) => {
    stubFetch(status, { message: `API error ${status}` });
    await expect(resolveLibraryId()).rejects.toThrow(`API error ${status}`);
  });

  it.each([429, 503])("query-docs throws on HTTP %i", async (status) => {
    stubFetch(status, { message: `API error ${status}` });
    await expect(queryDocs()).rejects.toThrow(`API error ${status}`);
  });

  it("resolve-library-id reports no matches without throwing", async () => {
    stubFetch(200, { results: [] });
    const result = await resolveLibraryId();
    expect(result.content).toEqual([
      { type: "text", text: "No libraries found matching the provided name." },
    ]);
  });
});
