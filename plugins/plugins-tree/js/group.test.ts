// Run with: bun plugins/plugins-tree/js/group.test.ts
import assert from 'node:assert/strict'
import { groupByRepo, namesById } from './group'

const e = (id: string, name: string, repo: string) => ({
	id,
	name,
	description: '',
	repo,
})

const tree = groupByRepo([
	e('3', 'Zed', 'palm'),
	e('1', 'beta', 'Valenced'),
	e('2', 'Alpha', 'Valenced'),
	e('4', 'Mid', 'dxckie-cell'),
])

assert.deepEqual(
	tree.map(([repo, list]) => [repo, list.map(p => p.name)]),
	[
		['dxckie-cell', ['Mid']],
		['palm', ['Zed']],
		['Valenced', ['Alpha', 'beta']],
	],
)
assert.deepEqual(groupByRepo([]), [])

const names = namesById(
	[
		{ name: 'First', url: 'https://a.example' },
		{ name: null, url: 'https://b.example' },
	],
	[[{ id: 'x' }], [{ id: 'x' }, { id: 'y' }]],
)
assert.deepEqual([...names], [['x', 'First'], ['y', 'https://b.example']])
console.log('group.test passed')
