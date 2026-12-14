import { describe, expect, it } from "vitest";
import { emptyDraft, readDraft, storageKey } from "./draft";

describe("semester drafts", () => {
	it("isolates the new offering and restores a chosen alternative", () => {
		expect(storageKey).toBe("planeja-ufrgs-2027-1");
		const saved = {
			selected: ["MAT01353", "FIS01181"],
			forced: { MAT01353: "MAT01353-B2" },
			alternative: 1,
		};
		expect(readDraft(JSON.stringify(saved), new Set(), 0)).toEqual(saved);
	});
	it("drops completed, unreleased, unavailable and stale choices after editing history", () => {
		const saved = {
			selected: ["MAT01353", "MAT01169", "FIS01181", "ARQ03317", "missing"],
			forced: { MAT01353: "MAT01353-B2", FIS01181: "missing" },
			alternative: 8,
		};
		expect(readDraft(JSON.stringify(saved), new Set(["MAT01353"]), 6)).toEqual({
			selected: ["FIS01181"],
			forced: {},
			alternative: 0,
		});
	});
	it("ignores broken storage", () => {
		for (const value of ["{", "null", '{"selected":12}', null])
			expect(readDraft(value, new Set(), 0)).toEqual(emptyDraft());
	});
});
