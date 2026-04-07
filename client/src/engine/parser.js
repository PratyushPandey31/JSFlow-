// ============================================================
// JS Code Parser — Limited Pattern Recognition
// Supports: console.log, function declarations/calls,
//           setTimeout, Promise.resolve().then
// Does NOT support: loops, classes, advanced syntax
// ============================================================

/**
 * Extracts the inner content of the first matching bracket pair.
 * e.g. "setTimeout(() => { console.log('hi'); }, 1000)" → body + delay
 */
function extractBalanced(str, openChar = '(', closeChar = ')') {
  let depth = 0;
  let start = -1;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === openChar) {
      if (depth === 0) start = i;
      depth++;
    } else if (str[i] === closeChar) {
      depth--;
      if (depth === 0 && start !== -1) {
        return { content: str.slice(start + 1, i), end: i };
      }
    }
  }
  return { content: '', end: str.length };
}

/**
 * Strips quotes from a string literal.
 * 'hello' → hello, "world" → world
 */
function stripQuotes(s) {
  return s.trim().replace(/^['"`]|['"`]$/g, '');
}

/**
 * Extract string value from console.log(...)
 * Handles: console.log('text'), console.log("text"), console.log(varName)
 */
function extractLogValue(argsStr) {
  const t = argsStr.trim();
  // String literal
  if (/^['"`]/.test(t)) return stripQuotes(t.replace(/\s*\+\s*.*/g, '').trim()) + (t.includes('+') ? ' ...' : '');
  // Number or identifier
  return t.replace(/,.*$/, '').trim();
}

/**
 * Determines if a line is purely a closing brace (maybe with spaces)
 */
function isClosingBrace(line) {
  return /^\s*\}[\s;,)]*$/.test(line);
}

/**
 * Parse a block of code lines into statement nodes.
 * @param {string[]} lines - Array of code lines
 * @param {number} startLine - Global line offset for line number tracking
 * @param {Object} functionDefs - Map of function definitions (populated in place)
 * @returns {Array} Array of AST nodes
 */
function parseStatements(lines, startLine = 0, functionDefs = {}) {
  const nodes = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();
    const globalLineNum = startLine + i;

    // ── Skip empty lines and comments ──────────────────────────
    if (!line || line.startsWith('//')) {
      i++;
      continue;
    }

    // ── Function declaration: function name(...) { ─────────────
    const funcDeclMatch = line.match(/^(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)\s*\{?/);
    if (funcDeclMatch) {
      const name = funcDeclMatch[1];
      const params = funcDeclMatch[2]
        .split(',').map(p => p.trim()).filter(Boolean);
      const isAsync = line.startsWith('async');
      const bodyLines = [];
      let braces = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      const funcStartLine = globalLineNum;
      i++;

      // Collect body until braces balance
      while (i < lines.length && braces > 0) {
        const bl = lines[i];
        braces += (bl.match(/\{/g) || []).length;
        braces -= (bl.match(/\}/g) || []).length;
        if (braces > 0) bodyLines.push(bl);
        i++;
      }

      functionDefs[name] = {
        name,
        params,
        isAsync,
        bodyLines,
        startLine: funcStartLine,
      };

      // Do NOT emit a node for declarations — only calls trigger execution
      continue;
    }

    // ── Arrow function assignment: const name = (...) => { ─────
    const arrowFuncMatch = line.match(/^(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(?([^)=]*)\)?\s*=>\s*\{?/);
    if (arrowFuncMatch && line.includes('=>')) {
      const name = arrowFuncMatch[1];
      const params = arrowFuncMatch[2].split(',').map(p => p.trim()).filter(Boolean);
      const isAsync = line.includes('async');
      const bodyLines = [];
      let braces = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      const funcStartLine = globalLineNum;
      i++;

      while (i < lines.length && braces > 0) {
        const bl = lines[i];
        braces += (bl.match(/\{/g) || []).length;
        braces -= (bl.match(/\}/g) || []).length;
        if (braces > 0) bodyLines.push(bl);
        i++;
      }

      functionDefs[name] = { name, params, isAsync, bodyLines, startLine: funcStartLine };
      continue;
    }

    // ── console.log(...) ────────────────────────────────────────
    const logMatch = line.match(/console\.log\((.+)\)/);
    if (logMatch) {
      nodes.push({
        type: 'LOG',
        value: extractLogValue(logMatch[1]),
        line: globalLineNum,
      });
      i++;
      continue;
    }

    // ── setTimeout(() => { ... }, delay) ───────────────────────
    if (line.includes('setTimeout')) {
      const delayMatch = line.match(/,\s*(\d+)\s*\)/) ||
                         lines.slice(i).join(' ').match(/,\s*(\d+)\s*\)/);
      const delay = delayMatch ? Number(delayMatch[1]) : 0;

      // Extract callback body — may span multiple lines
      const cbBodyLines = [];
      const combined = lines.slice(i).join('\n');
      const { content: innerContent } = extractBalanced(combined);

      // Parse the inner callback content
      // Keep closing braces so nested blocks (Promise.then inside setTimeout) parse correctly
      const innerCode = innerContent
        .replace(/^\s*\(\s*\)\s*=>\s*\{/, '') // strip () => {
        .replace(/^\s*function\s*\(\s*\)\s*\{/, '') // strip function() {
        .trim();

      const innerLines = innerCode.split('\n').filter(l => l.trim());
      const cbNodes = parseStatements(innerLines, globalLineNum + 1, functionDefs);

      nodes.push({
        type: 'SETTIMEOUT',
        delay,
        callbackNodes: cbNodes,
        callbackName: 'setTimeout cb',
        line: globalLineNum,
      });

      // Advance past the setTimeout block
      let braces = 0;
      do {
        braces += (lines[i].match(/\{/g) || []).length;
        braces -= (lines[i].match(/\}/g) || []).length;
        i++;
      } while (i < lines.length && braces > 0);

      // skip trailing ); if present
      if (i < lines.length && /^\s*\)\s*;?\s*$/.test(lines[i])) i++;
      continue;
    }

    // ── Promise.resolve().then(fn) ──────────────────────────────
    if (line.includes('Promise.resolve') && line.includes('.then')) {
      const combined = lines.slice(i).join('\n');
      const thenIdx = combined.indexOf('.then(');
      const afterThen = combined.slice(thenIdx + 5);
      const { content: thenInner } = extractBalanced(afterThen);

      // Keep closing braces for nested block parsing
      const innerCode = thenInner
        .replace(/^\s*\(\s*\)\s*=>\s*\{/, '')
        .replace(/^\s*function\s*\(\s*\)\s*\{/, '')
        .trim();

      const innerLines = innerCode.split('\n').filter(l => l.trim());
      const cbNodes = parseStatements(innerLines, globalLineNum + 1, functionDefs);

      nodes.push({
        type: 'PROMISE_THEN',
        callbackNodes: cbNodes,
        callbackName: 'Promise.then cb',
        line: globalLineNum,
      });

      // Skip multi-line promise block
      let braces = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      i++;
      while (i < lines.length && braces > 0) {
        braces += (lines[i].match(/\{/g) || []).length;
        braces -= (lines[i].match(/\}/g) || []).length;
        i++;
      }
      continue;
    }

    // ── Variable declaration with allocation hint ───────────────
    const varMatch = line.match(/^(?:const|let|var)\s+(\w+)\s*=\s*(.+)$/);
    if (varMatch) {
      const varName = varMatch[1];
      const rhs = varMatch[2].trim();

      let dataType = 'string';
      let value = rhs.replace(/;$/, '');
      if (/^\d/.test(rhs)) dataType = 'number';
      else if (rhs.startsWith('{')) dataType = 'object';
      else if (rhs.startsWith('[')) dataType = 'array';
      else if (rhs.startsWith('new ')) dataType = 'object';
      else if (/['"`]/.test(rhs)) dataType = 'string';

      nodes.push({
        type: 'VAR_DECL',
        name: varName,
        dataType,
        value: value.length > 20 ? value.slice(0, 20) + '…' : value,
        line: globalLineNum,
      });
      i++;
      continue;
    }

    // ── Named function call: name(...) ─────────────────────────
    const callMatch = line.match(/^(\w+)\s*\(([^)]*)\)\s*;?$/);
    if (callMatch) {
      nodes.push({
        type: 'CALL',
        name: callMatch[1],
        args: callMatch[2].split(',').map(a => a.trim()).filter(Boolean),
        line: globalLineNum,
      });
      i++;
      continue;
    }

    // ── Return statement ────────────────────────────────────────
    if (line.startsWith('return')) {
      nodes.push({ type: 'RETURN', line: globalLineNum });
      i++;
      continue;
    }

    // Unknown line — skip
    i++;
  }

  return nodes;
}

/**
 * Main entry point. Parse user code into an AST + function definitions.
 * @param {string} code - Raw JS-like code string
 * @returns {{ ast: Array, functionDefs: Object, errors: string[] }}
 */
export function parseCode(code) {
  const errors = [];

  try {
    const lines = code.split('\n');
    const functionDefs = {};
    const ast = parseStatements(lines, 0, functionDefs);

    return { ast, functionDefs, errors };
  } catch (err) {
    errors.push(`Parse error: ${err.message}`);
    return { ast: [], functionDefs: {}, errors };
  }
}

/**
 * Exported internal — used by runtime.js to recursively expand
 * function bodies without creating a circular import.
 * (runtime.js registers this via _registerParseStatements)
 */
export { parseStatements as _parseStatementsInternal };

