import { describe, expect, it } from "vitest";
import { adsTxt } from "../../src/server/AdsTxt";

describe("adsTxt", () => {
  it("names the account without the ca- prefix, with Google's authority id", () => {
    expect(adsTxt("ca-pub-1234567890123456")).toBe(
      "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
    );
  });
});
