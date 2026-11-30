import * as components from '@valenced/components'
import { Design } from '@valenced/discord/design'
import { getPluginContributorName } from '@valenced/plugins/utils'
import { useEffect, useRef, useState } from 'react'
import { ScrollView, View } from 'react-native'
import { type Entry, groupByDev } from './group'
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
	const found = useRef(new Map<string, Entry>())
	const [, rerender] = useState(0)

	// `match` runs during render, so the list is ready right after mount; the timer covers late runs.
	useEffect(() => {
		rerender(1)
		const timer = setTimeout(() => rerender(2), 500)
		return () => clearTimeout(timer)
	}, [])

	if (!pluginSettings) return null

	const collect: Match = ({ id, name, description, author }) => {
		found.current.set(id, {
			id,
			name,
			description,
			dev: getPluginContributorName(author),
		})
		return false
	}
	const tree = groupByDev([...found.current.values()])

	return (
		<Page>
			<View style={{ height: 0, overflow: 'hidden' }}>
				<pluginSettings.PluginsPage match={collect} />
			</View>
			<ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
				<Stack spacing={24}>
					{tree.length === 0 && (
						<TableRowGroup>
							<TableRow label="No plugins found" />
						</TableRowGroup>
					)}
					{tree.map(([dev, plugins]) => (
						<TableRowGroup key={dev} title={`${dev} (${plugins.length})`}>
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
