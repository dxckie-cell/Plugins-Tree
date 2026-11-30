import { state } from './state'
import Tree from './Tree'

export default plugin({
	start({ pluginSettings }) {
		state.pluginSettings = pluginSettings
	},
	stop() {
		state.pluginSettings = undefined
	},
	SettingsComponent: Tree,
})
