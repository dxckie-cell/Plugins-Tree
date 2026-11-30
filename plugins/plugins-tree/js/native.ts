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

/**
 * Plugin ID to the repo that lists it.
 * shortcut: a plugin listed by two repos goes to the first, upgrade if Valenced exposes the real install source.
 */
export async function loadRepoNames() {
	const repos = (await callNativeMethod('valenced.plugins.repos.list', [])).filter(
		repo => repo.enabled,
	)
	const lists = await Promise.all(
		repos.map(repo =>
			callNativeMethod('valenced.plugins.repos.listPlugins', [repo.url]).catch(
				() => [],
			),
		),
	)
	return namesById(repos, lists)
}
