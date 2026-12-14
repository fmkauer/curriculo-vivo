import { requirementFor, subjectByCode } from "#/data/catalog";

export type ImportedHistoryItem = {
	code: string;
	name: string;
	term: string | null;
	status: "Aprovado" | "Matriculado" | "Liberação com crédito";
};

export type ImportedHistory = {
	studentName: string | null;
	enrollment: string | null;
	items: ImportedHistoryItem[];
	ignoredCodes: string[];
};

const acceptedStatuses = [
	"Liberação com crédito",
	"Matriculado",
	"Aprovado",
] as const;

export async function parseHistoryPdf(file: File): Promise<ImportedHistory> {
	const pdfjs = await import("pdfjs-dist");
	pdfjs.GlobalWorkerOptions.workerSrc = new URL(
		"pdfjs-dist/build/pdf.worker.min.mjs",
		import.meta.url,
	).toString();
	const document = await pdfjs.getDocument({
		data: new Uint8Array(await file.arrayBuffer()),
	}).promise;
	const pages: string[] = [];
	for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
		const page = await document.getPage(pageNumber);
		const content = await page.getTextContent();
		const lines: string[] = [];
		let current = "";
		for (const item of content.items) {
			if (!("str" in item)) continue;
			current += `${current ? " " : ""}${item.str}`;
			if (item.hasEOL) {
				lines.push(current);
				current = "";
			}
		}
		if (current) lines.push(current);
		pages.push(lines.join("\n"));
	}
	return parseHistoryText(pages.join("\n"));
}

export function parseHistoryText(text: string): ImportedHistory {
	const normalized = text.replace(/\s+/g, " ");
	const nameMatch = text.match(
		/\n\s*([A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ ]{5,})\s*\n\s*Cartão\s+(\d+)/i,
	);
	const matches = [...normalized.matchAll(/\[([A-Z0-9]+)\]/g)];
	const items: ImportedHistoryItem[] = [];
	const ignoredCodes: string[] = [];

	for (let index = 0; index < matches.length; index++) {
		const match = matches[index];
		const rawCode = match[1].toUpperCase();
		const code = requirementFor(rawCode);
		const before = normalized.slice(Math.max(0, match.index - 30), match.index);
		const chunk = normalized.slice(
			match.index + match[0].length,
			matches[index + 1]?.index ?? normalized.length,
		);
		const status = acceptedStatuses.find((candidate) =>
			chunk
				.toLocaleLowerCase("pt-BR")
				.includes(candidate.toLocaleLowerCase("pt-BR")),
		);
		const subject = subjectByCode.get(code);
		if (!status || !subject) {
			if (!subject && !ignoredCodes.includes(rawCode))
				ignoredCodes.push(rawCode);
			continue;
		}
		const term =
			before.match(/(20\d{2}[/.-][12])\s*$/)?.[1]?.replace(/[/.]/, "-") ?? null;
		if (!items.some((item) => item.code === code))
			items.push({ code, name: subject.name, term, status });
	}

	return {
		studentName: nameMatch?.[1]?.trim() ?? null,
		enrollment: nameMatch?.[2] ?? null,
		items,
		ignoredCodes,
	};
}
