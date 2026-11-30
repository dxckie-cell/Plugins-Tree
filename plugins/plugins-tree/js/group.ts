export interface Entry {
	id: string
	name: string
	description: string
	dev: string
}

const byText = (a: string, b: string) =>
	a.localeCompare(b, undefined, { sensitivity: 'base' })

/** Devs A-Z, each with their plugins A-Z. */
export function groupByDev(entries: Entry[]): [dev: string, plugins: Entry[]][] {
	const groups = new Map<string, Entry[]>()
	for (const entry of entries)
		groups.set(entry.dev, [...(groups.get(entry.dev) ?? []), entry])

	return [...groups]
		.map(([dev, list]): [string, Entry[]] => [
			dev,
			list.sort((a, b) => byText(a.name, b.name)),
		])
		.sort((a, b) => byText(a[0], b[0]))
}
