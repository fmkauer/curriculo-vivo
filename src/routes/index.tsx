import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Footer, Header } from "#/components/academic";
import {
	type AcademicProfile,
	CourseHistoryOnboarding,
} from "#/components/onboarding/course-history-onboarding";
import { PlannerApp } from "#/components/planner/planner-app";
import { requirementFor } from "#/data/catalog";

export const Route = createFileRoute("/")({ component: Home });
const profileKey = "planeja-ufrgs-academic-profile";

function normalize(profile: AcademicProfile | null) {
	if (!Array.isArray(profile?.completedCodes)) return null;
	const codes = profile.completedCodes
		.filter((code) => typeof code === "string")
		.map(requirementFor);
	return { ...profile, completedCodes: [...new Set(codes)] };
}

function Home() {
	const [profile, setProfile] = useState<AcademicProfile | null>();
	const [editing, setEditing] = useState(false);
	const [signedIn, setSignedIn] = useState(false);
	const [notice, setNotice] = useState("");

	useEffect(() => {
		let local: AcademicProfile | null = null;
		try {
			local = normalize(JSON.parse(localStorage.getItem(profileKey) ?? "null"));
		} catch {
			/* Local storage is optional. */
		}
		const controller = new AbortController();
		fetch("/api/profile", { signal: controller.signal })
			.then(async (response) => {
				const current = response.ok
					? normalize((await response.json()).profile)
					: local;
				if (!controller.signal.aborted) {
					setSignedIn(response.ok);
					setProfile(current);
				}
			})
			.catch(() => {
				if (!controller.signal.aborted) setProfile(local);
			});
		return () => controller.abort();
	}, []);

	async function save(next: AcademicProfile) {
		let local = false;
		try {
			localStorage.setItem(profileKey, JSON.stringify(next));
			local = true;
		} catch {
			/* May still save remotely. */
		}
		const response = signedIn
			? await fetch("/api/profile", {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(next),
				}).catch(() => null)
			: null;
		setNotice(
			response?.ok || (local && !signedIn)
				? ""
				: local
					? "Histórico salvo apenas neste navegador. Não foi possível sincronizar com a conta."
					: "Não foi possível salvar seu histórico. As alterações valem apenas nesta sessão.",
		);
		setProfile(next);
		setEditing(false);
		window.scrollTo(0, 0);
	}
	if (profile === undefined)
		return (
			<div
				aria-live="polite"
				className="grid min-h-screen place-items-center text-primary"
			>
				<LoaderCircle className="size-8 animate-spin" />
				<span className="sr-only">Carregando planejamento</span>
			</div>
		);
	return (
		<>
			<Header signedIn={signedIn} />
			{notice && (
				<p className="wrap mt-4 text-amber-800" aria-live="polite">
					{notice}
				</p>
			)}
			{!profile || editing ? (
				<CourseHistoryOnboarding
					initial={profile}
					onComplete={save}
					onCancel={() => {
						setEditing(false);
						window.scrollTo(0, 0);
					}}
				/>
			) : (
				<PlannerApp
					completedCodes={profile.completedCodes}
					onEditHistory={() => {
						setEditing(true);
						window.scrollTo(0, 0);
					}}
				/>
			)}
			<Footer />
		</>
	);
}
