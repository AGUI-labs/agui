---
title: Error codes
description: Every diagnostic code the compiler can return, grouped by what went wrong.
group: Reference
order: 25
---

# Error codes

Every diagnostic has a `code`, a `severity` (error or warning), a `message`, a `pointer` to the exact place, and often a `hint`. The code groups tell you where to look:

## What you will learn

- Find the meaning of every error code and what to do about it.


| Range | Meaning |
|---|---|
| UI1xxx | The JSON is not shaped like an AGUI document |
| UI2xxx | The registry: component, prop or event not allowed |
| UI3xxx | Meaning: state, actions, bindings, expressions, resources, lists |
| UI4xxx | Limits and safety |

## The ones you will meet most

| Code | What happened | Usual fix |
|---|---|---|
| UI1001 | Invalid JSON (with `line` and `column`) | Fix the bracket or comma there |
| UI1014 | Unknown field on a node or the document | Use the `didYouMean` key |
| UI2001 | Component not in the registry | Use one from `available` (hint has `didYouMean`) |
| UI2004 | Prop not defined on the component | Use one from `allowed` |
| UI2005 | A required prop is missing | Add it, with the given `type` |
| UI2006 | Wrong type or a value outside the enum | Use a value from `allowed` |
| UI2007 | This component cannot have children | Remove them or use a container |
| UI2015 | A `style` (on an element or a component) is not allowed (`url()`, `var()` with no fallback, `position: fixed`...) | Plain declarations with a literal value, `var(--x, #fallback)` |
| UI2016 | A `class` (on an element or a component) names a class the registry does not list | Use the `didYouMean` name or one from the registry's `styles.classes` |
| UI3002 | Action does not exist | Use one of the 8 actions |
| UI3003 | Binding to state that is not declared | Declare it in `state` |
| UI3005 | Action parameter missing or unknown | Add or rename it |
| UI3006 | Action value invalid (bad op, type mismatch) | Match the state's type |
| UI3007 | The event does not carry that field | Use a field the event has |
| UI3009 / UI3010 | Warnings: state never shown / never changed | Probably a missing binding or action |
| UI3011 | Expression type error | Check argument types |
| UI3016 | An array used as a value | Use `each` or `length` |
| UI3017 | `each` is wrong or nested | One level only |
| UI3019 | Bad URL template | Placeholder only after the host, only a state name |
| UI3021 | An array state does not fit the array prop it is bound to | Give the state the fields the prop's items need |
| UI3020 | A secret would be sent in a URL | Do not put passwords or tokens in a resource URL |
| UI4003 | Inline event handler (`onclick`...) | Use `on` with actions |
| UI4004 | URL scheme not allowed | Use `https:`, `mailto:`, `tel:`, `/relative` or `#anchor` |
| UI4006 | Server not allowed by the host's policy | Use an address of the site, or add the server to `allowHosts` in `agui.json` (or `--allow-host`) |
| UI4011 | A page's `meta.title`, `meta.description` or `meta.image` is not a text, or its picture is not in `public/`; a page with `[a field]` in its name has no right `meta.pages`; a warning when the key looks misspelled | Write a plain text; put the picture in `public/`; give `meta.pages` its `from` and `into` |

The complete table, with every hint field, is in `spec/diagnostics.md` in the repository. Open the [playground](#/playground) and cause each one on purpose: the fastest way to learn them.

## Next

[CLI reference](reference-cli.md) shows how to get the errors as JSON. [Glossary](glossary.md) defines the words used here.
