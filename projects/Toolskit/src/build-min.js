/*
  Minified build for Verz Toolkit.
  Reads the readable sources in this folder and writes ../index.html.

  Minifiers live in the session scratchpad; set MIN_MODULES to point elsewhere
  if you move them, e.g.  MIN_MODULES=C:/tools/node_modules node build-min.js
*/
var fs = require('fs');
var path = require('path');

var MODS = process.env.MIN_MODULES ||
  'C:/Users/amits/AppData/Local/Temp/claude/D--Verz-AI/c0559b2d-9b68-4c2d-b94b-a09fb5a9547c/scratchpad/node_modules';

function load(name){
  try { return require(name); }
  catch(e){ return require(path.join(MODS, name)); }
}
var Terser = load('terser');
var CleanCSS = load('clean-css');
var htmlmin = load('html-minifier');

var dir = __dirname + '/';
var AUTHOR = 'Amit Suthar';
var TITLE = 'Verz Toolkit';

var css = fs.readFileSync(dir + 'app.html', 'utf8');
var markup = fs.readFileSync(dir + 'markup.html', 'utf8');
var logic = fs.readFileSync(dir + 'logic.html', 'utf8');

/* ---- pull the parts out of their wrappers ---- */
css = css.replace(/<title>[\s\S]*?<\/title>\s*/i, '');

var headLinks = [];
css = css.replace(/<link\b[^>]*>/gi, function(m){ headLinks.push(m); return ''; });

var styleMatch = /<style>([\s\S]*?)<\/style>/i.exec(css);
if(!styleMatch) throw new Error('No <style> block found in app.html');
var rawCss = styleMatch[1];

var externalScripts = [];
logic = logic.replace(/<script\b[^>]*\bsrc=[^>]*><\/script>/gi, function(m){ externalScripts.push(m); return ''; });
var scriptMatch = /<script>([\s\S]*?)<\/script>/i.exec(logic);
if(!scriptMatch) throw new Error('No inline <script> block found in logic.html');
var rawJs = scriptMatch[1];

/* ---- minify each ---- */
var cssOut = new CleanCSS({ level: 2, compatibility: 'ie10' }).minify(rawCss);
if(cssOut.errors && cssOut.errors.length) throw new Error('CSS: ' + cssOut.errors.join('; '));
var minCss = cssOut.styles;

var jsOut = Terser.minify(rawJs, {
  compress: { passes: 3, drop_console: false },
  // Everything is wrapped in one IIFE and the DOM is reached by id strings,
  // never by variable name, so mangling the IIFE's own scope is safe.
  mangle: { toplevel: true },
  output: { comments: false },
  // The source is ES5 on purpose; keep it that way so old browsers still run it.
  ecma: 5
});
if(jsOut.error) throw new Error('JS: ' + jsOut.error);
var minJs = jsOut.code;

var minMarkup = htmlmin.minify(markup, {
  collapseWhitespace: true,
  conservativeCollapse: false,
  removeComments: true,
  removeRedundantAttributes: false,
  removeAttributeQuotes: false,
  keepClosingSlash: true,
  minifyCSS: true,
  caseSensitive: true
});

/* ---- reassemble ---- */
var banner = '<!-- ' + TITLE + ' | a product of Verz Design | created by ' + AUTHOR + ' | all processing happens in this browser -->';

var out = [
  '<!doctype html>',
  '<html lang="en">',
  '<head>',
  '<meta charset="utf-8">',
  banner,
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="author" content="' + AUTHOR + '">',
  '<meta name="description" content="Six build utilities for Verz projects: text case, favicons, web fonts, colour conversion, gradients and CSS filters. A product of Verz Design, created by ' + AUTHOR + '.">',
  '<meta name="robots" content="noindex">',
  '<title>' + TITLE + ' — Product of Verz Design</title>',
  '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%23F47936%22/%3E%3Ctext x=%2216%22 y=%2222%22 font-family=%22system-ui,sans-serif%22 font-size=%2218%22 font-weight=%22600%22 fill=%22%23101828%22 text-anchor=%22middle%22%3EV%3C/text%3E%3C/svg%3E">',
  headLinks.join(''),
  '<style>' + minCss + '</style>',
  '</head>',
  '<body>',
  minMarkup,
  externalScripts.join(''),
  '<script>' + minJs + '</script>',
  '</body>',
  '</html>'
].join('');

fs.writeFileSync(dir + '../index.html', out, 'utf8');

function kb(n){ return (n/1024).toFixed(1) + ' KB'; }
var before = css.length + markup.length + logic.length;
console.log('css   ' + kb(rawCss.length)    + '  ->  ' + kb(minCss.length));
console.log('js    ' + kb(rawJs.length)     + '  ->  ' + kb(minJs.length));
console.log('html  ' + kb(markup.length)    + '  ->  ' + kb(minMarkup.length));
console.log('----');
console.log('page  ' + kb(before)           + '  ->  ' + kb(out.length) +
            '   (' + Math.round((1 - out.length/before) * 100) + '% smaller)');
