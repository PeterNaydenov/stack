/**
 * Derive `dist/stack.d.cts` from the generated ESM declaration `dist/stack.d.ts`.
 *
 * `dist/stack.cjs` exports the function itself (`module.exports = stack`), so
 * CommonJS consumers need `export =` typings instead of `export default`.
 * Exported types move into a namespace merged with the function, so
 * `stack.Stack` and `stack.StackOptions` remain available.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const
      source    = readFileSync ( 'dist/stack.d.ts', 'utf8' )
    , fnStart   = source.lastIndexOf ( '/**', source.indexOf ( 'declare function stack' ) )
    , types     = source.slice ( 0, fnStart ).trim ()
    , typeNames = [ ...types.matchAll ( /^export type (\w+)/gm ) ].map ( m => m[1] )
    , qualify   = new RegExp ( `\\b(${typeNames.join ( '|' )})\\b`, 'g' )
    , fn        = source.slice ( fnStart )
                        .replace ( /^export default stack;\s*$/m, '' )
                        .replace ( /^declare function .*$/m, line => line.replace ( qualify, 'stack.$1' ) )
                        .trim ()
    , indented  = types.replace ( /^/gm, '    ' )
    ;

if ( !typeNames.length || fnStart < 0 )   throw new Error ( 'Unexpected shape of dist/stack.d.ts' )

writeFileSync ( 'dist/stack.d.cts', `${fn}\ndeclare namespace stack {\n${indented}\n}\nexport = stack;\n` )
