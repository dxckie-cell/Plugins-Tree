import { callNativeMethod } from '@valenced/modules/native'
import { namesById } from './group'

interface Repo {
	url: string
	name: string | null
	enabled: boolean
}

declare module '@valenced/modules/native' {
	interface NativeMethods {
		'valenced.plugins.repos.list': [[], Repo[]]
		'valenced.plugins.repos.listPlugins': [[url: string], { id: string }[]]
	}
}

// The bridge answers with JSON text or an object, wrapped as { result }.
const unwrap = (value: unknown): unknown => {
	const parsed = typeof value === 'string' ? JSON.parse(value) : value
	return parsed && typeof parsed === 'object' && 'result' in parsed
		? parsed.result
		: parsed
}

/**
 * Plugin ID to the repo that lists it.
 * shortcut: a plugin listed by two repos goes to the first, upgrade if Valenced exposes the real install source.
 */
export async function loadRepoNames() {
	const raw = await callNativeMethod('valenced.plugins.repos.list', [])
	const all = unwrap(raw)
	if (!Array.isArray(all))
		throw new Error(`repos.list gave ${typeof raw}: ${String(JSON.stringify(raw)).slice(0, 80)}`)
	const repos = (all as Repo[]).filter(repo => repo.enabled)
	const lists = await Promise.all(
		repos.map(repo =>
			callNativeMethod('valenced.plugins.repos.listPlugins', [repo.url]).then(
				listing => {
					const plugins = unwrap(listing)
					return Array.isArray(plugins) ? (plugins as { id: string }[]) : []
				},
				() => [],
			),
		),
	)
	return namesById(repos, lists)
}
