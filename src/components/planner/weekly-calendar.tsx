import {
	type ConflictPair,
	meetingsOverlap,
	toMinutes,
} from "#/domain/planner/engine";
import type { Meeting, PlannedSection } from "#/domain/planner/types";
import { displayName } from "../academic";

type CalendarEvent = {
	item: PlannedSection;
	meeting: Meeting;
	colorIndex: number;
	column: number;
	columns: number;
};

export function layoutDayEvents(
	schedule: PlannedSection[],
	day: number,
): CalendarEvent[] {
	const events = schedule
		.flatMap((item, colorIndex) =>
			item.section.meetings
				.filter((meeting) => meeting.day === day)
				.map((meeting) => ({
					item,
					meeting,
					colorIndex,
					column: 0,
					columns: 1,
				})),
		)
		.sort(
			(first, second) =>
				toMinutes(first.meeting.start) - toMinutes(second.meeting.start) ||
				toMinutes(first.meeting.end) - toMinutes(second.meeting.end),
		);
	let startIndex = 0;
	while (startIndex < events.length) {
		let endIndex = startIndex + 1;
		let clusterEnd = toMinutes(events[startIndex].meeting.end);
		while (
			endIndex < events.length &&
			toMinutes(events[endIndex].meeting.start) < clusterEnd
		) {
			clusterEnd = Math.max(
				clusterEnd,
				toMinutes(events[endIndex].meeting.end),
			);
			endIndex++;
		}
		const columnEnds: number[] = [];
		for (const event of events.slice(startIndex, endIndex)) {
			let column = columnEnds.findIndex(
				(columnEnd) => columnEnd <= toMinutes(event.meeting.start),
			);
			if (column === -1) {
				column = columnEnds.length;
				columnEnds.push(toMinutes(event.meeting.end));
			} else columnEnds[column] = toMinutes(event.meeting.end);
			event.column = column;
		}
		const columns = Math.max(1, columnEnds.length);
		for (const event of events.slice(startIndex, endIndex))
			event.columns = columns;
		startIndex = endIndex;
	}
	return events;
}

export function meetingHasConflict(
	item: PlannedSection,
	meeting: Meeting,
	conflictPairs: ConflictPair[],
) {
	return conflictPairs.some((pair) => {
		const other =
			pair.first.section.id === item.section.id
				? pair.second
				: pair.second.section.id === item.section.id
					? pair.first
					: null;
		return (
			other?.section.meetings.some((candidate) =>
				meetingsOverlap(meeting, candidate),
			) ?? false
		);
	});
}

export const days = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const colors = ["violet", "green", "orange", "blue", "rose", "cyan"];
export const sectionName = (item: PlannedSection) =>
	displayName(item.section.subjectName || item.subject.name);

export function calendarHours(schedule: PlannedSection[]) {
	const meetings = schedule.flatMap((item) => item.section.meetings);
	const start = Math.floor(
		Math.min(...meetings.map((m) => toMinutes(m.start))) / 60,
	);
	const end = Math.ceil(
		Math.max(...meetings.map((m) => toMinutes(m.end))) / 60,
	);
	return {
		start: Math.min(start, 19),
		end: Math.min(24, Math.max(end, start + 5)),
	};
}

export function WeeklyCalendar({
	schedule,
	conflictPairs = [],
	list,
}: {
	schedule: PlannedSection[];
	conflictPairs?: ConflictPair[];
	list: boolean;
}) {
	if (!schedule.length) return null;
	const { start, end } = calendarHours(schedule);
	const visibleDays = days.slice(
		0,
		schedule.some((s) => s.section.meetings.some((m) => m.day === 6)) ? 6 : 5,
	);
	if (list)
		return (
			<div className="agenda">
				{visibleDays.map((day, d) => {
					const events = layoutDayEvents(schedule, d + 1);
					return !events.length ? null : (
						<div key={day}>
							<h3>{day}</h3>
							{events.map(({ item, meeting, colorIndex }) => (
								<div
									key={item.section.id + meeting.start}
									className="agenda-row"
								>
									<strong>
										{meeting.start}
										<br />
										{meeting.end}
									</strong>
									<div
										className={
											meetingHasConflict(item, meeting, conflictPairs)
												? "clash"
												: colors[colorIndex % colors.length]
										}
									>
										<b>{sectionName(item)}</b> · {item.section.label}
										{meeting.location && (
											<span className="block">{meeting.location}</span>
										)}
									</div>
								</div>
							))}
						</div>
					);
				})}
			</div>
		);
	const rowHeight = end - start > 10 ? 48 : 60;
	return (
		<div className="overflow-x-auto rounded-xl border border-line">
			<div
				className="week"
				style={{
					gridTemplateColumns: `50px repeat(${visibleDays.length},minmax(100px,1fr))`,
				}}
			>
				<div className="day-name sticky left-0 z-10" />
				{visibleDays.map((day) => (
					<div className="day-name" key={day}>
						{day}
					</div>
				))}
				<div className="time-axis">
					{Array.from({ length: end - start }, (_, i) => i + start).map(
						(hour) => (
							<div key={hour} style={{ height: rowHeight }}>
								{String(hour).padStart(2, "0")}:00
							</div>
						),
					)}
				</div>
				{visibleDays.map((day, dayIndex) => (
					<div
						key={day}
						className="day"
						style={{ backgroundSize: `100% ${rowHeight}px` }}
					>
						{layoutDayEvents(schedule, dayIndex + 1).map(
							({ item, meeting, colorIndex, column, columns }) => {
								const conflict = meetingHasConflict(
									item,
									meeting,
									conflictPairs,
								);
								const label = `${sectionName(item)} · Turma ${item.section.label} · ${meeting.start}–${meeting.end} · ${meeting.location ?? "Local a definir"}`;
								return (
									<div
										key={item.section.id + meeting.start}
										title={label}
										className={`event ${toMinutes(meeting.end) - toMinutes(meeting.start) > 120 ? "long" : ""} ${conflict ? "clash" : colors[colorIndex % colors.length]}`}
										style={{
											top:
												(toMinutes(meeting.start) / 60 - start) * rowHeight + 2,
											height:
												((toMinutes(meeting.end) - toMinutes(meeting.start)) /
													60) *
													rowHeight -
												4,
											left: `calc(${(column * 100) / columns}% + 2px)`,
											width: `calc(${100 / columns}% - 4px)`,
										}}
									>
										<span>
											{meeting.start}–{meeting.end}
										</span>
										<b>{sectionName(item)}</b>
										<span>
											{conflict ? "Conflito · " : ""}Turma {item.section.label}
										</span>
									</div>
								);
							},
						)}
					</div>
				))}
			</div>
		</div>
	);
}
