/**
 * Baut assets/tw-gridbuilder.js. Das Backend erlaubt per Content Security Policy kein eval, deshalb wird die
 * Vorlage hier übersetzt und nur die Laufzeit von Vue ausgeliefert.
 */
import { compile } from '@vue/compiler-dom';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import template from './template.mjs';

const dir = new URL('.', import.meta.url);
const { code } = compile(template, {
  mode: 'function', prefixIdentifiers: true, hoistStatic: false,
  onError: (error) => { throw new Error(`${error.message} (Zeile ${error.loc?.start.line}): ${error.loc?.source.slice(0, 120)}`); },
});
const source = readFileSync(new URL('editor.js', dir), 'utf8');
writeFileSync(new URL('../assets/tw-gridbuilder.js', dir), source.replace('/* TEMPLATE */', () => code.replace(/^\s+/gm, '').replace(/^return function render/m, 'const render = function').trimEnd() + ';\nreturn { render };\n'));
copyFileSync(new URL('node_modules/vue/dist/vue.runtime.global.prod.js', dir), new URL('../assets/vue.runtime.global.prod.js', dir));
