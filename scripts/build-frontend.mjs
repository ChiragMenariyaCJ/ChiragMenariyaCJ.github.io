import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const bundlePath = 'javascripts/site.bundle.js';

await build({
  entryPoints: ['frontend/site.jsx'],
  outfile: `docs/${bundlePath}`,
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  minify: true,
  legalComments: 'linked',
  target: 'es2020',
});

const licenses = await Promise.all(['react', 'react-dom', 'scheduler'].map((name) => (
  readFile(new URL('LICENSE', import.meta.resolve(`${name}/package.json`)), 'utf8')
)));
await appendFile(`docs/${bundlePath}.LEGAL.txt`, `\n${[...new Set(licenses)].join('\n')}`);

await writeFile(
  'overrides/partials/site.generated.html',
  `<script type="module" src="{{ '${bundlePath}' | url }}"></script>\n`,
);
