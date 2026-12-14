import { Slot } from "@radix-ui/react-slot";
import type * as React from "react";
import { cn } from "#/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: "default" | "outline" | "ghost";
	size?: "default" | "sm" | "icon";
	asChild?: boolean;
};

export function Button({
	className,
	variant = "default",
	size = "default",
	asChild,
	...props
}: Props) {
	const Component = asChild ? Slot : "button";
	return (
		<Component
			className={cn(
				"inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
				variant === "default" &&
					"bg-primary text-white shadow-sm hover:bg-[#5034cb]",
				variant === "outline" &&
					"border border-line bg-white text-ink hover:bg-soft",
				variant === "ghost" && "text-slate-600 hover:bg-slate-100",
				size === "default" && "h-11 px-4 text-sm",
				size === "sm" && "h-9 px-3 text-[13px]",
				size === "icon" && "size-10",
				className,
			)}
			{...props}
		/>
	);
}
