// Spike runtime. Two variants share the same API and the same flat "artifact".
//   feature "direct"  : Rust calls the DOM itself through web-sys (variant B)
//   feature "batched" : Rust writes ops into a u32 buffer, JS applies them (variant C)
use wasm_bindgen::prelude::*;
use std::cell::RefCell;

#[wasm_bindgen]
pub fn wasm_mem_bytes() -> u32 {
    (core::arch::wasm32::memory_size(0) * 65536) as u32
}

#[cfg(feature = "direct")]
mod imp {
    use super::*;
    use web_sys::{Element, Node};

    const TAGS: [&str; 2] = ["div", "span"];

    struct State {
        nodes: Vec<Node>,
        vals: Vec<u32>,
        bind: Vec<u32>,
        flag: Vec<bool>,
        dirty: Vec<u32>,
    }
    thread_local! { static S: RefCell<Option<State>> = const { RefCell::new(None) }; }

    #[wasm_bindgen]
    pub fn mount(root: &Element, kinds: &[u8], parents: &[i32], tags: &[u8], sigs: &[i32], init: &[u32]) {
        let doc = web_sys::window().unwrap().document().unwrap();
        let n = kinds.len();
        let mut nodes: Vec<Node> = Vec::with_capacity(n);
        let mut bind = vec![u32::MAX; init.len()];
        nodes.push(root.clone().into());
        for i in 1..n {
            let node: Node = if kinds[i] == 0 {
                doc.create_element(TAGS[tags[i] as usize]).unwrap().into()
            } else {
                let s = sigs[i] as usize;
                bind[s] = i as u32;
                doc.create_text_node(&init[s].to_string()).into()
            };
            nodes[parents[i] as usize].append_child(&node).unwrap();
            nodes.push(node);
        }
        let ns = init.len();
        S.with(|c| *c.borrow_mut() = Some(State { nodes, vals: init.to_vec(), bind, flag: vec![false; ns], dirty: Vec::new() }));
    }

    #[wasm_bindgen]
    pub fn unmount() { S.with(|c| *c.borrow_mut() = None); }

    fn flush(st: &mut State) {
        for k in 0..st.dirty.len() {
            let s = st.dirty[k] as usize;
            st.flag[s] = false;
            st.nodes[st.bind[s] as usize].set_node_value(Some(&st.vals[s].to_string()));
        }
        st.dirty.clear();
    }

    #[wasm_bindgen]
    pub fn set_and_flush(i: u32, v: u32) {
        S.with(|c| {
            let mut b = c.borrow_mut();
            let st = b.as_mut().unwrap();
            st.vals[i as usize] = v;
            if !st.flag[i as usize] { st.flag[i as usize] = true; st.dirty.push(i); }
            flush(st);
        });
    }

    #[wasm_bindgen]
    pub fn burst(first: u32, count: u32, base: u32) {
        S.with(|c| {
            let mut b = c.borrow_mut();
            let st = b.as_mut().unwrap();
            for k in 0..count {
                let s = (first + k) as usize;
                st.vals[s] = base + k;
                if !st.flag[s] { st.flag[s] = true; st.dirty.push(s as u32); }
            }
            flush(st);
        });
    }
}

#[cfg(feature = "batched")]
mod imp {
    use super::*;

    // op layout: [op, id, x, y]   0=create element(tag=x,parent=y)  1=create text(value=x,parent=y)  2=set text(value=x)
    struct State {
        vals: Vec<u32>,
        bind: Vec<u32>,
        flag: Vec<bool>,
        dirty: Vec<u32>,
        ops: Vec<u32>,
    }
    thread_local! { static S: RefCell<Option<State>> = const { RefCell::new(None) }; }

    #[wasm_bindgen]
    pub fn mount(kinds: &[u8], parents: &[i32], tags: &[u8], sigs: &[i32], init: &[u32]) -> u32 {
        let n = kinds.len();
        let mut ops: Vec<u32> = Vec::with_capacity(n * 4);
        let mut bind = vec![u32::MAX; init.len()];
        for i in 1..n {
            if kinds[i] == 0 {
                ops.extend_from_slice(&[0, i as u32, tags[i] as u32, parents[i] as u32]);
            } else {
                let s = sigs[i] as usize;
                bind[s] = i as u32;
                ops.extend_from_slice(&[1, i as u32, init[s], parents[i] as u32]);
            }
        }
        let len = ops.len() as u32;
        let ns = init.len();
        S.with(|c| *c.borrow_mut() = Some(State { vals: init.to_vec(), bind, flag: vec![false; ns], dirty: Vec::new(), ops }));
        len
    }

    #[wasm_bindgen]
    pub fn unmount() { S.with(|c| *c.borrow_mut() = None); }

    #[wasm_bindgen]
    pub fn ops_ptr() -> u32 { S.with(|c| c.borrow().as_ref().unwrap().ops.as_ptr() as u32) }

    fn flush(st: &mut State) -> u32 {
        st.ops.clear();
        for k in 0..st.dirty.len() {
            let s = st.dirty[k] as usize;
            st.flag[s] = false;
            st.ops.extend_from_slice(&[2, st.bind[s], st.vals[s], 0]);
        }
        st.dirty.clear();
        st.ops.len() as u32
    }

    #[wasm_bindgen]
    pub fn set_and_flush(i: u32, v: u32) -> u32 {
        S.with(|c| {
            let mut b = c.borrow_mut();
            let st = b.as_mut().unwrap();
            st.vals[i as usize] = v;
            if !st.flag[i as usize] { st.flag[i as usize] = true; st.dirty.push(i); }
            flush(st)
        })
    }

    #[wasm_bindgen]
    pub fn burst(first: u32, count: u32, base: u32) -> u32 {
        S.with(|c| {
            let mut b = c.borrow_mut();
            let st = b.as_mut().unwrap();
            for k in 0..count {
                let s = (first + k) as usize;
                st.vals[s] = base + k;
                if !st.flag[s] { st.flag[s] = true; st.dirty.push(s as u32); }
            }
            flush(st)
        })
    }
}
