import TableRowAssetIcon from '@valenced/components/TableRowAssetIcon'
import {
	addSettingsItemToSection,
	refreshSettings,
	registerSettingsItems,
} from '@valenced/discord/modules/settings'
import { ROUTE, SETTING } from './constants'
import Tree from './Tree'
import type { SettingsItem } from '@valenced/discord/modules/settings'

const item: SettingsItem = {
	parent: null,
	type: 'route',
	IconComponent: () => <TableRowAssetIcon name="ChannelListIcon" />,
	useTitle: () => 'Plugins Tree',
	screen: { route: ROUTE, getComponent: () => Tree },
}

/** Adds a Plugins Tree row to Settings, right under Plugins. */
export default function register() {
	const unregister = registerSettingsItems({ [SETTING]: item })
	const remove = addSettingsItemToSection('VALENCED', SETTING, 2)
	refreshSettings()

	return () => {
		remove()
		unregister()
		refreshSettings()
	}
}
