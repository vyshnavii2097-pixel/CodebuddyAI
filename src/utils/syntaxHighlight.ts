import { SupportedLanguage } from '../types/tutor';

export type TokenType =
  | 'plain'
  | 'keyword'
  | 'builtin'
  | 'string'
  | 'number'
  | 'comment'
  | 'operator'
  | 'punctuation';

export interface CodeToken {
  type: TokenType;
  value: string;
}

const KEYWORDS_BY_LANG: Record<SupportedLanguage, Set<string>> = {
  Python: new Set([
    'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await',
    'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
    'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is',
    'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try',
    'while', 'with', 'yield',
  ]),
  Java: new Set([
    'abstract', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class',
    'const', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extends',
    'false', 'final', 'finally', 'float', 'for', 'if', 'implements', 'import',
    'instanceof', 'int', 'interface', 'long', 'new', 'null', 'package',
    'private', 'protected', 'public', 'return', 'short', 'static', 'super',
    'switch', 'this', 'throw', 'throws', 'true', 'try', 'void', 'while',
  ]),
  C: new Set([
    'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do',
    'double', 'else', 'enum', 'extern', 'float', 'for', 'goto', 'if', 'int',
    'long', 'register', 'return', 'short', 'signed', 'sizeof', 'static',
    'struct', 'switch', 'typedef', 'union', 'unsigned', 'void', 'volatile',
    'while', '#include', '#define',
  ]),
  'C++': new Set([
    'auto', 'bool', 'break', 'case', 'catch', 'char', 'class', 'const',
    'continue', 'default', 'delete', 'do', 'double', 'else', 'enum', 'false',
    'float', 'for', 'friend', 'if', 'inline', 'int', 'long', 'namespace',
    'new', 'nullptr', 'operator', 'private', 'protected', 'public', 'return',
    'short', 'signed', 'sizeof', 'static', 'struct', 'switch', 'template',
    'this', 'throw', 'true', 'try', 'typedef', 'unsigned', 'using', 'virtual',
    'void', 'while', '#include', '#define',
  ]),
  JavaScript: new Set([
    'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
    'debugger', 'default', 'delete', 'do', 'else', 'export', 'extends',
    'false', 'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof',
    'let', 'new', 'null', 'of', 'return', 'static', 'super', 'switch', 'this',
    'throw', 'true', 'try', 'typeof', 'undefined', 'var', 'void', 'while',
    'with', 'yield',
  ]),
};

const BUILTINS_BY_LANG: Record<SupportedLanguage, Set<string>> = {
  Python: new Set([
    'print', 'len', 'range', 'int', 'str', 'float', 'list', 'dict', 'set',
    'tuple', 'input', 'sum', 'min', 'max', 'abs', 'type', 'enumerate', 'zip',
  ]),
  Java: new Set([
    'String', 'System', 'out', 'println', 'print', 'Math', 'Integer', 'Arrays',
    'Scanner', 'length', 'main',
  ]),
  C: new Set([
    'printf', 'scanf', 'malloc', 'free', 'sizeof', 'strlen', 'main', 'NULL',
  ]),
  'C++': new Set([
    'std', 'cout', 'cin', 'endl', 'string', 'vector', 'map', 'set', 'main',
  ]),
  JavaScript: new Set([
    'console', 'log', 'Math', 'Array', 'Object', 'String', 'Number', 'Boolean',
    'JSON', 'parseInt', 'parseFloat', 'length', 'map', 'filter', 'reduce',
  ]),
};

export function tokenizeLine(line: string, language: SupportedLanguage): CodeToken[] {
  const tokens: CodeToken[] = [];
  const keywords = KEYWORDS_BY_LANG[language];
  const builtins = BUILTINS_BY_LANG[language];
  const isPython = language === 'Python';

  let i = 0;
  const len = line.length;

  while (i < len) {
    const ch = line[i];

    // Line comments
    if ((isPython && ch === '#') || (!isPython && ch === '/' && line[i + 1] === '/')) {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    // C/C++ preprocessor directives like #include
    if (!isPython && ch === '#' && (language === 'C' || language === 'C++')) {
      const match = line.slice(i).match(/^#[a-zA-Z_]+/);
      if (match) {
        tokens.push({ type: 'keyword', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // C/C++ include header <stdio.h>
    if (
      (language === 'C' || language === 'C++') &&
      ch === '<' &&
      line.slice(0, i).includes('#include')
    ) {
      const closeIdx = line.indexOf('>', i);
      if (closeIdx !== -1) {
        tokens.push({ type: 'string', value: line.slice(i, closeIdx + 1) });
        i = closeIdx + 1;
        continue;
      }
    }

    // Strings ("...", '...', `...`)
    if (ch === '"' || ch === "'" || (language === 'JavaScript' && ch === '`')) {
      const quote = ch;
      let j = i + 1;
      while (j < len) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ type: 'string', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/\d/.test(ch) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^\d+(\.\d+)?/);
      if (match) {
        tokens.push({ type: 'number', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Identifiers / keywords
    if (/[a-zA-Z_]/.test(ch)) {
      const match = line.slice(i).match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
      if (match) {
        const word = match[0];
        if (keywords.has(word)) {
          tokens.push({ type: 'keyword', value: word });
        } else if (builtins.has(word)) {
          tokens.push({ type: 'builtin', value: word });
        } else {
          tokens.push({ type: 'plain', value: word });
        }
        i += word.length;
        continue;
      }
    }

    // Operators
    if (/[=+\-*/%<>!&|^~]/.test(ch)) {
      const match = line.slice(i).match(/^[=+\-*/%<>!&|^~]+/);
      if (match) {
        tokens.push({ type: 'operator', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Punctuation
    if (/[(){}[\],.;:]/.test(ch)) {
      tokens.push({ type: 'punctuation', value: ch });
      i++;
      continue;
    }

    // Whitespace or anything else
    const wsMatch = line.slice(i).match(/^\s+/);
    if (wsMatch) {
      tokens.push({ type: 'plain', value: wsMatch[0] });
      i += wsMatch[0].length;
      continue;
    }

    tokens.push({ type: 'plain', value: ch });
    i++;
  }

  return tokens;
}

export const DARK_TOKEN_CLASSES: Record<TokenType, string> = {
  plain: 'text-slate-100',
  keyword: 'text-violet-300 font-medium',
  builtin: 'text-sky-300',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  comment: 'text-slate-400 italic',
  operator: 'text-indigo-300',
  punctuation: 'text-slate-300',
};

export const LIGHT_TOKEN_CLASSES: Record<TokenType, string> = {
  plain: 'text-slate-800',
  keyword: 'text-violet-700 font-medium',
  builtin: 'text-blue-700',
  string: 'text-emerald-700',
  number: 'text-amber-700',
  comment: 'text-slate-400 italic',
  operator: 'text-indigo-600',
  punctuation: 'text-slate-500',
};
