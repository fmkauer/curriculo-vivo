import { describe, expect, it } from "vitest";
import { subjectByCode } from "#/data/catalog";
import { displayName, matches } from "./academic";

describe("course labels", () => {
	it("keeps section letters and course suffixes uppercased", () => {
		expect(displayName("ÁLGEBRA LINEAR I - A - EAD")).toBe(
			"Álgebra Linear I - A - EAD",
		);
		expect(displayName("PESQUISA OPERACIONAL PARA A ENGENHARIA I")).toBe(
			"Pesquisa Operacional para a Engenharia I",
		);
	});
	it("finds the requirement by its EAD code or unaccented name", () => {
		const algebra = subjectByCode.get("MAT01355");
		if (!algebra) throw Error("Missing subject");
		expect(matches(algebra, "  algebra ")).toBe(true);
		expect(matches(algebra, "mat01214")).toBe(true);
	});
});
