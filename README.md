# Stack (@peter.naydenov/stack)
![version](https://img.shields.io/github/package-json/v/peterNaydenov/stack)
![license](https://img.shields.io/github/license/peterNaydenov/stack)
![issues](https://img.shields.io/github/issues/peterNaydenov/stack)
![language](https://img.shields.io/github/languages/top/peterNaydenov/stack)
![npm bundle size (scoped version)](https://img.shields.io/bundlephobia/minzip/%40peter.naydenov/stack)



Build FIFO or LIFO stack and operate with it. You can set a limit of the stack and define how to react when limit is reached. You can pull single or multiple items from the stack. You can peek the next item without extracting it from the stack. You can reset the stack and start over again. You can check the size of the stack or if it is empty. You can debug the stack and see its content. You can use it in Node.js or in the browser.




## Why this lib

A few good reasons to reach for `@peter.naydenov/stack`:

- **Tiny.** One source file, ~1.4 KB minified.
- **Predictable.** No hidden state, no inheritance tricks, no magic. What you push is what you get back, in the order you asked for (see [Good to know](#good-to-know) for the few edge cases).
- **Configurable cap.** Set a `limit` and pick `onLimit: 'full'` (hard cap) or `'update'` (make room for incoming data). `'update'` returns the items it evicts from the stack.
- **Skip in pull/peek.** `pull(n, skip)` and `peek(n, skip)` walk past elements without you having to loop by hand.
- **Works everywhere.** ESM, CJS, and UMD builds — Node, browsers, bundlers, no extra config.
- **TypeScript ready.** Type declarations are included for both `import` and `require`.
- **Zero dependencies.**

### Why not just use an array?

`Array.push` + `Array.pop` only give you LIFO. You can fake FIFO with `shift()`, but then you have to write the limit/eviction/skip logic and the multi-item `peek` yourself. `@peter.naydenov/stack` gives you all of that behind one API that is identical for FIFO and LIFO.

**Performance note:** storage is kept in pull order, so every `pull` is an O(1) `Array.pop` for both FIFO and LIFO. The cost is moved to `push`, which rebuilds the internal array (LIFO: O(n) per call; FIFO: O(n) per pushed item). That is fine for small and medium stacks (caches, history, navigation). For very large, high-throughput queues, a ring buffer or linked list is a better fit.


## When to use it

Reach for it when you need FIFO or LIFO and don't want to reinvent the bookkeeping:

- **Bounded cache** with a hard cap and an explicit eviction policy.
- **Undo/redo history** with a cap on how far back you can go.
- **Back / forward navigation** (the `Back and forward` test in the test suite is the canonical example).
- **Streaming buffers** where only the most recent N items matter.

## When *not* to use it

- You need **LRU / LFU eviction by access order**. This library is FIFO/LIFO only.
- You need **concurrent access across workers**. Storage is plain in-memory state.
- You need **persistence**. There is no serialization layer; if the process exits, the stack is gone.




## Installation

Install the package:
```
 npm i @peter.naydenov/stack
```

Import the module from the script
```js
import stack from '@peter.naydenov/stack'
```

or require it
```js
const stack = require('@peter.naydenov/stack')
```

### TypeScript

Types are included, so there is nothing extra to install. The `Stack` and `StackOptions` types are exported:
```ts
// ES modules
import stack, { type Stack, type StackOptions } from '@peter.naydenov/stack'

const options: StackOptions = { type: 'LIFO', limit: 10 }
const history: Stack = stack ( options )
```
```ts
// CommonJS (.cts files, or "module": "commonjs")
import stack = require('@peter.naydenov/stack')

const history: stack.Stack = stack ({ type: 'LIFO' })
```
Values are typed as `any`, and methods that return one or many values are typed as `any | any[]`. Cast to your own type where you need it.

The `type` option is case-insensitive at runtime (`'lifo'` works in JavaScript), but the TypeScript type only accepts `'FIFO'` and `'LIFO'`.






## Create a stack

Calling the `stack` function creates an empty stack. The `options` argument is optional. Here is an example:
```js
  // Calling function 'stack' without argument will return FIFO stack without limit
  const cache = stack ({
                          type    : 'FIFO'    // Possible values: 'FIFO'(default) or 'LIFO'
                        , limit   : 10        // Possible values: false(default) or number(max number of items)
                        , onLimit : 'update'  // Possible values: 'full' or 'update'(default). Used only when 'limit' is set
                    });
```





## Methods

```js
{
  'push'        : 'Insert data in the stack'
, 'pull'        : 'Retrieve data from the stack. Single value or pull more than one value at the time'
, 'pullReverse' : 'When we want to pull more than one value, but in reverse order' 
, 'peek'        : 'Peek the next value without extracting it from the stack'
, 'peekReverse' : 'When we want to peek more than one value, but in reverse order'
, 'getSize'     : 'Returns the size of the stack'
, 'isEmpty'     : 'Returns "true" if size of stack is 0'
, 'reset'       : 'Removes content from the stack'
, 'debug'       : 'Will return content of the stack'
}
```


### stack.push ()
Insert item or items to the stack. 
```js
 let cache = stack();   // default stack is FIFO with no limit.

  cache.push(12)
  cache.push ( 2 )
  cache.push ([14,15]) // set multiple items together
  // so content of cache is -> [ 15, 14, 2, 12 ]
  // (stack content is shown as 'debug()' returns it: the last element is the next one out)
  cache.pull () // -> 12
 ```

An array is always spread into separate items. To store an array as a single item, wrap it in another array:
```js
cache.push ([ [1,2] ])   // one item: [1,2]
```

The stack can have a limit — the maximum number of items it can hold. The `onLimit` option defines what happens when the limit is reached:
 - `'full'`   : The stack stops accepting new values. Values that do not fit are dropped. `push` always returns `undefined`.
 - `'update'` : The stack evicts items to make room for the incoming data. It evicts the items that would be pulled next — the oldest items in a FIFO stack, the most recently pushed items in a LIFO stack. `push` returns what was evicted.

 Example:
 ```js
const cache = stack ({type:'FIFO', limit:3, onLimit: 'full' })
cache.push ([1,2])
cache.push ([3,4]) // on 3 limit is reached, so value 4 will be ignored. We have option 'onLimit' - full
// content of cache is -> [ 3, 2, 1 ]
cache.pull () // -> 1

// same example but with onLimit - update
const st = stack ({type:'FIFO', limit:3, onLimit: 'update' })
st.push ([1,2])
st.push ([3,4]) // -> 1. Value 1 was evicted to make room for value 4
// content of st is -> [ 4, 3, 2 ]
st.pull () // -> 2

// LIFO with onLimit - update evicts the top of the stack
const lifo = stack ({type:'LIFO', limit:3, onLimit: 'update' })
lifo.push ([1,2])
lifo.push ([3,4]) // -> 2. Value 2 was on top, so it was evicted
// content of lifo is -> [ 1, 3, 4 ]
 ```

What `push` returns with `onLimit: 'update'`:
| Situation | Return value |
|---|---|
| Stack is still under the limit after the push | `undefined` |
| Push filled the stack exactly to the limit | `[]` |
| One item was evicted | the evicted item (not wrapped in an array) |
| Several items were evicted | array of the evicted items |

If a single `push` brings more values than `limit`, only `limit` of them are kept (FIFO keeps the last ones, LIFO keeps the first ones). The rest are dropped and are **not** returned:
```js
const st = stack ({type:'FIFO', limit:3, onLimit: 'update' })
st.push ([1,2,3,4,5]) // -> []. Values 1 and 2 are dropped
// content of st is -> [ 5, 4, 3 ]
```


### stack.pull ()
Retrieve data from the stack. Single value or pull more than one value at the time. You can skip stack elements.
Here are some examples:
```js
const 
    lifo = stack ({type:'LIFO'})
  , fifo  = stack () // by default is FIFO
  , items = [1,2,3,4,5,6]
  ;

 lifo.push ( items )
 fifo.push ( items )

 lifo.pull()   // -> 6. Function 'pull' will remove the element from the stack.
 fifo.pull ()   // -> 1. Function 'pull' will remove the element from the stack.

 lifo.pull(2) // -> [5,4]. Stack 'lifo' after operation: [ 1, 2, 3 ]
 fifo.pull(2) // -> [2,3]. Stack 'fifo' after operation: [ 6, 5, 4 ]

 // Let's reset both stacks
 lifo.reset()
 fifo.reset()

 // load items again
 lifo.push ( items )
 fifo.push ( items )

 // Pull can skip some results
 // stack.pull ( numberOfItems, skipItems )
 lifo.pull (3,1) // Skip the first pull, get 3 elements. -> [ 5, 4, 3]
 // stack 'lifo' after the operation -> [ 1, 2 ]
 fifo.pull ( 3,2 ) // Skip 2 elements, get next 3. -> [ 3, 4, 5 ]
 // stack 'fifo' after the operation -> [ 6 ]
```

`pull()` returns a single value, or `undefined` if the stack is empty. `pull(n)` with `n > 1` always returns an array — possibly shorter than `n`, or empty, if the stack runs out. Skipped elements are removed from the stack.



### stack.pullReverse ()
Works like `pull`, but the returned array is in reverse order. With a single value there is no difference.
```js
const fifo = stack ()
fifo.push ([1,2,3,4])
fifo.pullReverse ( 3 )   // -> [ 3, 2, 1 ]
// stack 'fifo' after the operation -> [ 4 ]
```



### stack.peek ()
Returns the next value(s) without removing them from the stack. Takes the same arguments as `pull`: `peek ( numberOfItems, skipItems )`.
```js
const fifo = stack ()
fifo.push ([1,2,3,4])
fifo.peek ()      // -> 1
fifo.peek ( 2 )   // -> [ 1, 2 ]
fifo.peek ( 1,1 ) // -> 2. Skip one element
fifo.peek ( 2,1 ) // -> [ 2, 3 ]
// The stack is not changed -> [ 4, 3, 2, 1 ]
```



### stack.peekReverse ()
Works like `peek`, but the returned array is in reverse order.
```js
fifo.peekReverse ( 3 )   // -> [ 3, 2, 1 ]
```



### stack.getSize (), stack.isEmpty (), stack.reset (), stack.debug ()
```js
const st = stack ()
st.push ([1,2])
st.getSize ()   // -> 2
st.isEmpty ()   // -> false
st.debug ()     // -> [ 2, 1 ]. A copy of the content. The last element is the next one out
st.reset ()     // -> true. The stack is empty now
st.isEmpty ()   // -> true
```




## Good to know

- **`null` and `undefined` in multi-item results.** You can push `null` and `undefined`, and they count in `getSize()`. `pull()` and `peek()` with a single item return them as usual. But `pull(n)`, `peek(n)` and their `Reverse` versions with `n > 1` **leave them out** of the returned array. `pull(n)` still removes them from the stack, so the array can be shorter than the number of removed items:
  ```js
  const st = stack ()
  st.push ([ 1, null, 2 ])
  st.getSize ()   // -> 3
  st.pull ( 3 )   // -> [ 1, 2 ]. 'null' was removed, but not returned
  st.getSize ()   // -> 0
  ```
  If you need to keep empty values, pull them one at a time, or store a placeholder instead (for example `{ value: null }`).
- **Evicted values are returned as they are.** With `onLimit: 'update'`, falsy values like `0`, `''`, `false` and `null` are returned when evicted, just like any other value.
- **Content order in `debug()`.** `debug()` returns the internal storage. The last element is always the next one to be pulled, for both FIFO and LIFO.




## Links
- [Release history](Changelog.md)
- [Migration guide](Migration.guide.md)
- [Documentation for version 2.x.x](README_v.2.x.x.md)
- [Documentation for version 1.x.x](README_v.1.x.x.md)



 ## Credits
'@peter.naydenov/stack' was created by Peter Naydenov.






## License
'@peter.naydenov/stack' is released under the MIT License.


