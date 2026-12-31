let wasm_bindgen = (function(exports) {
    let script_src;
    if (typeof document !== 'undefined' && document.currentScript !== null) {
        script_src = new URL(document.currentScript.src, location.href).toString();
    }

    class AguiRuntime {
        static __wrap(ptr) {
            const obj = Object.create(AguiRuntime.prototype);
            obj.__wbg_ptr = ptr;
            AguiRuntimeFinalization.register(obj, obj.__wbg_ptr, obj);
            return obj;
        }
        __destroy_into_raw() {
            const ptr = this.__wbg_ptr;
            this.__wbg_ptr = 0;
            AguiRuntimeFinalization.unregister(this);
            return ptr;
        }
        free() {
            const ptr = this.__destroy_into_raw();
            wasm.__wbg_aguiruntime_free(ptr, 0);
        }
        /**
         * Who reads which state, as JSON text (developer tools' reactivity graph).
         * @returns {string}
         */
        debug_reads() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.aguiruntime_debug_reads(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * The artifact node live node `id` was made from, or -1 (developer tools: the screen editor).
         * @param {number} id
         * @returns {number}
         */
        debug_src(id) {
            const ret = wasm.aguiruntime_debug_src(this.__wbg_ptr, id);
            return ret;
        }
        /**
         * Run the handler of `event` on `node` and return the ops for what changed.
         * @param {number} node
         * @param {string} event
         * @param {string} payload_json
         * @returns {Uint32Array}
         */
        dispatch(node, event, payload_json) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const val3 = +node;
                let ptr0, len0, ptr1, len1;
                try {
                    ptr0 = passStringToWasm0(event, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len0 = WASM_VECTOR_LEN;
                    ptr1 = passStringToWasm0(payload_json, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len1 = WASM_VECTOR_LEN;
                } catch (e) {
                    if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                    if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                    throw e;
                }
                wasm.aguiruntime_dispatch(retptr, this.__wbg_ptr, val3, ptr0, len0, ptr1, len1);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var v4 = getArrayU32FromWasm0(r0, r1).slice();
                wasm.__wbindgen_export(r0, r1 * 4, 4);
                return v4;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * Ops that build the initial UI.
         * @returns {Uint32Array}
         */
        mount() {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.aguiruntime_mount(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var v1 = getArrayU32FromWasm0(r0, r1).slice();
                wasm.__wbindgen_export(r0, r1 * 4, 4);
                return v1;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * The host's answer to a mutate effect. `ok` false: the request failed or the status was not 2xx; `text` is the error text or the body.
         * @param {string} mutation
         * @param {number} id
         * @param {boolean} ok
         * @param {string} text
         * @returns {Uint32Array}
         */
        mutation_result(mutation, id, ok, text) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const val3 = +id;
                const val4 = +ok;
                let ptr0, len0, ptr1, len1;
                try {
                    ptr0 = passStringToWasm0(mutation, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len0 = WASM_VECTOR_LEN;
                    ptr1 = passStringToWasm0(text, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len1 = WASM_VECTOR_LEN;
                } catch (e) {
                    if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                    if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                    throw e;
                }
                wasm.aguiruntime_mutation_result(retptr, this.__wbg_ptr, ptr0, len0, val3, val4, ptr1, len1);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var v5 = getArrayU32FromWasm0(r0, r1).slice();
                wasm.__wbindgen_export(r0, r1 * 4, 4);
                return v5;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * @param {string} artifact_json
         */
        constructor(artifact_json) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const ptr0 = passStringToWasm0(artifact_json, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                const len0 = WASM_VECTOR_LEN;
                wasm.aguiruntime_new(retptr, ptr0, len0);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
                if (r2) {
                    throw takeFromExternrefTable0(r1);
                }
                this.__wbg_ptr = r0;
                AguiRuntimeFinalization.register(this, this.__wbg_ptr, this);
                return this;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * The same from the UTF-8 bytes of the text (a host gives a long text faster this way).
         * @param {Uint8Array | number[]} artifact_json
         * @returns {AguiRuntime}
         */
        static open(artifact_json) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const ptr0 = passArray8ToWasm0(artifact_json, wasm.__wbindgen_export2);
                const len0 = WASM_VECTOR_LEN;
                wasm.aguiruntime_open(retptr, ptr0, len0);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
                if (r2) {
                    throw takeFromExternrefTable0(r1);
                }
                return AguiRuntime.__wrap(r0);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * The host's answer to a fetch effect. Returns the ops for what changed.
         * @param {string} resource
         * @param {number} id
         * @param {boolean} ok
         * @param {string} body
         * @returns {Uint32Array}
         */
        resource_result(resource, id, ok, body) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const val3 = +id;
                const val4 = +ok;
                let ptr0, len0, ptr1, len1;
                try {
                    ptr0 = passStringToWasm0(resource, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len0 = WASM_VECTOR_LEN;
                    ptr1 = passStringToWasm0(body, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len1 = WASM_VECTOR_LEN;
                } catch (e) {
                    if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                    if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                    throw e;
                }
                wasm.aguiruntime_resource_result(retptr, this.__wbg_ptr, ptr0, len0, val3, val4, ptr1, len1);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var v5 = getArrayU32FromWasm0(r0, r1).slice();
                wasm.__wbindgen_export(r0, r1 * 4, 4);
                return v5;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * Sets state `name` from JSON text of its type (developer tools). Returns the ops to apply; an error says what is wrong.
         * @param {string} name
         * @param {string} json
         * @returns {Uint32Array}
         */
        set_state_json(name, json) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                let ptr0, len0, ptr1, len1;
                try {
                    ptr0 = passStringToWasm0(name, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len0 = WASM_VECTOR_LEN;
                    ptr1 = passStringToWasm0(json, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len1 = WASM_VECTOR_LEN;
                } catch (e) {
                    if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                    if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                    throw e;
                }
                wasm.aguiruntime_set_state_json(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
                var r3 = getDataViewMemory0().getInt32(retptr + 4 * 3, true);
                if (r3) {
                    throw takeFromExternrefTable0(r2);
                }
                var v3 = getArrayU32FromWasm0(r0, r1).slice();
                wasm.__wbindgen_export(r0, r1 * 4, 4);
                return v3;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * The current value of state `name` as JSON text, or `null` when the document has no such state.
         * @param {string} name
         * @returns {string}
         */
        state_json(name) {
            let deferred2_0;
            let deferred2_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const ptr0 = passStringToWasm0(name, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                const len0 = WASM_VECTOR_LEN;
                wasm.aguiruntime_state_json(retptr, this.__wbg_ptr, ptr0, len0);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred2_0 = r0;
                deferred2_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred2_0, deferred2_1, 1);
            }
        }
        /**
         * Things the host must do, as JSON: [["nav", "/x"], ["theme"], ["fetch", "name", "https://...", "3", "1" when fresh (resource.refetch) else "0"], ["mutate", "name", "POST", "https://...", "{json body}", "4"]].
         * @returns {string}
         */
        take_effects() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.aguiruntime_take_effects(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * `[[id, text], ...]`: array texts whose slot was reused. Apply as `strings[id] = text` after take_strings, before the ops.
         * @returns {string}
         */
        take_reused() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.aguiruntime_take_reused(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * Strings interned since the last call, as a JSON array. Call after every mount/dispatch, before applying the ops.
         * @returns {string}
         */
        take_strings() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.aguiruntime_take_strings(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
    }
    if (Symbol.dispose) AguiRuntime.prototype[Symbol.dispose] = AguiRuntime.prototype.free;
    exports.AguiRuntime = AguiRuntime;

    /**
     * A layout kept between changes (see `layout::LayoutSession`): change things, `flush` once, read only what moved.
     */
    class LayoutSession {
        __destroy_into_raw() {
            const ptr = this.__wbg_ptr;
            this.__wbg_ptr = 0;
            LayoutSessionFinalization.unregister(this);
            return ptr;
        }
        free() {
            const ptr = this.__destroy_into_raw();
            wasm.__wbg_layoutsession_free(ptr, 0);
        }
        /**
         * Solve what is dirty: `{"revision", "solved", "changed": [node...], "diagnostics": [...]}`.
         * @returns {string}
         */
        flush() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.layoutsession_flush(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * @returns {boolean}
         */
        has_pending() {
            const ret = wasm.layoutsession_has_pending(this.__wbg_ptr);
            return ret !== 0;
        }
        /**
         * The id of the front-most visible node at a point, or an empty string.
         * @param {number} x
         * @param {number} y
         * @returns {string}
         */
        hit(x, y) {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.layoutsession_hit(retptr, this.__wbg_ptr, x, y);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * @param {string} tree
         * @param {number} width
         * @param {number} height
         * @param {string} measures
         */
        constructor(tree, width, height, measures) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const val3 = +width;
                const val4 = +height;
                let ptr0, len0, ptr1, len1;
                try {
                    ptr0 = passStringToWasm0(tree, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len0 = WASM_VECTOR_LEN;
                    ptr1 = passStringToWasm0(measures, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len1 = WASM_VECTOR_LEN;
                } catch (e) {
                    if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                    if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                    throw e;
                }
                wasm.layoutsession_new(retptr, ptr0, len0, val3, val4, ptr1, len1);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
                if (r2) {
                    throw takeFromExternrefTable0(r1);
                }
                this.__wbg_ptr = r0;
                LayoutSessionFinalization.register(this, this.__wbg_ptr, this);
                return this;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * Every node, as `layout_solve` returns it.
         * @returns {string}
         */
        result() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.layoutsession_result(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * @returns {number}
         */
        revision() {
            const ret = wasm.layoutsession_revision(this.__wbg_ptr);
            return ret;
        }
        /**
         * @param {string} id
         * @param {string} layout_json
         */
        set_layout(id, layout_json) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                let ptr0, len0, ptr1, len1;
                try {
                    ptr0 = passStringToWasm0(id, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len0 = WASM_VECTOR_LEN;
                    ptr1 = passStringToWasm0(layout_json, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                    len1 = WASM_VECTOR_LEN;
                } catch (e) {
                    if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                    if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                    throw e;
                }
                wasm.layoutsession_set_layout(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                if (r1) {
                    throw takeFromExternrefTable0(r0);
                }
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * @param {string} id
         * @param {number} width
         * @param {number} height
         */
        set_measure(id, width, height) {
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                const val2 = +width;
                const val3 = +height;
                const ptr0 = passStringToWasm0(id, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                const len0 = WASM_VECTOR_LEN;
                wasm.layoutsession_set_measure(retptr, this.__wbg_ptr, ptr0, len0, val2, val3);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                if (r1) {
                    throw takeFromExternrefTable0(r0);
                }
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        }
        /**
         * @param {number} width
         * @param {number} height
         */
        set_viewport(width, height) {
            wasm.layoutsession_set_viewport(this.__wbg_ptr, width, height);
        }
    }
    if (Symbol.dispose) LayoutSession.prototype[Symbol.dispose] = LayoutSession.prototype.free;
    exports.LayoutSession = LayoutSession;

    /**
     * The front-most visible node at a point of the viewport, as `{"hit": id | null}` (or `{"error": ...}`).
     * @param {string} tree
     * @param {number} width
     * @param {number} height
     * @param {string} measures
     * @param {number} x
     * @param {number} y
     * @returns {string}
     */
    function layout_hit(tree, width, height, measures, x, y) {
        let deferred7_0;
        let deferred7_1;
        try {
            const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
            const val3 = +width;
            const val4 = +height;
            const val5 = +x;
            const val6 = +y;
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passStringToWasm0(tree, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passStringToWasm0(measures, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                throw e;
            }
            wasm.layout_hit(retptr, ptr0, len0, val3, val4, ptr1, len1, val5, val6);
            var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
            var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
            deferred7_0 = r0;
            deferred7_1 = r1;
            return getStringFromWasm0(r0, r1);
        } finally {
            wasm.__wbindgen_add_to_stack_pointer(16);
            wasm.__wbindgen_export(deferred7_0, deferred7_1, 1);
        }
    }
    exports.layout_hit = layout_hit;

    /**
     * The layout engine for hosts: tree JSON, viewport, measurements JSON in; resolved rectangles and diagnostics JSON out.
     * @param {string} tree
     * @param {number} width
     * @param {number} height
     * @param {string} measures
     * @returns {string}
     */
    function layout_solve(tree, width, height, measures) {
        let deferred5_0;
        let deferred5_1;
        try {
            const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
            const val3 = +width;
            const val4 = +height;
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passStringToWasm0(tree, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passStringToWasm0(measures, wasm.__wbindgen_export2, wasm.__wbindgen_export3);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__wbindgen_export(ptr1, len1 * 1, 1); }
                if (ptr0) { wasm.__wbindgen_export(ptr0, len0 * 1, 1); }
                throw e;
            }
            wasm.layout_solve(retptr, ptr0, len0, val3, val4, ptr1, len1);
            var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
            var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
            deferred5_0 = r0;
            deferred5_1 = r1;
            return getStringFromWasm0(r0, r1);
        } finally {
            wasm.__wbindgen_add_to_stack_pointer(16);
            wasm.__wbindgen_export(deferred5_0, deferred5_1, 1);
        }
    }
    exports.layout_solve = layout_solve;
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbg_Error_208446807d0d1e30: function(arg0, arg1) {
                const ret = Error(getStringFromWasm0(arg0, arg1));
                return ret;
            },
            __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
            },
            __wbindgen_init_externref_table: function() {
                const table = wasm.__wbindgen_externrefs;
                table.set(0, undefined);
                table.set(1024, undefined);
                table.set(1025, null);
                table.set(1026, true);
                table.set(1027, false);
            },
        };
        return {
            __proto__: null,
            "./agui_runtime_bg.js": import0,
        };
    }

    const AguiRuntimeFinalization = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(ptr => wasm.__wbg_aguiruntime_free(ptr, 1));
    const LayoutSessionFinalization = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(ptr => wasm.__wbg_layoutsession_free(ptr, 1));

    function getArrayU32FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
    }

    let cachedDataViewMemory0 = null;
    function getDataViewMemory0() {
        if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
            cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
        }
        return cachedDataViewMemory0;
    }

    function getStringFromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
    }

    let cachedUint32ArrayMemory0 = null;
    function getUint32ArrayMemory0() {
        if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
            cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
        }
        return cachedUint32ArrayMemory0;
    }

    let cachedUint8ArrayMemory0 = null;
    function getUint8ArrayMemory0() {
        if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
            cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
        }
        return cachedUint8ArrayMemory0;
    }

    function passArray8ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 1, 1) >>> 0;
        getUint8ArrayMemory0().set(arg, ptr / 1);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
    }

    function passStringToWasm0(arg, malloc, realloc) {
        if (realloc === undefined) {
            const buf = cachedTextEncoder.encode(arg);
            const ptr = malloc(buf.length, 1) >>> 0;
            getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
            WASM_VECTOR_LEN = buf.length;
            return ptr;
        }

        let len = arg.length;
        let ptr = malloc(len, 1) >>> 0;

        const mem = getUint8ArrayMemory0();

        let offset = 0;

        for (; offset < len; offset++) {
            const code = arg.charCodeAt(offset);
            if (code > 0x7F) break;
            mem[ptr + offset] = code;
        }
        if (offset !== len) {
            if (offset !== 0) {
                arg = arg.slice(offset);
            }
            ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
            const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
            const ret = cachedTextEncoder.encodeInto(arg, view);

            offset += ret.written;
            ptr = realloc(ptr, len, offset, 1) >>> 0;
        }

        WASM_VECTOR_LEN = offset;
        return ptr;
    }

    function takeFromExternrefTable0(idx) {
        const value = wasm.__wbindgen_externrefs.get(idx);
        wasm.__wbindgen_export4(idx);
        return value;
    }

    let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
    cachedTextDecoder.decode();
    function decodeText(bytes) {
        return cachedTextDecoder.decode(bytes);
    }

    const cachedTextEncoder = new TextEncoder();

    if (!('encodeInto' in cachedTextEncoder)) {
        cachedTextEncoder.encodeInto = function (arg, view) {
            const buf = cachedTextEncoder.encode(arg);
            view.set(buf);
            return {
                read: arg.length,
                written: buf.length
            };
        };
    }

    let WASM_VECTOR_LEN = 0;

    let wasmModule, wasmInstance, wasm;
    function __wbg_finalize_init(instance, module) {
        wasmInstance = instance;
        wasm = instance.exports;
        wasmModule = module;
        cachedDataViewMemory0 = null;
        cachedUint32ArrayMemory0 = null;
        cachedUint8ArrayMemory0 = null;
        wasm.__wbindgen_start();
        return wasm;
    }

    async function __wbg_load(module, imports) {
        if (typeof Response === 'function' && module instanceof Response) {
            if (!module.ok) {
                throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
            }

            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    return await WebAssembly.instantiateStreaming(module, imports);
                } catch (e) {
                    const validResponse = expectedResponseType(module.type);

                    if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                        console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                    } else { throw e; }
                }
            }

            const bytes = await module.arrayBuffer();
            return await WebAssembly.instantiate(bytes, imports);
        } else {
            const instance = await WebAssembly.instantiate(module, imports);

            if (instance instanceof WebAssembly.Instance) {
                return { instance, module };
            } else {
                return instance;
            }
        }

        function expectedResponseType(type) {
            switch (type) {
                case 'basic': case 'cors': case 'default': return true;
            }
            return false;
        }
    }

    function initSync(module) {
        if (wasm !== undefined) return wasm;


        if (module !== undefined) {
            if (Object.getPrototypeOf(module) === Object.prototype) {
                ({module} = module)
            } else {
                console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
            }
        }

        const imports = __wbg_get_imports();
        if (!(module instanceof WebAssembly.Module)) {
            module = new WebAssembly.Module(module);
        }
        const instance = new WebAssembly.Instance(module, imports);
        return __wbg_finalize_init(instance, module);
    }

    let __wbg_init_promise;
    async function __wbg_init(module_or_path) {
        if (wasm !== undefined) return wasm;
        if (__wbg_init_promise === undefined) {
            __wbg_init_promise = __wbg_init_once(module_or_path);
            __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
        }
        return __wbg_init_promise;
    }

    async function __wbg_init_once(module_or_path) {

        if (module_or_path !== undefined) {
            if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
                ({module_or_path} = module_or_path)
            } else {
                console.warn('using deprecated parameters for the initialization function; pass a single object instead')
            }
        }

        if (module_or_path === undefined && script_src !== undefined) {
            module_or_path = script_src.replace(/\.js$/, "_bg.wasm");
        }
        const imports = __wbg_get_imports();

        if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
            module_or_path = fetch(module_or_path);
        }

        const { instance, module } = await __wbg_load(await module_or_path, imports);

        return __wbg_finalize_init(instance, module);
    }

    return Object.assign(__wbg_init, { initSync }, exports);
})({ __proto__: null });
