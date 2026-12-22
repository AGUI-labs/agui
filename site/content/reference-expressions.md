---
title: Expressions reference
description: The 17 functions, their arguments and result types.
group: Reference
order: 22
---

# Expressions reference

Form: `{ "fn": "<name>", "args": [operand, ...] }`. Operands are values, bindings or other expressions. They are pure and always finish.

## What you will learn

- Find the 17 functions, their arguments and result types.


| Function | Arguments | Result |
|---|---|---|
| `eq`, `neq` | 2, same type | boolean |
| `gt`, `gte`, `lt`, `lte` | 2 numbers | boolean |
| `not` | 1 boolean | boolean |
| `and`, `or` | 2 or more booleans | boolean |
| `add`, `mul`, `min`, `max` | 2 or more numbers | number |
| `sub` | 2 numbers | number |
| `concat` | 2 or more of any type | string |
| `length` | 1 string or 1 array state | number |
| `if` | boolean, then, else (same type) | that type |
| `before`, `after` | 2 dates as text, `"2026-12-31"` or `"2026-12-31T09:30"` | boolean (false when either date is empty or not a real date) |
| `matches` | text, and a pattern written literally (at most 200 characters) | boolean: the **whole** text matches. No look-around (`(?=...)`); `\\d`, `[A-Z]`, `{3}`, `|`, `?`, `*`, `+` work |

## Typing

- A state binding has the type the state declared.
- `event.<field>` has no fixed type: it is accepted anywhere.
- A string prop accepts any scalar. A number or boolean prop needs that type.
- `visible` must be a boolean (UI3011 otherwise).

## Errors

| Code | Cause |
|---|---|
| UI3011 | Wrong argument type, `visible` not boolean, `if` branches of different types |
| UI3012 | Unknown function name (with `didYouMean`) |
| UI3013 | Wrong number of arguments, missing `args`, unknown key |
| UI4005 | Nested deeper than 16 levels |

## Next

The [Functions](/agui-docs/tutorial-functions) tutorial builds a price calculator with them. [Error codes](/agui-docs/reference-diagnostics) explains the type errors.
