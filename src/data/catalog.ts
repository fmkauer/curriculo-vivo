import type { Section, Subject } from "#/domain/planner/types";
import program from "../../data/courses/ufrgs/engenharia-de-producao/course.json";
import curriculum from "../../data/courses/ufrgs/engenharia-de-producao/curricula/2026-1.json";
import report from "../../data/offerings/ufrgs/engenharia-de-producao/2027-1.json";

export const course = {
	name: program.name,
	institution: program.institution.toUpperCase(),
	curriculum: curriculum.version,
	term: report.term,
	retrievedAt: report.source.retrievedAt,
};

export const aliases: Record<string, string[]> = curriculum.aliases;
export const alternatives: Record<string, string[]> = curriculum.alternatives;
const aliasToCanonical = new Map(
	Object.entries(aliases).flatMap(([canonical, values]) =>
		values.map((alias) => [alias, canonical] as const),
	),
);
export function canonicalizeCode(code: string) {
	const normalized = code.trim().toUpperCase();
	return aliasToCanonical.get(normalized) ?? normalized;
}

// A distance and a classroom option satisfy one requirement. Keep each offering's
// actual code on its sections, even when both have the same class label.
const requirements = new Map(
	Object.entries(alternatives).flatMap(([code, options]) =>
		options.map((option) => [option, code] as const),
	),
);
export function requirementFor(code: string) {
	const canonical = canonicalizeCode(code);
	return requirements.get(canonical) ?? canonical;
}

export const curriculumBlocks = curriculum.blocks.map((block) => ({
	...block,
	total: block.subjects.length,
}));
export const subjects: Subject[] = curriculum.subjects.map((subject) => ({
	...subject,
	nature: subject.nature as Subject["nature"],
	blocks: curriculumBlocks
		.filter((block) => block.subjects.includes(subject.code))
		.map((block) => block.name),
	allowConflict: subject.code === "INF01074",
}));
export const subjectByCode = new Map(
	subjects.map((subject) => [subject.code, subject]),
);
export const offerings = report.offerings;
export const sectionsBySubject: Record<string, Section[]> = {};
for (const { subjectCode, subjectName, sections } of offerings) {
	const key = requirementFor(subjectCode);
	sectionsBySubject[key] ??= [];
	for (const section of sections)
		sectionsBySubject[key].push({ ...section, subjectCode, subjectName });
}
