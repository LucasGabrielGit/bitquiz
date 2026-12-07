import type {
  OptionId,
  QuestionOptionRecord,
  VariablesSchema,
} from "@/db/schema";

const OPTION_SLOTS: OptionId[] = ["a", "b", "c", "d"];

/**
 * Generates concrete values from a question's variablesSchema.
 */
export function resolveVariables(
  schema: VariablesSchema | null | undefined
): Record<string, string | number> {
  if (!schema) return {};

  const resolved: Record<string, string | number> = {};

  for (const [key, spec] of Object.entries(schema)) {
    if (spec.type === "int") {
      const step = spec.step && spec.step > 0 ? spec.step : 1;
      const count = Math.floor((spec.max - spec.min) / step) + 1;
      const index = Math.floor(Math.random() * Math.max(1, count));
      resolved[key] = spec.min + index * step;
    } else if (spec.type === "choice" && spec.values.length > 0) {
      const index = Math.floor(Math.random() * spec.values.length);
      resolved[key] = spec.values[index];
    }
  }

  return resolved;
}

/**
 * Safe arithmetic evaluator for simple numeric expressions inside {{ ... }}
 * Supports +, -, *, /, parentheses, numeric literals, max(a,b), min(a,b), and variable names.
 * Does NOT use eval() or new Function().
 */
function evaluateSafeExpression(
  rawExpr: string,
  vars: Record<string, string | number>
): string {
  const expr = rawExpr.trim();

  // Direct variable lookup first (handles string values cleanly)
  if (Object.prototype.hasOwnProperty.call(vars, expr)) {
    return String(vars[expr]);
  }

  // Handle simple max(a, b) or min(a, b)
  const fnMatch = expr.match(/^(max|min)\(([^,]+),([^)]+)\)$/);
  if (fnMatch) {
    const [, fn, leftRaw, rightRaw] = fnMatch;
    const left = Number(evaluateSafeExpression(leftRaw, vars));
    const right = Number(evaluateSafeExpression(rightRaw, vars));
    if (!Number.isNaN(left) && !Number.isNaN(right)) {
      return String(fn === "max" ? Math.max(left, right) : Math.min(left, right));
    }
  }

  // Tokenize numbers, identifiers, operators, and parens
  const tokens: string[] = [];
  const regex = /\s*([A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[+\-*/()])\s*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(expr)) !== null) {
    if (match.index !== lastIndex) {
      // Unrecognized characters; keep raw placeholder
      return `{{${rawExpr}}}`;
    }
    tokens.push(match[1]);
    lastIndex = regex.lastIndex;
  }

  if (lastIndex !== expr.length || tokens.length === 0) {
    return `{{${rawExpr}}}`;
  }

  let pos = 0;

  function parseExpression(): number {
    let left = parseTerm();
    while (tokens[pos] === "+" || tokens[pos] === "-") {
      const op = tokens[pos++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (tokens[pos] === "*" || tokens[pos] === "/") {
      const op = tokens[pos++];
      const right = parseFactor();
      left = op === "*" ? left * right : right === 0 ? NaN : left / right;
    }
    return left;
  }

  function parseFactor(): number {
    const token = tokens[pos];
    if (token === "(") {
      pos++;
      const val = parseExpression();
      if (tokens[pos] === ")") pos++;
      return val;
    }
    if (token === "-") {
      pos++;
      return -parseFactor();
    }
    pos++;
    if (token !== undefined && Object.prototype.hasOwnProperty.call(vars, token)) {
      return Number(vars[token]);
    }
    return Number(token);
  }

  const result = parseExpression();
  if (pos !== tokens.length || Number.isNaN(result)) {
    return `{{${rawExpr}}}`;
  }

  return String(result);
}

/**
 * Interpolates {{var}} and simple arithmetic placeholders like {{width + pad * 2}}.
 */
export function renderTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  if (!template.includes("{{")) return template;
  return template.replace(/\{\{([^}]+)\}\}/g, (_match, inner: string) =>
    evaluateSafeExpression(inner, vars)
  );
}

/**
 * Fisher-Yates shuffles the 4 options and remaps IDs to a/b/c/d,
 * returning the updated correctOptionId for this specific match session.
 */
export function shuffleOptions(
  options: QuestionOptionRecord[],
  correctOptionId: OptionId
): { options: QuestionOptionRecord[]; correctOptionId: OptionId } {
  const tagged = options.map((opt) => ({
    label: opt.label,
    isCorrect: opt.id === correctOptionId,
  }));

  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = tmp;
  }

  let newCorrectId: OptionId = "a";
  const shuffled: QuestionOptionRecord[] = tagged.map((item, idx) => {
    const slot = OPTION_SLOTS[idx] ?? "a";
    if (item.isCorrect) {
      newCorrectId = slot;
    }
    return {
      id: slot,
      label: item.label,
    };
  });

  return {
    options: shuffled,
    correctOptionId: newCorrectId,
  };
}
