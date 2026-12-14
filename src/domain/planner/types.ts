export type Nature = "Obrigatória" | "Eletiva" | "Alternativa" | "Adicional";

export type Meeting = {
	day: number;
	start: string;
	end: string;
	location?: string | null;
};

export type Section = {
	subjectCode?: string;
	subjectName?: string;
	seats?: { returning: number; incoming: number };
	note?: string;
	id: string;
	label: string;
	professors: string[];
	meetings: Meeting[];
};

export type Subject = {
	code: string;
	name: string;
	hours: number;
	credits: number;
	stage: number | null;
	nature: Nature;
	blocks: string[];
	prerequisites: string[];
	minMandatoryCredits?: number | null;
	allowConflict?: boolean;
};

export type Offering = {
	subjectCode: string;
	subjectName?: string;
	credits?: number;
	sections: Section[];
};

export type PlannedSection = {
	subject: Subject;
	section: Section;
};

export type ScheduleResult = {
	schedules: PlannedSection[][];
	truncated: boolean;
};
