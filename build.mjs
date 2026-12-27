import { build } from 'esbuild';
await build({
  entryPoints: ['src/room.js'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  outfile: 'assets/room.js',
  minify: true,
  legalComments: 'inline',
  banner: { js: '/*! Includes Three.js, MIT. See Three-LICENSE.txt. */' },
});
