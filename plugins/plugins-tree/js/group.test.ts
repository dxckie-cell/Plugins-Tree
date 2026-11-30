// Run with: bun plugins/plugins-tree/js/group.test.ts
import assert from 'node:assert/strict'
import { groupByDev } from './group'

const e = (id: string, name: string, dev: string) => ({
	id,
	name,
	description: '',
	dev,
})

const tree = groupByDev([
	e('3', 'Zed', 'palm'),
	e('1', 'beta', 'Valenced'),
	e('2', 'Alpha', 'Valenced'),
	e('4', 'Mid', 'dxckie'),
])

assert.deepEqual(
	tree.map(([dev, list]) => [dev, list.map(p => p.name)]),
	[
		['dxckie', ['Mid']],
		['palm', ['Zed']],
		['Valenced', ['Alpha', 'beta']],
	],
)
assert.deepEqual(groupByDev([]), [])
console.log('group.test passed')
