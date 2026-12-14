import { describe, expect, it } from "vitest";
import { getConflictPairs } from "#/domain/planner/engine";
import type { PlannedSection, Subject } from "#/domain/planner/types";
import {
	calendarHours,
	layoutDayEvents,
	meetingHasConflict,
} from "./weekly-calendar";

describe("weekly calendar overlap layout", () => {
	it("creates as many columns as the maximum simultaneous overlap", () => {
		const base: Omit<Subject, "code" | "name"> = {
			hours: 30,
			credits: 2,
			stage: 1,
			nature: "Obrigatória",
			blocks: [],
			prerequisites: [],
		};
		const schedule: PlannedSection[] = [
			{
				subject: { ...base, code: "A", name: "A" },
				section: {
					id: "A1",
					label: "A",
					professors: [],
					meetings: [{ day: 2, start: "08:30", end: "11:30" }],
				},
			},
			{
				subject: { ...base, code: "B", name: "B" },
				section: {
					id: "B1",
					label: "B",
					professors: [],
					meetings: [{ day: 2, start: "09:00", end: "10:00" }],
				},
			},
			{
				subject: { ...base, code: "C", name: "C" },
				section: {
					id: "C1",
					label: "C",
					professors: [],
					meetings: [{ day: 2, start: "09:30", end: "12:00" }],
				},
			},
		];
		const events = layoutDayEvents(schedule, 2);
		expect(events.map((event) => event.columns)).toEqual([3, 3, 3]);
		expect(new Set(events.map((event) => event.column)).size).toBe(3);
	});
	it("marks only the meetings that actually overlap", () => {
		const base: Omit<Subject, "code" | "name"> = {
			hours: 30,
			credits: 2,
			stage: 1,
			nature: "Obrigatória",
			blocks: [],
			prerequisites: [],
		};
		const first: PlannedSection = {
			subject: { ...base, code: "A", name: "A" },
			section: {
				id: "A1",
				label: "A",
				professors: [],
				meetings: [
					{ day: 1, start: "08:30", end: "10:10" },
					{ day: 2, start: "08:30", end: "10:10" },
				],
			},
		};
		const second: PlannedSection = {
			subject: { ...base, code: "B", name: "B" },
			section: {
				id: "B1",
				label: "B",
				professors: [],
				meetings: [{ day: 2, start: "09:30", end: "11:10" }],
			},
		};
		const pairs = getConflictPairs([first, second]);
		expect(meetingHasConflict(first, first.section.meetings[0], pairs)).toBe(
			false,
		);
		expect(meetingHasConflict(first, first.section.meetings[1], pairs)).toBe(
			true,
		);
		expect(meetingHasConflict(second, second.section.meetings[0], pairs)).toBe(
			true,
		);
	});
});

it("includes early and late classes on the same calendar", () => {
	const subject: Subject = {
		code: "X",
		name: "Example",
		stage: 1,
		nature: "Obrigatória",
		credits: 4,
		hours: 60,
		blocks: [],
		prerequisites: [],
	};
	const schedule = [
		{
			subject,
			section: {
				id: "X-A",
				label: "A",
				professors: [],
				meetings: [
					{ day: 1, start: "07:30", end: "09:10" },
					{ day: 2, start: "20:30", end: "22:10" },
				],
			},
		},
	];
	expect(calendarHours(schedule)).toEqual({ start: 7, end: 23 });
});
