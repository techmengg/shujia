# contributing

shujia has real people's reading lists in production, so changes take the same small loop: issue, branch, pull request, green checks, merge.

the formats below are defaults that keep the history readable, not a gate. the one thing that is not optional is proof: every change shows that it works and that it is worth having.

## the loop

1. **issue first.** every pull request closes exactly one issue. for a bug or a small fix, open the issue and go. for a bigger feature, open it and wait for a reply so the scope is agreed before anything gets built.
2. **branch off `main`**, named `<issue-number>-<short-slug>`, all lowercase: `12-anilist-import`.
3. **commit small.** one logical change per commit. if the summary needs "and", it is probably two commits.
4. **run the checks before pushing**, from `web/`:

   ```bash
   pnpm exec eslint src
   pnpm typecheck
   pnpm exec next build
   ```

   ci runs the same three. a red pull request does not get merged.
5. **open the pull request** from the template and squash merge once ci is green.

security problems never go in a public issue or pull request. see [SECURITY.md](./SECURITY.md).

## issues

* **title**: sentence case, starts with a verb, specific. `Stop covers breaking when a stored link goes stale` beats `Fix covers`.
* **body**: the template's three parts. the problem in plain english, what done looks like (something a person who is not you could check), and any extra context.
* **label**: one for the type, `bug`, `enhancement` or `documentation`.
* never name a person as the cause of a bug.

## commits

```
<type>: <summary, lowercase, no trailing period>

<optional body: lowercase, plain english, the why>
```

types: `feat` `fix` `perf` `refactor` `chore` `docs` `test` `style` `ci`

* imperative and specific: `fix: stop sending the user's email address to the browser on public profile pages` beats `fix: profile bug`
* say what changed for someone using the site whenever there is something to say
* no issue numbers and no "this commit does x" in the message, the pull request carries the link
* no mention of reviews or feedback, just describe the change

## pull requests

* **title**: same shape as a commit summary, `fix: covers load again when a stored link goes stale`
* **description**: written so someone who does not program can follow it. what changed for a person using the site, and why. no file names, function names, library names or code
* the template gives the usual shape: a `## notes` header, a `tldr:` line, a few short lines or bullets, `closes #<issue>`, then `## proof`
* **proof** is the part that matters. show it works (a screenshot for anything you can see, otherwise what you ran and what came back) and show it is an improvement (a before and after number, a failure that no longer happens)
* lowercase throughout, around 100 to 400 words
* the changed files match the title. no drive-by edits, no leftover debug output, no reformatting of files the change did not need

## things that need extra care

* **database migrations** are additive and append-only. never rewrite one that has shipped, and never drop or rename a column people's data lives in without a staged plan in the issue
* **sign in, sessions and rate limits** are high risk. call out any change to them at the top of the pull request
* **secrets** stay out of code, commits, issues and logs
* **the look is settled.** read [design.md](./design.md) before touching anything visual and keep to it
* **outside data sources** each have their own terms. read the notes in [CLAUDE.md](./CLAUDE.md) before adding or changing a call to one
