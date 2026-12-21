# A disclosure the scanner missed

On 21 December 2026 the public [upstream manifest](https://github.com/frankxai/agentic-business-os/blob/ba404c30d0d3aff49586a1257b2e441f005aaf6e/packs/claims-guard-pack/manifest.json) identified version 0.2.0 and scripts/claims-guard.mjs. The [pinned scanner](https://github.com/frankxai/agentic-business-os/blob/ba404c30d0d3aff49586a1257b2e441f005aaf6e/packs/claims-guard-pack/scripts/claims-guard.mjs) matched the SHA-256 in strict.txt. The catalog describes a separate, planned v0.1.0 package. No claim is made that the scanner ships in the paid edition.

With a reviewed copy of that public script in this directory, run the following in a disposable workspace. The first file should exit 1. The next two should exit 0.

```sh
node --version
sha256sum claims-guard.mjs
for f in fail.md missed.md fixed.md; do
  node claims-guard.mjs "$f" --strict
  echo "$f status=$?"
done
```

The two lines of missed.md give readers a heading and a link whose text is “Get this tool”. The affiliate marker occurs only in the URL. This is a counterexample to treating a clean scan as proof of visible disclosure. No detection rate or legal conclusion follows. The browser illustrates this result without running the scanner.
