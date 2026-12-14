import { describe, expect, it } from "vitest";
import {
	course,
	offerings,
	requirementFor,
	sectionsBySubject,
	subjectByCode,
	subjects,
} from "./catalog";

const sections = Object.values(sectionsBySubject).flat();
const meetings = sections.flatMap((section) => section.meetings);

describe("2027-1 UFRGS offering", () => {
	it("accounts for every portal row, including distance options", () => {
		expect(course.term).toBe("2027-1");
		expect(offerings).toHaveLength(65);
		expect(subjects).toHaveLength(78);
		expect(subjectByCode.size).toBe(subjects.length);
		expect(sections).toHaveLength(128);
		expect(new Set(sections.map((section) => section.id)).size).toBe(128);
		expect(meetings).toHaveLength(242);
		expect(meetings.filter((m) => m.location)).toHaveLength(131);
		expect(sections.filter((s) => !s.professors.length)).toHaveLength(60);
		expect(sections.filter((s) => s.note)).toHaveLength(3);
		for (const offering of offerings) {
			const key = requirementFor(offering.subjectCode);
			expect(subjectByCode.get(key)?.credits).toBe(offering.credits);
			for (const section of offering.sections) {
				expect(sectionsBySubject[key].some((s) => s.id === section.id)).toBe(
					true,
				);
				expect(section.meetings.length).toBeGreaterThan(0);
			}
		}
	});
	it("has valid days and hours", () => {
		for (const meeting of meetings) {
			expect(meeting.day).toBeGreaterThanOrEqual(1);
			expect(meeting.day).toBeLessThanOrEqual(6);
			for (const time of [meeting.start, meeting.end])
				expect(time).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
			expect(meeting.start < meeting.end).toBe(true);
		}
	});
	it("keeps the source codes while counting each requirement once", () => {
		expect(requirementFor("ENG09X13")).toBe("ENG09062");
		expect(sectionsBySubject.DIR04423[0].subjectCode).toBe("DIR04016");
		expect(sectionsBySubject.MAT01355.map((s) => s.subjectCode)).toContain(
			"MAT01214",
		);
		expect(sectionsBySubject.MAT01169.map((s) => s.subjectCode)).toContain(
			"MAT01215",
		);
		expect(requirementFor("ENG09043")).toBe("ENG09043");
	});
});
