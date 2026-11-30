export interface Entry {
	id: string
	name: string
	description: string
	repo: string
}

export const SIDELOADED = 'Sideloaded'
export const BUILTIN = 'Built-in'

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

const host = (url: string) => url.replace(/^\w+:\/\//, '').replace(/\/+$/, '')

interface Repo {
	url: string
	name: string | null
}

interface Installed {
	manifest: { id: string }
	source?: { repo: string | null } | null
}

/**
 * Plugin ID to the group it belongs in, from where each plugin was installed.
 * Repos sharing a name get their host added; plugins missing from the map are built in.
 */
export function sourceLabels(repos: Repo[], installed: Installed[]): Map<string, string> {
	const label = (url: string) => {
		const name = repos.find(repo => repo.url === url)?.name
		if (!name) return host(url)
		return repos.filter(repo => repo.name === name).length > 1
			? `${name} (${host(url)})`
			: name
	}
	return new Map(
		installed.map(({ manifest, source }) => [
			manifest.id,
			source?.repo ? label(source.repo) : SIDELOADED,
		]),
	)
}
