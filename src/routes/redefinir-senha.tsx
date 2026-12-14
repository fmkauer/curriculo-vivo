import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/redefinir-senha")({
	validateSearch: (search: Record<string, unknown>) => ({
		token: typeof search.token === "string" ? search.token : "",
	}),
	component: ResetPassword,
});

function ResetPassword() {
	const { token } = Route.useSearch();
	const navigate = useNavigate();
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	return (
		<main className="grid min-h-screen place-items-center p-5">
			<form
				className="w-full max-w-sm panel p-7"
				onSubmit={async (event) => {
					event.preventDefault();
					if (password.length < 6)
						return setError("Use pelo menos 6 caracteres.");
					const result = await authClient.resetPassword({
						token,
						newPassword: password,
					});
					if (result.error)
						return setError(result.error.message ?? "Token inválido.");
					await navigate({ to: "/entrar" });
				}}
			>
				<h1 className="text-xl font-black">Definir nova senha</h1>
				<p className="mt-1 text-xs text-slate-500">
					O link é válido por tempo limitado.
				</p>
				{!token && (
					<p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
						Este link não contém um token. Peça o link completo ao
						administrador.
					</p>
				)}
				<input
					type="password"
					value={password}
					onChange={(event) => setPassword(event.target.value)}
					autoComplete="new-password"
					aria-label="Nova senha"
					placeholder="Nova senha"
					className="mt-5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
				/>
				{error && <p className="mt-3 text-xs text-red-700">{error}</p>}
				<Button className="mt-4 w-full" disabled={!token}>
					Salvar nova senha
				</Button>
				<Link
					to="/entrar"
					className="mt-4 block text-center text-xs font-bold text-primary"
				>
					Voltar ao login
				</Link>
			</form>
		</main>
	);
}
