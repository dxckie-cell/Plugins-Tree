// Run with: bun plugins/plugins-tree/js/group.test.ts
import assert from 'node:assert/strict'
import { groupByRepo, sourceLabels } from './group'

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

const labels = sourceLabels(
	[
		{ url: 'https://a.example/', name: 'Valenced Plugins' },
		{ url: 'https://b.example', name: 'Valenced Plugins' },
		{ url: 'https://c.example', name: 'Solo' },
		{ url: 'https://d.example', name: null },
		{ url: 'https://e.example/index.json', name: 'Indexed' },
	],
	[
		{ manifest: { id: 'a' }, source: { repo: 'https://a.example/' } },
		{ manifest: { id: 'b' }, source: { repo: 'https://b.example' } },
		{ manifest: { id: 'c' }, source: { repo: 'https://c.example' } },
		{ manifest: { id: 'd' }, source: { repo: 'https://d.example' } },
		{ manifest: { id: 'e' }, source: { repo: 'https://gone.example/x/' } },
		{ manifest: { id: 'f' }, source: { repo: null } },
		{ manifest: { id: 'g' } },
		{ manifest: { id: 'h' }, source: { repo: 'https://e.example/' } },
		{ internal: true, manifest: { id: 'i' }, source: null },
	],
)
assert.deepEqual(Object.fromEntries(labels), {
	a: 'Valenced Plugins (a.example)',
	b: 'Valenced Plugins (b.example)',
	c: 'Solo',
	d: 'd.example',
	e: 'gone.example/x',
	f: 'Sideloaded',
	g: 'Sideloaded',
	h: 'Indexed',
	i: 'Built-in',
})
console.log('group.test passed')
