import * as components from '@valenced/components'
import { Design } from '@valenced/discord/design'
import { useEffect, useRef, useState } from 'react'
import { ScrollView, View } from 'react-native'
import { BUILTIN, type Entry, groupByRepo } from './group'
import { loadSources } from './native'
import { state } from './state'
import type { PluginApi } from '@valenced/plugins/types'

type Match = Parameters<PluginApi['pluginSettings']['claimPlugins']>[0]

/**
 * Valenced has no public list of installed plugins, but the Plugins page calls `match`
 * with each one. So a zero-height page collects them and `match` always says no.
 * shortcut: needs the Plugins page to run `match` on mount, upgrade if Valenced adds a real list.
 */
export default function Tree() {
	const { Page } = components
	const { Stack, TableRow, TableRowGroup } = Design
	const { pluginSettings } = state
	const found = useRef(new Map<string, Omit<Entry, 'repo'>>())
	const [repoNames, setRepoNames] = useState<Map<string, string>>()
	const [failed, setFailed] = useState<string>()
	const [, rerender] = useState(0)

	// `match` runs during render, so the list is ready right after mount; the timer covers late runs.
	useEffect(() => {
		rerender(1)
		const timer = setTimeout(() => rerender(2), 500)
		loadSources().then(setRepoNames, e => setFailed(String(e?.message ?? e)))
		return () => clearTimeout(timer)
	}, [])

	if (!pluginSettings) return null

	const collect: Match = ({ id, name, description }) => {
		found.current.set(id, { id, name, description })
		return false
	}
	const loading = !repoNames && !failed
	const tree = groupByRepo(
		(loading ? [] : [...found.current.values()]).map(plugin => ({
			...plugin,
			repo: repoNames?.get(plugin.id) ?? BUILTIN,
		})),
	)

	return (
		<Page>
			<View style={{ height: 0, overflow: 'hidden' }}>
				<pluginSettings.PluginsPage match={collect} />
			</View>
			<ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
				<Stack spacing={24}>
					{failed && (
						<TableRowGroup>
							<TableRow
								label="Couldn't read repositories"
								subLabel={`${failed} (plugins are listed under Built-in)`}
							/>
						</TableRowGroup>
					)}
					{tree.length === 0 && (
						<TableRowGroup>
							<TableRow label={loading ? 'Loading…' : 'No plugins found'} />
						</TableRowGroup>
					)}
					{tree.map(([repo, plugins]) => (
						<TableRowGroup key={repo} title={`${repo} (${plugins.length})`}>
							{plugins.map(plugin => (
								<TableRow
									key={plugin.id}
									label={plugin.name}
									subLabel={plugin.description}
									arrow
									onPress={() => pluginSettings.showPluginOptionsSheet(plugin.id)}
								/>
							))}
						</TableRowGroup>
					))}
				</Stack>
			</ScrollView>
		</Page>
	)
}
