import {
	Atom,
	BookOpen,
	CalendarDays,
	ChartNoAxesCombined,
	CodeXml,
	DraftingCompass,
	FlaskConical,
	GraduationCap,
	Landmark,
	Search,
	Sigma,
	UserRound,
	X,
} from "lucide-react";
import {
	aliases,
	alternatives,
	course,
	sectionsBySubject,
} from "#/data/catalog";
import type { Subject } from "#/domain/planner/types";
import { Button } from "./ui/button";

export function Header({ signedIn }: { signedIn: boolean }) {
	return (
		<header className="topbar">
			<div className="wrap flex items-center gap-4">
				<a href="/" className="brand">
					<img src="/planeja.svg" width="37" height="37" alt="" />
					Planeja <span>UFRGS</span>
				</a>
				<span className="program hidden items-center gap-2 sm:flex">
					<GraduationCap size={18} />
					{course.name}
				</span>
				<span className="ml-auto flex items-center gap-2 font-semibold text-ink">
					<CalendarDays size={17} className="text-primary" />
					{course.term.replace("-", "/")}
				</span>
				{!signedIn && (
					<Button asChild variant="outline" size="sm">
						<a href="/entrar">
							<UserRound size={16} />
							Entrar
						</a>
					</Button>
				)}
			</div>
		</header>
	);
}

export function Footer() {
	return (
		<footer className="wrap flex flex-wrap justify-between gap-2 py-7 text-xs">
			<span>
				{course.name} · Currículo {course.curriculum} · Projeto independente da
				UFRGS
			</span>
			<span>
				Oferta de {course.retrievedAt.split("-").reverse().join("/")}. Confira
				no{" "}
				<a
					className="text-primary underline"
					href="https://www1.ufrgs.br/intranet/portal/public/index.php?cods=1,1,1,224"
					target="_blank"
					rel="noreferrer"
				>
					Portal do Aluno
				</a>
				.
			</span>
		</footer>
	);
}

export function displayName(value: string) {
	return value.toLowerCase().replace(/\p{L}+/gu, (word, index) => {
		if (/^(i{1,3}|iv|ead|pss)$/.test(word)) return word.toUpperCase();
		if (word === "a" && value[index + 1] === " " && value[index - 2] !== "-")
			return "a";
		if (index && /^(de|do|da|dos|das|e|em|para|aos|à|no|na|ao)$/.test(word))
			return word;
		return word[0].toUpperCase() + word.slice(1);
	});
}

const normalize = (s: string) =>
	s
		.toLowerCase()
		.normalize("NFD")
		.replace(/\p{Mark}/gu, "")
		.trim();
export function matches(subject: Subject, search: string) {
	const codes = [
		subject.code,
		...(aliases[subject.code] ?? []),
		...(alternatives[subject.code] ?? []),
	];
	const names = [
		subject.name,
		...(sectionsBySubject[subject.code]?.map((s) => s.subjectName) ?? []),
	];
	return (
		!search.trim() ||
		normalize([...codes, ...names].join(" ")).includes(normalize(search))
	);
}

export function SubjectSearch({
	value,
	onChange,
}: {
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<div className="search relative min-w-0 flex-1">
			<Search
				size={18}
				className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
			/>
			<input
				type="text"
				aria-label="Buscar disciplina por nome ou código"
				placeholder="Buscar por nome ou código"
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
			{value && (
				<button
					type="button"
					className="absolute right-1 top-1 rounded-lg p-2 hover:bg-soft"
					aria-label="Limpar busca"
					onClick={() => onChange("")}
				>
					<X size={18} />
				</button>
			)}
		</div>
	);
}

function iconFor({ code, name }: Subject) {
	switch (code.slice(0, 3)) {
		case "MAT":
			return [Sigma, "violet"] as const;
		case "FIS":
			return [Atom, "rose"] as const;
		case "ARQ":
			return [DraftingCompass, "cyan"] as const;
		case "QUI":
			return [FlaskConical, "green"] as const;
		case "DIR":
		case "HUM":
			return [Landmark, "rose"] as const;
	}
	if (/COMPUTA|DADOS|INFORMAÇÃO/.test(name)) return [CodeXml, "green"] as const;
	if (/INTRODUÇÃO|PRÁTICA/.test(name)) return [BookOpen, "orange"] as const;
	return [ChartNoAxesCombined, "blue"] as const;
}

export function SubjectIcon({ subject }: { subject: Subject }) {
	const [Icon, tone] = iconFor(subject);
	return (
		<span className={`subject-icon ${tone}`}>
			<Icon size={19} />
		</span>
	);
}
