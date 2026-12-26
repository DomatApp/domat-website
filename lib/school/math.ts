/**
 * Rozpoznaje w zwykłym tekście ułamki (`3/4`) i potęgi (`2^5`).
 *
 * Te same reguły co w aplikacji (DoMat, lib/models/math_notation.dart), bez części dotyczącej pisania odpowiedzi:
 * czego nie da się odczytać jednoznacznie, to zostaje zwykłym tekstem.
 */
export type MathNode =
  | { kind: "chars"; text: string }
  | { kind: "row"; children: MathNode[] }
  | { kind: "fraction"; numerator: MathNode; denominator: MathNode }
  | { kind: "power"; base: MathNode; exponent: MathNode; fromCaret: boolean }
  | { kind: "group"; content: MathNode };

export interface MathSegment {
  source: string;
  math?: MathNode;
}

const pattern = (source: string) => new RegExp(source, "uy");

const WORD = pattern("\\p{L}+");
const SKIPPED = pattern("[\\p{L}\\d]+(?:[/^,.]?[\\p{L}\\d]+)*");
const TWO_LETTERS = pattern("\\p{L}{2}");
// Spacja oddziela tysiące tylko wtedy, gdy nie może to być liczba mieszana, np. „2 125/1000”.
const NUMBER = pattern("\\d{1,3}(?:(?:[\\u00a0\\u202f]\\d{3}| 0\\d{2})(?!\\d))+(?:,\\d+)?|\\d+(?:[.,]\\d+)?");
const MIXED_WHOLE = pattern("(\\d+) (?=\\d)");
const EXPONENT = pattern("[-−–]?(?:\\d+(?:,\\d+)?|[a-zA-Z](?!\\p{L}{2}))");
const VARIABLES = /^[a-zA-Zπ]{1,3}$/;
const GROUP_FILLER = /[ \u00a0\u202f+\-−–·×*:=≠<>≤≥,;.…]/;
const UNIT_ABOVE = /(?:km|m|dm|cm|mm|kg|dag|g|t|l|ml)$/;
const UNIT_BELOW = /^(?:h|s|min|kg|dag|g|l|ml|m|dm|cm|mm)[²³]?$/;
const LETTER = new RegExp("\\p{L}", "u");

export function isFormatted(node: MathNode): boolean {
  switch (node.kind) {
    case "chars":
      return false;
    case "row":
      return node.children.some(isFormatted);
    case "fraction":
      return true;
    case "power":
      return node.fromCaret || isFormatted(node.base);
    case "group":
      return isFormatted(node.content);
  }
}

export function parseMath(source: string): MathSegment[] {
  return new Parser(source).parse();
}

class Parser {
  private pos = 0;

  constructor(private readonly source: string) {}

  private get atEnd() {
    return this.pos >= this.source.length;
  }

  private match(expression: RegExp, at = this.pos) {
    expression.lastIndex = at;
    return expression.exec(this.source);
  }

  private isLetter(index: number) {
    return index >= 0 && index < this.source.length && LETTER.test(this.source[index]);
  }

  private isDigit(index: number) {
    return index >= 0 && index < this.source.length && /\d/.test(this.source[index]);
  }

  parse(): MathSegment[] {
    const segments: MathSegment[] = [];
    let plain = "";
    while (!this.atEnd) {
      const start = this.pos;
      const node = this.cluster();
      if (node && isFormatted(node)) {
        if (plain) segments.push({ source: plain });
        plain = "";
        segments.push({ source: this.source.slice(start, this.pos), math: node });
        continue;
      }
      // Pomija całe słowo, liczbę albo zapis z „/”, żeby nie zacząć w ich środku.
      if (!node) this.pos = start + (this.match(SKIPPED, start)?.[0].length ?? 1);
      plain += this.source.slice(start, this.pos);
    }
    if (plain) segments.push({ source: plain });
    return segments;
  }

  /** Fragment, którego nie wolno złamać na dwie linie: znak, całości i ułamek albo iloczyn bez odstępów. */
  private cluster(): MathNode | null {
    const start = this.pos;
    const parts: MathNode[] = [];
    if ("-−–".includes(this.source[this.pos]) && this.isUnarySign(this.pos)) {
      parts.push({ kind: "chars", text: this.source[this.pos] });
      this.pos++;
    }

    const whole = this.match(MIXED_WHOLE);
    if (whole && this.match(NUMBER)?.[0].length === whole[0].length - 1) {
      const afterSign = this.pos;
      this.pos += whole[0].length;
      const fraction = this.term();
      if (fraction?.kind === "fraction" && fraction.numerator.kind === "chars" && /^\d+$/.test(fraction.numerator.text)) {
        return { kind: "row", children: [...parts, { kind: "chars", text: `${whole[1]}\u2009` }, fraction] };
      }
      this.pos = afterSign;
    }

    const term = this.term();
    if (!term) {
      this.pos = start;
      return null;
    }
    return parts.length === 0 ? term : { kind: "row", children: [...parts, term] };
  }

  private isUnarySign(index: number) {
    if (!this.source[index + 1]?.trim()) return false;
    return index === 0 || /[\s(=:·×*]/.test(this.source[index - 1]);
  }

  /** Iloczyn bez odstępów (`2x^3`, `a√3`), ewentualnie nad kreską ułamkową. */
  private term(): MathNode | null {
    const start = this.pos;
    const product = this.product();
    if (!product) return null;
    const productEnd = this.pos;
    if (this.source[this.pos] !== "/") {
      if (this.isLetter(this.pos)) {
        this.pos = start;
        return null;
      }
      return product;
    }

    this.pos++;
    const denominatorStart = this.pos;
    const denominator = this.factor();
    // „i/lub” to słowa, „1/2a” można czytać na dwa sposoby, a „1/2/3” to często data.
    if (
      !denominator ||
      this.match(TWO_LETTERS, denominatorStart) ||
      this.isLetter(this.pos) ||
      this.isDigit(this.pos) ||
      (!this.atEnd && "/√(^".includes(this.source[this.pos])) ||
      (UNIT_ABOVE.test(this.source.slice(start, productEnd)) &&
        UNIT_BELOW.test(this.source.slice(denominatorStart, this.pos)))
    ) {
      this.pos = start;
      return null;
    }
    return { kind: "fraction", numerator: withoutParens(product), denominator: withoutParens(denominator) };
  }

  private product(): MathNode | null {
    const factors: MathNode[] = [];
    for (let factor = this.factor(); factor; factor = this.factor()) factors.push(factor);
    if (factors.length === 0) return null;
    return factors.length === 1 ? factors[0] : { kind: "row", children: factors };
  }

  /** Liczba, zmienna, nawias albo pierwiastek razem z wykładnikiem. */
  private factor(): MathNode | null {
    if (this.atEnd) return null;
    const start = this.pos;
    if (this.source[start] === "√") {
      this.pos++;
      const radicand = this.factor();
      if (!radicand) {
        this.pos = start;
        return null;
      }
      return { kind: "row", children: [{ kind: "chars", text: "√" }, radicand] };
    }

    let base: MathNode | null = null;
    if (this.source[start] === "(") {
      base = this.group();
    } else if (this.isDigit(start)) {
      const text = this.match(NUMBER)![0];
      this.pos += text.length;
      base = { kind: "chars", text };
    } else {
      const word = this.match(WORD)?.[0];
      if (word && VARIABLES.test(word)) {
        this.pos += word.length;
        base = { kind: "chars", text: word };
      }
    }
    return base && this.withExponent(base);
  }

  private withExponent(base: MathNode): MathNode {
    const sign = this.source[this.pos];
    if (sign === "²" || sign === "³") {
      this.pos++;
      return { kind: "power", base, exponent: { kind: "chars", text: sign === "²" ? "2" : "3" }, fromCaret: false };
    }
    if (sign !== "^") return base;

    const caret = this.pos;
    this.pos++;
    let exponent: MathNode | null = null;
    if (this.source[this.pos] === "(") {
      const group = this.group();
      if (group) exponent = withoutParens(group);
    } else {
      const text = this.match(EXPONENT)?.[0];
      if (text) {
        this.pos += text.length;
        exponent = { kind: "chars", text };
      }
    }
    if (!exponent || this.source[this.pos] === "^") {
      this.pos = caret;
      return base;
    }
    // W „ab^2” wykładnik dotyczy tylko ostatniej litery.
    if (base.kind === "chars" && base.text.length > 1 && LETTER.test(base.text)) {
      return {
        kind: "row",
        children: [
          { kind: "chars", text: base.text.slice(0, -1) },
          { kind: "power", base: { kind: "chars", text: base.text.slice(-1) }, exponent, fromCaret: true },
        ],
      };
    }
    return { kind: "power", base, exponent, fromCaret: true };
  }

  /** Nawias z samym zapisem matematycznym; zwykłe wtrącenie zostaje tekstem. */
  private group(): MathNode | null {
    const start = this.pos;
    this.pos++;
    const children: MathNode[] = [];
    while (!this.atEnd && this.source[this.pos] !== ")") {
      const node = this.cluster();
      if (node) {
        children.push(node);
      } else if (GROUP_FILLER.test(this.source[this.pos])) {
        children.push({ kind: "chars", text: this.source[this.pos] });
        this.pos++;
      } else {
        break;
      }
    }
    if (this.source[this.pos] !== ")" || children.length === 0 || this.pos - start > 40) {
      this.pos = start;
      return null;
    }
    this.pos++;
    return { kind: "group", content: children.length === 1 ? children[0] : { kind: "row", children } };
  }
}

const withoutParens = (node: MathNode) => (node.kind === "group" ? node.content : node);
