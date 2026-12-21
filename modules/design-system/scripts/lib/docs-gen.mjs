/**
 * Hàm chung của 2 máy sinh docs (plan-dmx-docs D1): `gen-docs-registry.mjs` (ZEN) · `gen-ds-registry.mjs` (ĐMX).
 *   - extractExports(src)               code từng `export function` trong examples.tsx (kèm import nó dùng) + phần phụ trợ đứng trước
 *   - createPropsReader(program, dir)   bảng props 1 component từ TypeScript (kiểu · mặc định ở destructuring · JSDoc); `dir` = gốc DS,
 *                                       prop khai ngoài `dir` (HTML attributes…) gom vào `extends`
 */
import path from 'node:path';
import ts from 'typescript';

const oneLine = (s) => s.replace(/\s+/g, ' ').replace(/;\s*}/g, ' }').trim();

export function extractExports(src) {
  const imports = [...src.matchAll(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm)].map((m) => m[0]);
  const re = /^export function (\w+)\s*\(/gm;
  const hits = [...src.matchAll(re)];
  const out = {};
  hits.forEach((h, i) => {
    const start = h.index;
    const end = i + 1 < hits.length ? hits[i + 1].index : src.length;
    let code = src.slice(start, end).trimEnd();
    // cắt comment block đứng trước export kế tiếp (thuộc về hàm sau)
    code = code.replace(/\n\/\*\*[\s\S]*?\*\/\s*$/, '').replace(/\n(\/\/[^\n]*\n?)+$/, '').trimEnd();
    const used = imports.filter((imp) => {
      const names = (imp.match(/\{([^}]*)\}/)?.[1] || imp.match(/import\s+(\w+)/)?.[1] || '').split(',').map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean);
      return names.some((n) => new RegExp(`\\b${n}\\b`).test(code));
    });
    // giữ hàm phụ trợ không export (vd const DATA) nếu được dùng
    out[h[1]] = (used.length ? used.join('\n') + '\n\n' : '') + code;
  });
  const helpers = src.replace(/^['"]use client['"];?\s*/m, '').split(/^export function /m)[0]
    .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '').trim();
  return { out, helpers };
}

export function createPropsReader(program, dsDir) {
  const checker = program.getTypeChecker();
  const inDs = (node) => path.resolve(node.getSourceFile().fileName).startsWith(dsDir);
  const literalText = (t) => checker.typeToString(t).replace(/^"(.*)"$/, "'$1'");

  function componentParam(sf, name) {
    for (const st of sf.statements) {
      if (!(ts.getCombinedModifierFlags(st) & ts.ModifierFlags.Export)) continue;
      if (ts.isFunctionDeclaration(st) && st.name?.text === name) return { param: st.parameters[0] ?? null };
      if (ts.isVariableStatement(st))
        for (const d of st.declarationList.declarations) {
          if (d.name.getText() !== name || !d.initializer) continue;
          let fn = d.initializer;
          while (ts.isCallExpression(fn) && fn.arguments[0]) fn = fn.arguments[0]; // forwardRef(…) · memo(…)
          if (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) return { param: fn.parameters[0] ?? null };
        }
    }
    return null;
  }

  return function propsTable(file, name, from) {
    const sf = program.getSourceFile(file);
    const found = sf && /^[A-Z]/.test(name) ? componentParam(sf, name) : null;
    if (!found) return null; // không phải component (hàm thường, hằng, hook)
    const { param } = found;
    if (!param?.type) return { component: name, from, extends: [], props: [] };
    const defaults = new Map();
    if (ts.isObjectBindingPattern(param.name))
      for (const el of param.name.elements) if (el.initializer) defaults.set((el.propertyName ?? el.name).getText(), oneLine(el.initializer.getText()));
    // Kiểu props là alias trong file (ButtonProps = ButtonHTMLAttributes<…> & {…}) → xét các phần trong định nghĩa alias
    let node = param.type;
    let heritage = null;
    if (ts.isTypeReferenceNode(node)) {
      const decl = checker.getSymbolAtLocation(node.typeName)?.declarations?.[0];
      if (decl && ts.isTypeAliasDeclaration(decl) && inDs(decl)) node = decl.type;
      // `interface XProps extends Y` (ĐMX hay dùng) → phần kế thừa nằm ở heritage clause
      else if (decl && ts.isInterfaceDeclaration(decl) && inDs(decl)) heritage = (decl.heritageClauses ?? []).flatMap((h) => [...h.types]);
    }
    const ext = (heritage ?? (ts.isIntersectionTypeNode(node) ? node.types : [node]))
      .filter((p) => !ts.isTypeLiteralNode(p))
      .filter((p) => checker.getPropertiesOfType(checker.getTypeFromTypeNode(p)).some((s) => s.declarations?.some((d) => !inDs(d))))
      .map((p) => oneLine(p.getText()));
    const type = checker.getTypeAtLocation(param);
    const props = checker
      .getPropertiesOfType(type)
      .filter((s) => s.declarations?.some(inDs))
      .map((s) => {
        const decl = s.declarations.find(inDs);
        const node = decl.type;
        const p = {
          name: s.getName(),
          type: node ? oneLine(node.getText()) : checker.typeToString(checker.getTypeOfSymbolAtLocation(s, param)),
          required: !(s.flags & ts.SymbolFlags.Optional),
        };
        if (node && ts.isTypeReferenceNode(node) && !node.typeArguments) {
          const t = checker.getTypeFromTypeNode(node);
          const alias = checker.getSymbolAtLocation(node.typeName)?.declarations?.[0];
          const src = alias && ts.isTypeAliasDeclaration(alias) ? alias.type : null;
          // Giữ thứ tự trong source nếu alias toàn literal; alias lồng alias (Tone = Hue | 'accent'…) → checker mở ra
          if (src && ts.isUnionTypeNode(src) && src.types.every(ts.isLiteralTypeNode)) p.expanded = oneLine(src.getText());
          else if (t.isUnion() && t.types.length <= 30 && t.types.every((x) => x.isLiteral() || x.flags & ts.TypeFlags.BooleanLiteral)) p.expanded = t.types.map(literalText).join(' | ');
        }
        if (defaults.has(p.name)) p.default = defaults.get(p.name);
        const doc = ts.displayPartsToString(s.getDocumentationComment(checker)).trim();
        if (doc) p.description = doc;
        return p;
      });
    return { component: name, from, extends: ext, props };
  }
}
