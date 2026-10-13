/**
 * Create a FIFO or LIFO stack with an optional size limit.
 *
 * @param {StackOptions} [inOptions]
 * @returns {Stack}
 */
declare function stack(inOptions?: stack.StackOptions): stack.Stack;
declare namespace stack {
    /**
     * @typedef {Object} StackOptions
     * @property {('FIFO'|'LIFO')}    [type='FIFO']      Stack order. `'FIFO'` (default) or `'LIFO'`. Case-insensitive at runtime.
     * @property {number|false}       [limit=false]      Maximum number of items. `false` (default) means no limit.
     * @property {('full'|'update')}  [onLimit='update'] Behaviour when the limit is reached:
     *                                                     - `'full'`:   stop accepting new values once the stack is full; extra values are dropped.
     *                                                     - `'update'`: evict the next-out items to make room for incoming ones
     *                                                       (FIFO: the oldest items; LIFO: the most recently pushed items).
     *                                                       The evicted items are returned from `push`.
     *                                                     In both modes, when a single `push` brings more values than `limit`,
     *                                                     only `limit` of them are kept (FIFO: the last ones; LIFO: the first ones);
     *                                                     the rest are dropped and not returned.
     */
    export type StackOptions = {
        /**
         * Stack order. `'FIFO'` (default) or `'LIFO'`. Case-insensitive at runtime.
         */
        type?: ('FIFO' | 'LIFO');
        /**
         * Maximum number of items. `false` (default) means no limit.
         */
        limit?: number | false;
        /**
         * Behaviour when the limit is reached:
         *    - `'full'`:   stop accepting new values once the stack is full; extra values are dropped.
         *    - `'update'`: evict the next-out items to make room for incoming ones
         *      (FIFO: the oldest items; LIFO: the most recently pushed items).
         *      The evicted items are returned from `push`.
         *    In both modes, when a single `push` brings more values than `limit`,
         *    only `limit` of them are kept (FIFO: the last ones; LIFO: the first ones);
         *    the rest are dropped and not returned.
         */
        onLimit?: ('full' | 'update');
    };
    export type Stack = {
        /**
         *   Insert data into the stack. Accepts a single value or an array of values.
         *   An array is always spread into separate items; to store an array as one item, wrap it: `push([[1, 2]])`.
         *   - With `onLimit: 'update'`: returns the evicted item (a single value if one was evicted, an array if several),
         *                               `[]` if the push filled the stack exactly to the limit, or `undefined` while under the limit.
         *   - With `onLimit: 'full'`:   always returns `undefined`; values that do not fit are dropped.
         *   - Without a limit:          returns `undefined`.
         */
        push: (vals: any | any[]) => any | any[] | undefined;
        /**
         *   Remove and return data from the stack.
         *   - `n = 1` (default): returns a single value, or `undefined` if the stack is empty.
         *   - `n > 1`:          removes up to `n` items and returns them as an array in pull order.
         *                       `null` and `undefined` items are removed but left out of the returned array.
         *   - `skip` items are removed first and discarded.
         */
        pull: (n?: number, skip?: number) => any | any[];
        /**
         *   Same as `pull`, but the returned array is reversed.
         */
        pullReverse: (n?: number, skip?: number) => any | any[];
        /**
         *   Return the next value(s) without removing them. Does not modify the stack.
         *   - `n = 1` (default): returns a single value, or `undefined` if the stack is empty.
         *   - `n > 1`:          returns an array of up to `n` values in pull order.
         *                       `null` and `undefined` items are left out of the returned array.
         *   - `skip` walks past elements without returning them.
         */
        peek: (n?: number, skip?: number) => any | any[];
        /**
         *   Same as `peek`, but the returned array is reversed.
         */
        peekReverse: (n?: number, skip?: number) => any | any[];
        /**
         * Returns the current size of the stack.
         */
        getSize: () => number;
        /**
         * Returns `true` if the stack is empty.
         */
        isEmpty: () => boolean;
        /**
         * Empties the stack. Always returns `true`.
         */
        reset: () => true;
        /**
         * Returns a shallow copy of the stack contents. The last element is the next one out.
         */
        debug: () => any[];
    };
    /**
     * @typedef {Object} Stack
     * @property {(vals: any|any[]) => any|any[]|undefined} push
     *   Insert data into the stack. Accepts a single value or an array of values.
     *   An array is always spread into separate items; to store an array as one item, wrap it: `push([[1, 2]])`.
     *   - With `onLimit: 'update'`: returns the evicted item (a single value if one was evicted, an array if several),
     *                               `[]` if the push filled the stack exactly to the limit, or `undefined` while under the limit.
     *   - With `onLimit: 'full'`:   always returns `undefined`; values that do not fit are dropped.
     *   - Without a limit:          returns `undefined`.
     * @property {(n?: number, skip?: number) => any|any[]} pull
     *   Remove and return data from the stack.
     *   - `n = 1` (default): returns a single value, or `undefined` if the stack is empty.
     *   - `n > 1`:          removes up to `n` items and returns them as an array in pull order.
     *                       `null` and `undefined` items are removed but left out of the returned array.
     *   - `skip` items are removed first and discarded.
     * @property {(n?: number, skip?: number) => any|any[]} pullReverse
     *   Same as `pull`, but the returned array is reversed.
     * @property {(n?: number, skip?: number) => any|any[]} peek
     *   Return the next value(s) without removing them. Does not modify the stack.
     *   - `n = 1` (default): returns a single value, or `undefined` if the stack is empty.
     *   - `n > 1`:          returns an array of up to `n` values in pull order.
     *                       `null` and `undefined` items are left out of the returned array.
     *   - `skip` walks past elements without returning them.
     * @property {(n?: number, skip?: number) => any|any[]} peekReverse
     *   Same as `peek`, but the returned array is reversed.
     * @property {() => number}   getSize   Returns the current size of the stack.
     * @property {() => boolean}  isEmpty   Returns `true` if the stack is empty.
     * @property {() => true}     reset     Empties the stack. Always returns `true`.
     * @property {() => any[]}    debug     Returns a shallow copy of the stack contents. The last element is the next one out.
     */
}
export = stack;
