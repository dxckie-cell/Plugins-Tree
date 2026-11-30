import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { zipSync } from 'fflate'

mkdirSync('build/dist', { recursive: true })
for (const { name } of readdirSync('plugins', { withFileTypes: true })) {
	const manifestBytes = readFileSync(`plugins/${name}/manifest.json`)
	const manifest = JSON.parse(manifestBytes.toString())
	const script = manifest.dist.script
	const output = `build/dist/${manifest.id}@${manifest.version}.zip`
	writeFileSync(
		output,
		zipSync({
			'manifest.json': manifestBytes,
			[script]: readFileSync(`plugins/${name}/build/js/${script}`),
		}),
	)
	console.log(`Packaged ${output}`)
}
