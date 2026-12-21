'use client';

import { tokens } from '@zen/docs/data/tokens.generated';
import { TokenChip } from '@zen/docs/TokenChip';
import { useThemeSettings } from '@zen/snowflake/workspace/docs-theme/DocsTheme';

export function Scale() {
  const { settings } = useThemeSettings();
  const list = tokens.radius.filter((r) => !r.cssVar.includes('control') && !r.cssVar.includes('input'));
  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {list.map((r) => {
        const val = settings.radius === 'standard' ? r.standard : r.rounded;
        return (
          <div key={r.name} className="group/r flex flex-col gap-2 rounded-zen-2xl border zen-border-neutral_pale p-3">
            <div className="flex h-24 items-center justify-center rounded-zen-xl zen-bg-neutral_pale">
              <div
                className="size-16 border-2 zen-border-brand-primary zen-bg-brand-primary_subtle transition-all duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/r:size-20"
                style={{ borderRadius: `var(${r.cssVar})` }}
              />
            </div>
            <p className="text-zen-body_sm font-zen-medium">{r.name.replace('Corner-Radius/', '')}</p>
            <TokenChip value={`rounded-${r.cssVar.replace('--radius-', '')}`} className="self-start" />
            <p className="font-mono text-[11px] tracking-normal zen-object-tertiary">Rounded {r.rounded} · Standard {r.standard} → <strong>{val}</strong></p>
          </div>
        );
      })}
    </div>
  );
}

export function Controls() {
  const list = tokens.radius.filter((r) => r.cssVar.includes('control') || r.cssVar.includes('input'));
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-zen-body_sm">
        <thead className="zen-object-tertiary">
          <tr><th className="py-2 font-zen-medium">Token</th><th className="py-2 font-zen-medium">Class</th><th className="py-2 font-zen-medium">Rounded</th><th className="py-2 font-zen-medium">Standard</th><th className="py-2 font-zen-medium">Xem</th></tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.name} className="border-t zen-border-neutral_pale transition-colors hover:zen-bg-neutral_pale">
              <td className="py-2 font-zen-medium">{r.name.replace('Corner-Radius/', '')}</td>
              <td className="py-2"><TokenChip value={`rounded-${r.cssVar.replace('--radius-', '')}`} /></td>
              <td className="py-2">{r.rounded}</td>
              <td className="py-2">{r.standard}</td>
              <td className="py-2">
                {/* Xem trước đúng ngữ cảnh: token Action → khối nút, token Input → ô nhập (khối đen đặc trước đây khó đọc) */}
                {r.cssVar.includes('control') ? (
                  <span className="inline-flex h-8 w-24 items-center justify-center border zen-border-neutral_subtle zen-bg-neutral_subtle text-zen-caption font-zen-semibold zen-object-primary transition-[border-radius] duration-(--transition-duration-zen-slow) ease-zen-smooth" style={{ borderRadius: `var(${r.cssVar})` }}>Button</span>
                ) : (
                  <span className="inline-flex h-8 w-24 items-center border zen-border-neutral_subtle bg-(--zen-bg-color-input) px-2.5 text-zen-caption zen-object-placeholder shadow-zen-input transition-[border-radius] duration-(--transition-duration-zen-slow) ease-zen-smooth" style={{ borderRadius: `var(${r.cssVar})` }}>Input</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
