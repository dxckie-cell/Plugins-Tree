import { callNativeMethod } from '@valenced/modules/native'
import { namesById } from './group'

declare module '@valenced/modules/native' {
	interface NativeMethods {
		'valenced.plugins.repos.list': [
			[],
			{ url: string; name: string | null; enabled: boolean }[],
		]
		'valenced.plugins.repos.listPlugins': [[url: string], { id: string }[]]
	}
}

// The bridge may hand back JSON text instead of the typed value.
const parsed = <T>(value: T | string): T =>
	typeof value === 'string' ? JSON.parse(value) : value

/**
 * Plugin ID to the repo that lists it.
 * shortcut: a plugin listed by two repos goes to the first, upgrade if Valenced exposes the real install source.
 */
export async function loadRepoNames() {
	const raw = await callNativeMethod('valenced.plugins.repos.list', [])
	const all = parsed(raw)
	if (!Array.isArray(all))
		throw new Error(`repos.list gave ${typeof raw}: ${String(JSON.stringify(raw)).slice(0, 80)}`)
	const repos = all.filter(repo => repo.enabled)
	const lists = await Promise.all(
		repos.map(repo =>
			callNativeMethod('valenced.plugins.repos.listPlugins', [repo.url]).then(
				parsed,
				() => [],
			),
		),
	)
	return namesById(repos, lists)
}
