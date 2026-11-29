import sealedManifest from '@/products/blueprint/MANIFEST.json' with { type: 'json' }
import { PACK_MANIFESTS } from '@/lib/pack-manifests'

/**
 * The Blueprint is a sealed file set, so the page shows the set.
 *
 * Every number here is read at build time: sizes, line counts, digests and the
 * licence come from `products/blueprint/MANIFEST.json`, which is the archive's
 * own record; the verbatim opening lines and the sample badge come from
 * `lib/pack-manifests.ts`, which is generated from the files on disk by
 * `scripts/build-pack-manifests.mjs`. Nothing in this component is typed by
 * hand, so the page cannot drift from the package it sells.
 *
 * Rows are native `details` elements with a shared `name`, which gives the
 * buyer one open file at a time, keyboard operation and a complete document
 * without JavaScript. The chevron is the only thing that moves.
 */

type SealedFile = {
  path: string
  filename: string
  format: string
  role: string
  bytes: number
  lines: number
  sha256: string
}

type SealedManifest = {
  archiveName: string
  version: string
  releasedAt: string
  priceCents: number
  currency: string
  merchantOfRecord: string
  refundPolicy: string
  license: string
  companionPublicRepo: string
  manifestSelfNote: string
  files: SealedFile[]
}

const manifest = sealedManifest as SealedManifest

type Row = {
  index: string
  filename: string
  role: string
  format: string
  bytes: number
  lines: number
  digest: string | null
  badge: string | null
  excerpt: string[]
  excerptTotal: number
  seal: boolean
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`

function buildRows(): Row[] {
  const pack = PACK_MANIFESTS.blueprint
  const previews = new Map((pack?.files ?? []).map((file) => [file.path.split('/').pop(), file]))

  const rows: Row[] = manifest.files.map((file, position) => {
    const preview = previews.get(file.filename)
    return {
      index: String(position + 1).padStart(2, '0'),
      filename: file.filename,
      role: file.role,
      format: file.format,
      bytes: file.bytes,
      lines: file.lines,
      digest: file.sha256,
      badge: preview?.badge ?? null,
      excerpt: preview?.excerpt ?? [],
      excerptTotal: preview?.totalLines ?? file.lines,
      seal: false,
    }
  })

  // The manifest is the seventh file and does not record a digest of itself. Its
  // size and line count come from the generated preview, which reads the file.
  const self = previews.get('MANIFEST.json')
  if (self) {
    rows.push({
      index: String(rows.length + 1).padStart(2, '0'),
      filename: 'MANIFEST.json',
      role: manifest.manifestSelfNote,
      format: 'json',
      bytes: self.bytes,
      lines: self.totalLines,
      digest: null,
      badge: self.badge,
      excerpt: self.excerpt,
      excerptTotal: self.totalLines,
      seal: true,
    })
  }

  return rows
}

export function BlueprintDesk() {
  const pack = PACK_MANIFESTS.blueprint
  const rows = buildRows()
  const sealCount = manifest.files.length

  return (
    <section id="files" className="bp-band scroll-mt-24" aria-labelledby="files-title">
      <div className="bp-band-head">
        <h2 id="files-title">Six deliverables, one manifest, no screenshots.</h2>
        <p>
          Open any file to read its first lines and its digest. Every size and line count below is
          read from the package itself when this page is built.
        </p>
      </div>

      <div className="bp-sheet">
        <div className="bp-sheet-head">
          <div className="bp-sheet-id">{manifest.archiveName}</div>
          <div className="bp-sheet-meta">
            {pack ? `${pack.totalFilesLabel} · ${pack.totalSizeLabel} · ${pack.licenseShort}` : null}
            {' · v'}
            {manifest.version}
          </div>
        </div>

        {rows.map((row) => (
          <details
            key={row.filename}
            className="bp-file"
            name="blueprint-file"
            data-seal={row.seal ? 'true' : 'false'}
          >
            <summary>
              <span className="bp-n">{row.index}</span>
              <span className="bp-file-main">
                <span className="bp-file-name">{row.filename}</span>
                {row.seal ? <span className="bp-tag">seal</span> : null}
                <span className="bp-file-role">{row.role}</span>
              </span>
              <span className="bp-file-size">
                {kb(row.bytes)} · {row.lines} lines
              </span>
              <span className="bp-chev" aria-hidden="true" />
            </summary>

            <div className="bp-file-body">
              <dl className="bp-meta">
                <div>
                  <dt>Format</dt>
                  <dd>{row.format}</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>
                    {row.bytes.toLocaleString('en-US')} bytes · {row.lines} lines
                  </dd>
                </div>
                <div>
                  <dt>{row.digest ? 'SHA-256' : 'Digests'}</dt>
                  <dd>{row.digest ?? `${sealCount} file digests, one per deliverable above`}</dd>
                </div>
                {row.badge ? (
                  <div>
                    <dt>Preview</dt>
                    <dd>{row.badge}</dd>
                  </div>
                ) : null}
              </dl>

              <div>
                <pre className="bp-code">
                  <code>
                    {row.excerpt.map((line, position) => (
                      <span className="bp-code-line" key={`${row.filename}-${position}`}>
                        <span className="bp-code-n">{position + 1}</span>
                        <span className="bp-code-text">{line || ' '}</span>
                      </span>
                    ))}
                  </code>
                </pre>
                <div className="bp-code-foot">
                  <span>
                    Lines 1-{row.excerpt.length} of {row.excerptTotal}
                  </span>
                  <span>{row.filename}</span>
                </div>
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
