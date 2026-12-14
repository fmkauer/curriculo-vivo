import { course, sectionsBySubject, subjectByCode } from "#/data/catalog";
import { isReleased } from "./engine";

export const storageKey = `planeja-ufrgs-${course.term}`;
export type Draft = {
	selected: string[];
	forced: Record<string, string>;
	alternative: number;
};

export function emptyDraft(): Draft {
	return { selected: [], forced: {}, alternative: 0 };
}

export function readDraft(
	raw: string | null,
	completed: Set<string>,
	credits: number,
): Draft {
	const draft = emptyDraft();
	if (!raw) return draft;
	let saved: Draft;
	try {
		saved = JSON.parse(raw);
	} catch {
		return draft;
	}
	if (!Array.isArray(saved?.selected)) return draft;
	for (const code of new Set(saved.selected)) {
		const subject = subjectByCode.get(code);
		const sections = sectionsBySubject[code];
		if (
			!subject ||
			completed.has(code) ||
			!sections?.length ||
			!isReleased(subject, completed, credits)
		)
			continue;
		draft.selected.push(code);
		const id = saved.forced?.[code];
		if (sections.some((s) => s.id === id)) draft.forced[code] = id;
	}
	if (
		draft.selected.length === saved.selected.length &&
		Number.isSafeInteger(saved.alternative) &&
		saved.alternative >= 0
	) {
		draft.alternative = saved.alternative;
	}
	return draft;
}
