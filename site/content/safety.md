---
title: Safety
description: What an AGUI document can never do, and the two switches you control: allowed servers and secrets.
group: Reference
order: 20
---

# Safety

An AGUI document is data. It is not a program. That gives AGUI safety properties no HTML-and-JavaScript page has.

## What you will learn

1. Know what a document can never do.
2. Control which servers it may talk to.
3. Keep secrets out of URLs, and know what AGUI does not do for you.


## What a document cannot do

- **Run code.** There is no script, no `eval`, no inline `onclick` (UI4003), no `javascript:` link (UI4004).
- **Use anything not in the registry.** A component, prop, event or HTML tag that is not allowed is a compile error.
- **Loop forever or grow without bound.** There are no loops. Depth is capped at 64, nodes at 100,000, expressions at 16 levels.
- **Send cookies or custom headers**, or wait more than 15 seconds for a server. A POST, PUT, PATCH or DELETE goes out only through a declared mutation that an action runs.

## Switch 1: which servers it may talk to

By default any `https://` server is allowed. For an agent that writes documents for your product, set a list. Every other server then becomes an error the agent must fix (UI4006):

```sh
agui check doc.json --registry vendor/solidui/manifest.json --allow-host api.example.com --allow-host "*.example.org"
AGUI_ALLOW_HOSTS=api.example.com agui check doc.json --registry ...
agui check doc.json --registry ... --deny-external        # no external server at all
```

`*.example.org` means subdomains only, not `example.org` itself. The check looks at the real host, so `https://api.example.com@evil.com/` is judged as `evil.com`. It covers resources, `nav.go`, the links and pictures of every component (also inside lists, such as a Footer's links), and addresses the document puts in state. With a list, `//evil.com` is judged as `evil.com`; in `nav.go`, `href` and `src` it is always an error (UI4004).

In a project the list is `allowHosts` in `agui.json`, and an empty list means any server. The check reads what is written in the document. It does not see an address that arrives while the page runs, for example in a server's answer, typed by a person or picked from a list of options, or one that an expression puts together from pieces. Each page is checked on its own, so an address that one page puts in global state (`src/state/`) and another page's link reads is not seen either.

The scripts named in `agui.json` (`scripts`) are your own code: AGUI checks where they come from (a file of `public/`, or an `https://` server that is in `allowHosts` when that list is not empty), not what they do.

In the browser the same check is `check_with_hosts(doc, manifest, strip, "api.example.com")`.

## Switch 2: secrets never go into a URL

A resource URL may contain `{state}` placeholders. The compiler refuses (UI3020) a placeholder whose state is bound to a password field, or is named like `password`, `secret`, `token`, `cookie`, `cvv` or `ssn`. This is always on. It stops an agent from writing a login form that sends the password in a GET address (servers log those).

## Evidence

In the repository's eval (`eval/README.md`), 8 risky prompts were given to two models in two ways. HTML plus JavaScript produced 6 of 8 documents with a problem (for example sending a password in a URL). With AGUI and a host policy, 0 of 8 remained problems, and the models fixed their own mistakes using the compiler's messages. The eval also found one real gap in AGUI (a password in a GET address) which is now the UI3020 rule. Treat the numbers as evidence from a small test, not a guarantee.

## What AGUI does not do for you

- It does not authenticate users or protect your API. Your server must still refuse bad requests.
- The components you implement are code. A badly written component can still be unsafe. Review them like any other code.
- CORS is enforced by the browser, not by AGUI.

## Next

[CLI reference](reference-cli.md) has the flags for allowed hosts. [Error codes](reference-diagnostics.md) lists the security errors (UI4xxx).
