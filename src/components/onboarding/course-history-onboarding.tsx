import {
	ArrowRight,
	Check,
	FileUp,
	LibraryBig,
	ListChecks,
	LoaderCircle,
	Upload,
	X,
} from "lucide-react";
import { useRef, useState } from "react";
import {
	displayName,
	matches,
	SubjectIcon,
	SubjectSearch,
} from "#/components/academic";
import { Button } from "#/components/ui/button";
import { aliases, alternatives, course, subjects } from "#/data/catalog";
import {
	type ImportedHistory,
	parseHistoryPdf,
} from "#/domain/history/parse-history";

export type AcademicProfile = {
	completedCodes: string[];
	studentName?: string | null;
	enrollment?: string | null;
	importedAt?: string | null;
};

const stages = [...new Set(subjects.map((s) => s.stage))];
const stageName = (stage: number | null) =>
	stage ? `Etapa ${stage}` : "Sem etapa";
type Props = {
	initial?: AcademicProfile | null;
	onComplete: (profile: AcademicProfile) => Promise<void>;
	onCancel: () => void;
};

export function CourseHistoryOnboarding({
	initial,
	onComplete,
	onCancel,
}: Props) {
	const input = useRef<HTMLInputElement>(null);
	const [completed, setCompleted] = useState(
		new Set(initial?.completedCodes ?? []),
	);
	const [search, setSearch] = useState("");
	const [stage, setStage] = useState("all");
	const [onlySelected, setOnlySelected] = useState(false);
	const [imported, setImported] = useState<ImportedHistory | null>(null);
	const [importing, setImporting] = useState(false);
	const [dragging, setDragging] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const importFile = async (file?: File) => {
		if (!file || importing || saving) return;
		setImporting(true);
		setError("");
		try {
			const result = await parseHistoryPdf(file);
			if (!result.items.length) throw new Error();
			setImported(result);
			setCompleted(new Set(result.items.map((item) => item.code)));
			setSearch("");
			setStage("all");
			setOnlySelected(true);
		} catch {
			setError(
				"Não encontrei disciplinas. Use o PDF “Histórico do Curso” do Portal do Aluno ou marque as disciplinas manualmente.",
			);
		} finally {
			setImporting(false);
		}
	};

	function change(codes: string[], checked: boolean) {
		const next = new Set(completed);
		for (const code of codes) {
			if (checked) next.add(code);
			else next.delete(code);
		}
		setCompleted(next);
	}

	const visible = subjects.filter(
		(subject) =>
			(stage === "all" || String(subject.stage) === stage) &&
			(!onlySelected || completed.has(subject.code)) &&
			matches(subject, search),
	);
	const credits = subjects.reduce(
		(total, s) => total + (completed.has(s.code) ? s.credits : 0),
		0,
	);
	const busy = importing || saving;
	const save = async () => {
		setSaving(true);
		try {
			await onComplete({
				...initial,
				completedCodes: [...completed],
				...(imported && {
					studentName: imported.studentName,
					enrollment: imported.enrollment,
					importedAt: new Date().toISOString(),
				}),
			});
		} finally {
			setSaving(false);
		}
	};

	return (
		<main className="wrap history">
			<div className="intro">
				<div>
					<div className="steps">
						<span aria-current="step">
							<b>1</b> Histórico
						</span>
						<i />
						<span>
							<b>2</b> Planejador
						</span>
					</div>
					<h1>Quais disciplinas você já cursou?</h1>
					<p>
						<span className="course-mobile">{course.name} · </span>Marque as
						disciplinas concluídas ou importe seu histórico para montar a grade
						de {course.term.replace("-", "/")}.
					</p>
				</div>
				<img src="/study.svg" alt="" className="art" width="320" height="144" />
			</div>

			<div className="history-layout">
				<section className="panel catalog">
					<div className="p-5 sm:p-6">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h2>
								<LibraryBig size={21} /> Disciplinas do curso
							</h2>
							<button
								type="button"
								className="text-link"
								aria-pressed={onlySelected}
								onClick={() => setOnlySelected(!onlySelected)}
							>
								{onlySelected
									? "Mostrar todas"
									: `Selecionadas (${completed.size})`}
							</button>
						</div>
						<div className="mt-5 flex flex-col gap-3 sm:flex-row">
							<SubjectSearch value={search} onChange={setSearch} />
							<select
								value={stage}
								onChange={(e) => setStage(e.target.value)}
								aria-label="Filtrar por etapa"
							>
								<option value="all">Todas as etapas</option>
								{stages.map((value) => (
									<option key={String(value)} value={String(value)}>
										{stageName(value)}
									</option>
								))}
							</select>
						</div>
					</div>
					{!visible.length && (
						<div className="empty">
							<p>
								{onlySelected && !completed.size
									? "Nenhuma disciplina selecionada."
									: "Nenhuma disciplina encontrada."}
							</p>
							<button
								type="button"
								className="text-link mt-2"
								onClick={() => {
									setStage("all");
									setOnlySelected(false);
									setSearch("");
								}}
							>
								Ver todas as disciplinas
							</button>
						</div>
					)}
					{stages.map((value) => {
						const group = visible.filter((s) => s.stage === value);
						if (!group.length) return null;
						const count = group.filter((s) => completed.has(s.code)).length;
						const all = count === group.length;
						return (
							<div key={String(value)}>
								<div className="group-label">
									<h3>
										{stageName(value)}{" "}
										<span>
											{count}/{group.length}
										</span>
									</h3>
									<button
										type="button"
										disabled={busy}
										className="text-link"
										onClick={() =>
											change(
												group.map((s) => s.code),
												!all,
											)
										}
									>
										{all
											? "Desmarcar"
											: search.trim()
												? "Marcar resultados"
												: "Marcar todas"}
									</button>
								</div>
								{group.map((subject) => {
									const checked = completed.has(subject.code);
									return (
										<label key={subject.code} className="subject-row">
											<SubjectIcon subject={subject} />
											<span className="min-w-0 flex-1">
												<strong>{displayName(subject.name)}</strong>
												<small>
													{[
														subject.code,
														...(alternatives[subject.code] ?? []),
														...(aliases[subject.code] ?? []),
													].join(" / ")}{" "}
													<i /> {subject.credits} cr. <i /> {subject.nature}
												</small>
											</span>
											<input
												type="checkbox"
												disabled={busy}
												checked={checked}
												onChange={(e) =>
													change([subject.code], e.target.checked)
												}
											/>
										</label>
									);
								})}
							</div>
						);
					})}
				</section>
				<aside className="side">
					<section className="panel upload">
						<h2>
							<FileUp size={21} /> Importar histórico
						</h2>
						<p>
							Use o PDF do <strong>Histórico do Curso</strong> disponível no
							Portal do Aluno da UFRGS.
						</p>
						<input
							ref={input}
							hidden
							type="file"
							accept="application/pdf,.pdf"
							onChange={(e) => {
								importFile(e.target.files?.[0]);
								e.target.value = "";
							}}
						/>
						<button
							type="button"
							disabled={busy}
							className={`drop ${dragging ? "dragging" : ""}`}
							onClick={() => input.current?.click()}
							onDragOver={(e) => {
								e.preventDefault();
								setDragging(true);
							}}
							onDragLeave={() => setDragging(false)}
							onDrop={(e) => {
								e.preventDefault();
								setDragging(false);
								importFile(e.dataTransfer.files[0]);
							}}
						>
							{importing ? (
								<LoaderCircle className="animate-spin" />
							) : (
								<Upload size={23} />
							)}
							{importing ? "Lendo histórico…" : "Selecionar PDF"}
							<span className="hidden sm:block">ou arraste o arquivo aqui</span>
						</button>
						{error && (
							<p role="alert" className="text-red-700">
								{error}
							</p>
						)}
						{imported && (
							<div
								aria-live="polite"
								className="mt-4 text-[13px] text-emerald-800"
							>
								<Check className="mr-1 inline" size={16} />
								{imported.items.length} reconhecidas. Revise a seleção,
								incluindo{" "}
								{
									imported.items.filter((i) => i.status === "Matriculado")
										.length
								}{" "}
								matriculadas.
								{imported.ignoredCodes.length > 0 && (
									<div className="mt-2 text-amber-800">
										Códigos sem correspondência no currículo:{" "}
										{imported.ignoredCodes.join(", ")}.
									</div>
								)}
							</div>
						)}
					</section>
					<section className="panel summary">
						<div className="flex items-center justify-between gap-2">
							<h2>
								<ListChecks size={21} /> Sua seleção
							</h2>
							{initial && (
								<button
									type="button"
									className="text-link"
									disabled={busy}
									onClick={onCancel}
								>
									Cancelar
								</button>
							)}
						</div>
						<div className="totals" aria-live="polite">
							<span>
								<b>{completed.size}</b>{" "}
								{completed.size === 1 ? "disciplina" : "disciplinas"}
							</span>
							<span>
								<b>{credits}</b> créditos
							</span>
						</div>
						<Button className="w-full" disabled={busy} onClick={save}>
							{saving ? (
								<LoaderCircle className="animate-spin" size={18} />
							) : null}
							{initial ? "Salvar e voltar" : "Ir para o planejador"}
							<ArrowRight size={18} />
						</Button>
						<p>
							{completed.size || initial
								? "Você pode editar seu histórico depois."
								: "Calouro? Continue sem selecionar disciplinas."}
						</p>
					</section>
				</aside>
			</div>
			{initial && (
				<button
					type="button"
					disabled={busy}
					className="mobile-cancel text-link"
					onClick={onCancel}
				>
					<X size={15} /> Cancelar edição
				</button>
			)}
		</main>
	);
}
