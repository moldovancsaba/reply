import { useState } from "react";
import { BodyText, GdsBox, GdsFileButton, GdsIcon, GdsInline, GdsStack, InlineAlert, MetadataText, SemanticButton } from "@sovereignsquad/gds";
import { fetchJson, type ApiError } from "../../api/client";

export type Attached = { id: string; name: string; size: number };

// The service's limits (docs/CORE_SENDING.md): shown here only to refuse early; the service checks them again.
export const MAX_FILE_MB = 20;
export const MAX_FILES = 5;
export const MAX_TOTAL_MB = 25;

export const sizeLabel = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// Files for iMessage and Mail: each is uploaded when picked (waits in the service until sent, removed or an hour passes).
export function Attachments({ files, onChange, disabled }: { files: Attached[]; onChange: (f: Attached[]) => void; disabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (list: File[]) => {
    setError(null);
    setBusy(true);
    let next = files;
    for (const file of list) {
      if (next.length >= MAX_FILES) { setError(`At most ${MAX_FILES} files can be sent at once.`); break; }
      if (file.size > MAX_FILE_MB * 1024 * 1024) { setError(`${file.name} is over ${MAX_FILE_MB} MB.`); continue; }
      if (file.size === 0) { setError(`${file.name} is empty.`); continue; }
      if (next.reduce((n, f) => n + f.size, file.size) > MAX_TOTAL_MB * 1024 * 1024) { setError(`Together the files can be at most ${MAX_TOTAL_MB} MB.`); break; }
      const r = await fetchJson<Attached>(`/api/uploads?name=${encodeURIComponent(file.name)}`, { method: "POST", body: file, timeoutMs: 120_000 });
      if (!r.ok) { setError((r.error as ApiError).message); continue; }
      next = [...next, r.data];
      onChange(next);
    }
    setBusy(false);
  };

  const remove = async (f: Attached) => {
    onChange(files.filter((x) => x.id !== f.id));
    await fetchJson(`/api/uploads/${encodeURIComponent(f.id)}`, { method: "DELETE" }); // best effort: it expires anyway
  };

  return (
    <GdsStack gap="xs">
      <GdsBox>
        <GdsFileButton multiple tone="neutral" variant="light" leftSection={<GdsIcon icon="Add" decorative />} loading={busy} disabled={disabled || busy || files.length >= MAX_FILES} onFiles={(list) => void pick(list)}>Attach files</GdsFileButton>
      </GdsBox>
      {error ? <InlineAlert severity="warning" title="A file was not attached" message={error} /> : null}
      {files.length > 0 ? (
        <GdsStack component="ul" gap="xs" aria-label="Attached files">
          {files.map((f) => (
            <GdsBox component="li" key={f.id}>
              <GdsInline gap="sm" align="center">
                <BodyText>{f.name}</BodyText>
                <MetadataText>{sizeLabel(f.size)}</MetadataText>
                <SemanticButton action="reset" label={`Remove ${f.name}`} variant="default" disabled={disabled} onClick={() => void remove(f)} />
              </GdsInline>
            </GdsBox>
          ))}
        </GdsStack>
      ) : null}
    </GdsStack>
  );
}
