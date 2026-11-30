export interface Entry {
	id: string
	name: string
	description: string
	repo: string
}

export const SIDELOADED = 'Sideloaded'

const byText = (a: string, b: string) =>
	a.localeCompare(b, undefined, { sensitivity: 'base' })

/** Repos A-Z, each with their plugins A-Z. */
export function groupByRepo(entries: Entry[]): [repo: string, plugins: Entry[]][] {
	const groups = new Map<string, Entry[]>()
	for (const entry of entries)
		groups.set(entry.repo, [...(groups.get(entry.repo) ?? []), entry])

	return [...groups]
		.map(([repo, list]): [string, Entry[]] => [
			repo,
			list.sort((a, b) => byText(a.name, b.name)),
		])
		.sort((a, b) => byText(a[0], b[0]))
}

/** Plugin ID to repo name; the first repo that lists a plugin wins. */
export function namesById(
	repos: { name: string | null; url: string }[],
	lists: { id: string }[][],
): Map<string, string> {
	const names = new Map<string, string>()
	repos.forEach((repo, i) => {
		for (const { id } of lists[i] ?? [])
			if (!names.has(id)) names.set(id, repo.name ?? repo.url)
	})
	return names
}
