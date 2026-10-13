'use strict'

/**
 * Tests the published files in `dist/`, not the source.
 * ESM and CJS builds are loaded by package name, so the `exports` map is tested too.
 * Run `npm run build` first; `prepublishOnly` does both.
 */

import { createRequire } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
import vm from 'node:vm'
import { expect } from 'chai'
import suite from '../suite.js'

import esm from '@peter.naydenov/stack'



const
      require = createRequire ( import.meta.url )
    , cjs     = require ( '@peter.naydenov/stack' )
    , pkg     = require ( '../../package.json' )
    , root    = new URL ( '../../', import.meta.url )
    ;

// UMD: run it the way a browser <script> tag would, then read the global it defines
vm.runInThisContext ( readFileSync ( new URL ( 'dist/stack.umd.js', root ), 'utf8' ) )
const umd = globalThis.stack;
delete globalThis.stack



describe ( 'Package wiring', () => {

it ( '"import" resolves to the ESM build', async () => {
        const url = import.meta.resolve ( '@peter.naydenov/stack' );
        expect ( url.endsWith ( '/dist/stack.esm.mjs' ) ).to.be.true
}) // it import



it ( '"require" resolves to the CJS build and exports the function itself', () => {
        expect ( require.resolve ( '@peter.naydenov/stack' ).endsWith ( '/dist/stack.cjs' ) ).to.be.true
        expect ( cjs ).to.be.a ( 'function' )
}) // it require



it ( 'UMD build defines a global "stack" function', () => {
        expect ( umd ).to.be.a ( 'function' )
}) // it umd



it ( 'Every file referenced by package.json exists', () => {
        const
              { import: imp, require: req, default: def } = pkg.exports['.']
            , files = [ pkg.main, pkg.types, imp.types, imp.default, req.types, req.default, def ]
            ;
        files.forEach ( file => expect ( existsSync ( new URL ( file, root ) ), file ).to.be.true )
}) // it files exist

}) // describe



suite ( esm, 'dist/stack.esm.mjs' )
suite ( cjs, 'dist/stack.cjs'     )
suite ( umd, 'dist/stack.umd.js'  )
