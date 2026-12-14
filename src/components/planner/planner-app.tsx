import {
	BookOpen,
	CalendarDays,
	ChartNoAxesColumn,
	Check,
	ChevronLeft,
	ChevronRight,
	CircleAlert,
	History,
	List,
	LockKeyhole,
	Trash2,
	X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	course,
	curriculumBlocks,
	sectionsBySubject,
	subjects,
} from "#/data/catalog";
import { emptyDraft, readDraft, storageKey } from "#/domain/planner/draft";
import {
	completedMandatoryCredits,
	findBestConflictSchedule,
	generateSchedules,
	getConflictPairs,
	isReleased,
	releaseReason,
} from "#/domain/planner/engine";
import type { PlannedSection, Section, Subject } from "#/domain/planner/types";
import { displayName, matches, SubjectSearch } from "../academic";
import { colors, days, sectionName, WeeklyCalendar } from "./weekly-calendar";

const sectionTimes = (section: Section) =>
	section.meetings
		.map((m) => `${days[m.day - 1].slice(0, 3)} ${m.start}–${m.end}`)
		.join(" · ");
const teachers = (section: Section) =>
	section.professors.map(displayName).join(", ") || "Docente a definir";
const natures = [...new Set(subjects.map((s) => s.nature))];

export function PlannerApp({
	completedCodes,
	onEditHistory,
}: {
	completedCodes: string[];
	onEditHistory: () => void;
}) {
	const completed = useMemo(() => new Set(completedCodes), [completedCodes]);
	const mandatoryCredits = useMemo(
		() => completedMandatoryCredits(subjects, completed),
		[completed],
	);
	const [draft, setDraft] = useState(() => {
		try {
			return readDraft(
				localStorage.getItem(storageKey),
				completed,
				mandatoryCredits,
			);
		} catch {
			return emptyDraft();
		}
	});
	const [failed, setFailed] = useState(false);
	const { selected, forced, alternative } = draft;
	const [search, setSearch] = useState("");
	const [nature, setNature] = useState("");
	const [filter, setFilter] = useState("all");
	const [list, setList] = useState(
		() => window.matchMedia("(max-width: 700px)").matches,
	);
	const [showWeek, setShowWeek] = useState(false);
	const [undo, setUndo] = useState<typeof draft | null>(null);

	useEffect(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(draft));
		} catch {
			setFailed(true);
		}
	}, [draft]);

	const offered = subjects.filter(
		(s) => sectionsBySubject[s.code]?.length && !completed.has(s.code),
	);
	const released = (s: Subject) => isReleased(s, completed, mandatoryCredits);
	const visible = offered.filter(
		(s) =>
			matches(s, search) &&
			(!nature || s.nature === nature) &&
			(filter === "all" ||
				(filter === "released" ? released(s) : selected.includes(s.code))),
	);
	const selectedSubjects = useMemo(
		() => subjects.filter((s) => selected.includes(s.code)),
		[selected],
	);
	const result = useMemo(
		() => generateSchedules(selectedSubjects, sectionsBySubject, forced),
		[selectedSubjects, forced],
	);
	const count = result.schedules.length;
	const index = count ? Math.min(alternative, count - 1) : 0;
	const schedule = useMemo(
		() =>
			result.schedules[index] ??
			findBestConflictSchedule(selectedSubjects, sectionsBySubject, forced),
		[result, index, selectedSubjects, forced],
	);
	const pairs = useMemo(() => getConflictPairs(schedule), [schedule]);
	const credits = selectedSubjects.reduce((sum, s) => sum + s.credits, 0);
	const toggle = (code: string) => {
		const nextForced = { ...forced };
		delete nextForced[code];
		setUndo(null);
		setDraft({
			selected: selected.includes(code)
				? selected.filter((c) => c !== code)
				: [...selected, code],
			forced: nextForced,
			alternative: 0,
		});
	};
	const switchView = (week: boolean) => {
		setShowWeek(week);
		window.scrollTo(0, 0);
	};
	const summary = `${selected.length} ${selected.length === 1 ? "disciplina" : "disciplinas"} · ${credits} créditos`;
	return (
		<main className="wrap planner">
			<div className="plan-head flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1>
						Meu semestre{" "}
						<span className="text-primary">
							{course.term.replace("-", "/")}
						</span>
					</h1>
					<p>
						{course.name} · {completed.size}{" "}
						{completed.size === 1 ? "concluída" : "concluídas"}
					</p>
				</div>
				<Button variant="outline" onClick={onEditHistory}>
					<History size={17} /> Editar histórico
				</Button>
			</div>
			{failed && (
				<p role="alert" className="mb-3 text-amber-800">
					Não foi possível salvar esta grade no navegador.
				</p>
			)}
			<div className="view-switch segmented">
				<button
					type="button"
					aria-pressed={!showWeek}
					onClick={() => switchView(false)}
				>
					<BookOpen size={16} />
					Disciplinas
				</button>
				<button
					type="button"
					aria-pressed={showWeek}
					onClick={() => switchView(true)}
				>
					<CalendarDays size={16} />
					Minha grade ({selected.length})
				</button>
			</div>
			<div className={`plan-layout ${showWeek ? "show-week" : ""}`}>
				<aside className="panel choices">
					<div className="space-y-4 border-b border-line p-5">
						<div className="flex items-center justify-between">
							<h2>
								<BookOpen size={20} /> Disciplinas
							</h2>
							<span className="text-xs">
								{visible.length} de {offered.length}
							</span>
						</div>
						<SubjectSearch value={search} onChange={setSearch} />
						<div className="grid grid-cols-2 gap-2">
							<select
								value={nature}
								onChange={(e) => setNature(e.target.value)}
								aria-label="Natureza"
							>
								<option value="">Todos os tipos</option>
								{natures.map((n) => (
									<option key={n}>{n}</option>
								))}
							</select>
							<select
								value={filter}
								onChange={(e) => setFilter(e.target.value)}
								aria-label="Disponibilidade"
							>
								<option value="all">Todas</option>
								<option value="released">Liberadas</option>
								<option value="selected">Selecionadas</option>
							</select>
						</div>
					</div>
					<div className="choice-list">
						{!visible.length && (
							<div className="empty">
								<p>
									{offered.length
										? "Nenhuma disciplina encontrada."
										: "Não há disciplinas pendentes nesta oferta."}
								</p>
								<button
									type="button"
									className="text-link mt-2"
									onClick={() => {
										if (!offered.length) onEditHistory();
										setSearch("");
										setFilter("all");
										setNature("");
									}}
								>
									{offered.length ? "Limpar filtros" : "Revisar histórico"}
								</button>
							</div>
						)}
						{visible.map((subject) => {
							const code = subject.code;
							const checked = selected.includes(code);
							const enabled = released(subject);
							const sections = sectionsBySubject[code];
							const source = sections[0];
							return (
								<div key={code} className="choice">
									<label
										className={enabled ? "cursor-pointer" : "cursor-default"}
									>
										<input
											type="checkbox"
											disabled={!enabled}
											hidden={!enabled}
											checked={checked}
											onChange={() => toggle(code)}
										/>
										{!enabled && (
											<LockKeyhole className="shrink-0 text-muted" size={18} />
										)}
										<span>
											<strong>{displayName(subject.name)}</strong>
											<small>
												{[...new Set(sections.map((s) => s.subjectCode))].join(
													" / ",
												)}{" "}
												<i /> Etapa {subject.stage ?? "livre"} <i />{" "}
												{subject.credits} cr.
											</small>
											<small>
												{subject.nature} <i />{" "}
												{sections.length === 1
													? "1 turma"
													: `${sections.length} turmas`}{" "}
												{source.subjectName?.includes("EAD") ? "EAD" : ""}
											</small>
											{!enabled && (
												<span className="mt-1 block text-xs text-amber-800">
													{releaseReason(subject, completed, mandatoryCredits)}
												</span>
											)}
										</span>
									</label>
									{checked && sections.length > 1 && (
										<select
											className="mt-3 w-full"
											aria-label={`Turma de ${displayName(subject.name)}`}
											value={forced[code] ?? ""}
											onChange={(e) =>
												setDraft({
													...draft,
													alternative: 0,
													forced: { ...forced, [code]: e.target.value },
												})
											}
										>
											<option value="">Escolha automática da turma</option>
											{sections.map((s) => (
												<option key={s.id} value={s.id}>
													Turma {s.label}
													{s.subjectName?.includes("EAD") ? " EAD" : ""} ·{" "}
													{sectionTimes(s)} · {teachers(s)}
												</option>
											))}
										</select>
									)}
									{checked && (
										<div className="mt-2 text-xs text-primary">
											{sectionTimes(
												schedule.find((item) => item.subject.code === code)
													?.section ?? source,
											)}
										</div>
									)}
								</div>
							);
						})}
					</div>
				</aside>
				<div className="week-pane min-w-0 space-y-5">
					<section className="panel p-4 sm:p-6">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div>
								<h2>
									<CalendarDays size={21} /> Minha grade
								</h2>
								<p aria-live="polite" className="mt-1 text-[13px]">
									{summary}
								</p>
							</div>
							{selected.length > 0 && (
								<div className="flex gap-2">
									<div className="segmented">
										<button
											type="button"
											aria-pressed={!list}
											onClick={() => setList(false)}
										>
											<CalendarDays size={15} />
											Semana
										</button>
										<button
											type="button"
											aria-pressed={list}
											onClick={() => setList(true)}
										>
											<List size={15} />
											Lista
										</button>
									</div>
									<Button
										variant="ghost"
										size="icon"
										aria-label="Limpar grade"
										title="Limpar grade"
										onClick={() => {
											setUndo(draft);
											setDraft(emptyDraft());
											setFilter("all");
										}}
									>
										<Trash2 size={17} />
									</Button>
								</div>
							)}
						</div>
						{!selected.length ? (
							<div className="empty-week">
								<CalendarDays size={42} strokeWidth={1.5} />
								<h3>{undo ? "Grade limpa" : "Sua semana começa aqui"}</h3>
								<p>
									Escolha disciplinas para ver as combinações de turmas e
									comparar os horários.
								</p>
								{undo ? (
									<Button
										variant="outline"
										onClick={() => {
											setDraft(undo);
											setUndo(null);
										}}
									>
										Desfazer
									</Button>
								) : (
									<Button
										className="choose-mobile"
										onClick={() => switchView(false)}
									>
										Escolher disciplinas
									</Button>
								)}
							</div>
						) : (
							<>
								{count > 0 ? (
									<div className="my-4 flex flex-wrap items-center justify-between gap-3">
										<span className="flex items-center gap-2 text-[13px] font-semibold text-emerald-700">
											<Check size={17} />
											Sem conflitos
										</span>
										<div className="flex items-center gap-3">
											<Button
												variant="outline"
												size="icon"
												aria-label="Grade anterior"
												disabled={count < 2}
												onClick={() =>
													setDraft({
														...draft,
														alternative: (index + count - 1) % count,
													})
												}
											>
												<ChevronLeft size={17} />
											</Button>
											<span
												aria-live="polite"
												className="text-[13px] font-semibold text-ink"
											>
												Grade {index + 1} de {count}
												{result.truncated ? "+" : ""}
											</span>
											<Button
												variant="outline"
												size="icon"
												aria-label="Próxima grade"
												disabled={count < 2}
												onClick={() =>
													setDraft({
														...draft,
														alternative: (index + 1) % count,
													})
												}
											>
												<ChevronRight size={17} />
											</Button>
										</div>
									</div>
								) : (
									<div
										className="my-4 rounded-xl bg-red-50 p-4 text-[13px] text-red-800"
										role="alert"
									>
										<strong className="flex items-center gap-2">
											<CircleAlert size={16} />
											Conflito de horários
										</strong>
										{pairs.map(({ first, second }) => (
											<p
												key={first.section.id + second.section.id}
												className="my-1"
											>
												{sectionName(first)} ({first.section.label}) ×{" "}
												{sectionName(second)} ({second.section.label})
											</p>
										))}
										Troque uma turma ou remova uma disciplina.
									</div>
								)}
								<WeeklyCalendar
									schedule={schedule}
									conflictPairs={pairs}
									list={list}
								/>
								<div className="mt-5 space-y-2">
									{schedule.map((item, i) => (
										<SectionDetail
											key={item.section.id}
											item={item}
											color={colors[i % colors.length]}
											onRemove={() => toggle(item.subject.code)}
										/>
									))}
								</div>
								<p className="mt-4 text-xs">
									Vagas oferecidas ao grupo na data da consulta. Confira a
									disponibilidade no Portal do Aluno.
								</p>
							</>
						)}
					</section>
					<Progress completed={completed} selected={selected} />
				</div>
			</div>
		</main>
	);
}

function SectionDetail({
	item,
	color,
	onRemove,
}: {
	item: PlannedSection;
	color: string;
	onRemove: () => void;
}) {
	const { section } = item;
	return (
		<div className="detail flex items-start gap-2">
			<details className="min-w-0 flex-1">
				<summary>
					<span className={`section-id ${color}`}>{section.label}</span>
					<span>
						<strong>{sectionName(item)}</strong>
						<small>
							{section.subjectCode} · {teachers(section)}
						</small>
					</span>
				</summary>
				<div className="mt-3 space-y-1 text-[13px]">
					{section.meetings.map((m) => (
						<p key={m.day + m.start}>
							<b>
								{days[m.day - 1]} {m.start}–{m.end}
							</b>{" "}
							· {m.location ?? "Local a definir"}
						</p>
					))}
					{section.seats && (
						<p>
							Vagas oferecidas · Veteranos {section.seats.returning} · Calouros{" "}
							{section.seats.incoming}
						</p>
					)}
					{item.subject.blocks.length > 0 && (
						<p>Bloco · {item.subject.blocks.map(displayName).join(", ")}</p>
					)}
					{section.note && <p className="text-amber-800">{section.note}</p>}
				</div>
			</details>
			<Button
				variant="ghost"
				size="icon"
				aria-label={`Remover ${sectionName(item)}`}
				onClick={onRemove}
			>
				<X size={17} />
			</Button>
		</div>
	);
}

function Progress({
	completed,
	selected,
}: {
	completed: Set<string>;
	selected: string[];
}) {
	return (
		<section className="panel p-5 sm:p-6">
			<h2>
				<ChartNoAxesColumn size={20} /> Progresso por bloco
			</h2>
			<p className="mb-5 mt-1 text-[13px]">
				Concluídas + selecionadas / total de disciplinas
			</p>
			<div className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
				{curriculumBlocks.map((block) => {
					const done = block.subjects.filter((code) =>
						completed.has(code),
					).length;
					const added = selected.filter((code) =>
						block.subjects.includes(code),
					).length;
					return (
						<div key={block.name}>
							<div className="mb-2 flex justify-between text-[13px]">
								<strong className="font-semibold text-ink">
									{displayName(block.name)}
								</strong>
								<span>
									{done}
									{added ? ` + ${added}` : ""} / {block.total}
								</span>
							</div>
							<div className="flex h-2 overflow-hidden rounded-lg bg-[#eeeff6]">
								<div
									className="bg-primary"
									style={{ width: `${(100 * done) / block.total}%` }}
								/>
								<div
									className="bg-[#b3a5fc]"
									style={{ width: `${(100 * added) / block.total}%` }}
								/>
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
}
