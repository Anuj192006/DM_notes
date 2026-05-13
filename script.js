const contentRoot = document.getElementById("content");
const unitNav = document.getElementById("unitNav");
const currentUnitLabel = document.getElementById("currentUnitLabel");
const searchInput = document.getElementById("searchInput");
const clearSearchButton = document.getElementById("clearSearch");
const searchResults = document.getElementById("searchResults");
const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const backToTopButton = document.getElementById("backToTop");

const STORAGE_KEYS = {
  theme: "dm-dashboard-theme",
  unit: "dm-dashboard-unit",
};

const escapeHTML = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const stripHTML = (html) => {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent.replace(/\s+/g, " ").trim();
};

const paragraphs = (items) => items.map((item) => `<p>${item}</p>`).join("");

const listHTML = (items, ordered = false) => {
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${items.map((item) => `<li>${item}</li>`).join("")}</${tag}>`;
};

const callout = (kind, title, body) => `
  <div class="callout ${kind}">
    <div class="callout-title">${title}</div>
    ${typeof body === "string" ? `<p>${body}</p>` : body}
  </div>
`;

const definitionGrid = (items) => `
  <div class="definition-grid">
    ${items
      .map(
        (item) => `
          <div class="definition-card">
            <h5>${item.term}</h5>
            <p>${item.meaning}</p>
            ${
              item.example
                ? `<div class="definition-example"><strong>Example:</strong> <span class="muted">${item.example}</span></div>`
                : ""
            }
          </div>
        `
      )
      .join("")}
  </div>
`;

const formulaGrid = (items) => `
  <div class="formula-grid">
    ${items
      .map(
        (item) => `
          <div class="formula-card">
            <div class="copy-shell">
              <div class="copy-shell-header">
                <div>
                  <h5>${item.title}</h5>
                  <div class="formula-line">${item.formula}</div>
                </div>
                <button class="copy-button" type="button" data-copy="${escapeHTML(stripHTML(item.formula))}">
                  Copy
                </button>
              </div>
            </div>
            <p><strong>Symbols:</strong> ${item.symbols}</p>
            <p><strong>When to use:</strong> ${item.when}</p>
            <div class="formula-note"><strong>Common mistake:</strong> <span class="muted">${item.mistake}</span></div>
          </div>
        `
      )
      .join("")}
  </div>
`;

const exampleGrid = (items) => `
  <div class="example-grid">
    ${items
      .map(
        (item) => `
          <div class="example-card">
            <h5>${item.title}</h5>
            <ol>${item.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
            ${item.result ? `<div class="practice-answer"><strong>Final answer:</strong> <span class="muted">${item.result}</span></div>` : ""}
          </div>
        `
      )
      .join("")}
  </div>
`;

const practiceGrid = (items) => `
  <div class="practice-grid">
    ${items
      .map(
        (item) => `
          <div class="practice-card">
            <div class="practice-pattern">DPP Pattern: ${item.pattern}</div>
            <h5>${item.title}</h5>
            <p>${item.question}</p>
            <div class="practice-hint"><strong>How to start:</strong> <span class="muted">${item.start}</span></div>
            <div class="practice-answer"><strong>Answer path:</strong> <span class="muted">${item.answer}</span></div>
          </div>
        `
      )
      .join("")}
  </div>
`;

const templateGrid = (items) => `
  <div class="template-grid">
    ${items
      .map(
        (item) => `
          <div class="template-card">
            <h5>${item.title}</h5>
            <p>${item.when}</p>
            <ol>${item.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
            ${item.note ? `<div class="template-use"><strong>Exam note:</strong> <span class="muted">${item.note}</span></div>` : ""}
          </div>
        `
      )
      .join("")}
  </div>
`;

const codeGrid = (items) => `
  <div class="code-grid">
    ${items
      .map(
        (item) => `
          <div class="code-card">
            <h5>${item.title}</h5>
            <p>${item.note}</p>
            <div class="copy-shell">
              <div class="copy-shell-header">
                <span class="muted">${item.language || "Python"}</span>
                <button class="copy-button" type="button" data-copy="${escapeHTML(item.code)}">Copy Code</button>
              </div>
              <pre><code>${escapeHTML(item.code)}</code></pre>
            </div>
          </div>
        `
      )
      .join("")}
  </div>
`;

const mistakeGrid = (items) => `
  <div class="mistake-grid">
    ${items
      .map(
        (item) => `
          <div class="mistake-card">
            <h5>${item.title}</h5>
            ${listHTML(item.points)}
          </div>
        `
      )
      .join("")}
  </div>
`;

const examAnswerBox = (lines) => `
  <div class="exam-answer-box">
    <div class="callout-title">How to write this in exam</div>
    <ol>${lines.map((line) => `<li>${line}</li>`).join("")}</ol>
  </div>
`;

const mcqGrid = (items) => `
  <div class="mcq-grid">
    ${items
      .map(
        (item, index) => `
          <div class="mcq-card">
            <h4>Q${index + 1}. ${item.question}</h4>
            ${listHTML(item.options)}
            <p class="answer-line">Correct answer: ${item.answer}</p>
            <p>${item.explanation}</p>
            <p class="trap-line">Common trap: ${item.trap}</p>
          </div>
        `
      )
      .join("")}
  </div>
`;

const revisionGrid = (items) => `
  <div class="revision-grid">
    ${items
      .map(
        (item) => `
          <div class="revision-card">
            <h5>${item.title}</h5>
            ${listHTML(item.points)}
          </div>
        `
      )
      .join("")}
  </div>
`;

const renderSectionBlock = (index, title, content, open = false) => `
  <details class="section-block" ${open ? "open" : ""}>
    <summary>
      <span class="section-title">
        <span class="section-index">${index}</span>
        <span>${title}</span>
      </span>
      <span class="summary-chevron">Expand</span>
    </summary>
    <div class="section-content">
      ${content}
    </div>
  </details>
`;

const truthTableCode = String.raw`import itertools
import re

def implies(p, q):
    return (not p) or q

def iff(p, q):
    return p == q

def xor(p, q):
    return p ^ q

def variables_in(expression):
    names = set(re.findall(r"\b[A-Z][A-Za-z0-9_]*\b", expression))
    blocked = {"True", "False"}
    return sorted(name for name in names if name not in blocked)

def evaluate(expression, values):
    safe_env = {
        "__builtins__": {},
        "implies": implies,
        "iff": iff,
        "xor": xor,
        "True": True,
        "False": False,
    }
    safe_env.update(values)
    return bool(eval(expression, safe_env, {}))

def truth_table(expression):
    vars_ = variables_in(expression)
    print("Variables:", vars_)
    header = " | ".join(vars_ + [expression])
    print(header)
    print("-" * len(header))
    for bits in itertools.product([False, True], repeat=len(vars_)):
        values = dict(zip(vars_, bits))
        result = evaluate(expression, values)
        row = " | ".join(["T" if values[v] else "F" for v in vars_] + ["T" if result else "F"])
        print(row)

if __name__ == "__main__":
    expr = "iff(implies(P, Q), (not P) or Q)"
    truth_table(expr)`;

const satCode = String.raw`import itertools
import re

def variables_in(expression):
    names = set(re.findall(r"\b[A-Z][A-Za-z0-9_]*\b", expression))
    return sorted(name for name in names if name not in {"True", "False"})

def implies(p, q):
    return (not p) or q

def iff(p, q):
    return p == q

def xor(p, q):
    return p ^ q

def evaluate(expression, values):
    safe_env = {
        "__builtins__": {},
        "implies": implies,
        "iff": iff,
        "xor": xor,
        "True": True,
        "False": False,
    }
    safe_env.update(values)
    return bool(eval(expression, safe_env, {}))

def satisfiable_assignments(expression):
    vars_ = variables_in(expression)
    answers = []
    for bits in itertools.product([False, True], repeat=len(vars_)):
        values = dict(zip(vars_, bits))
        if evaluate(expression, values):
            answers.append(values)
    return vars_, answers

if __name__ == "__main__":
    expr = "(P or (not Q)) and ((not P) or Q) and ((not P) or (not Q))"
    vars_, answers = satisfiable_assignments(expr)
    if answers:
        print("Satisfiable. Sample assignments:")
        for assignment in answers:
            print(assignment)
    else:
        print("Unsatisfiable")`;

const kmapCode = String.raw`def gray_order(bits):
    if bits == 1:
        return ["0", "1"]
    smaller = gray_order(bits - 1)
    return ["0" + x for x in smaller] + ["1" + x for x in reversed(smaller)]

def show_kmap(num_vars, minterms):
    if num_vars == 2:
        rows = gray_order(1)
        cols = gray_order(1)
        labels = ("x", "y")
    elif num_vars == 3:
        rows = gray_order(1)
        cols = gray_order(2)
        labels = ("x", "yz")
    else:
        raise ValueError("Use 2 or 3 variables for this helper.")

    print(f"K-map for {num_vars} variables")
    print(f"Rows: {labels[0]}, Columns: {labels[1]}")
    print("    " + "  ".join(cols))
    for r in rows:
        values = []
        for c in cols:
            bits = r + c
            index = int(bits, 2)
            values.append("1" if index in minterms else "0")
        print(f"{r} | " + "  ".join(values))

if __name__ == "__main__":
    show_kmap(3, [1, 3, 5, 7])`;

const perfectNumberCode = String.raw`def divisors_below(n):
    return [k for k in range(1, n) if n % k == 0]

def perfect_numbers(limit_count):
    found = []
    candidate = 2
    while len(found) < limit_count:
        divisors = divisors_below(candidate)
        if sum(divisors) == candidate:
            found.append((candidate, divisors))
        candidate += 1
    return found

if __name__ == "__main__":
    for number, divisors in perfect_numbers(4):
        print(f"{number} -> divisors: {divisors}")`;

const sumProductCode = String.raw`import math

sum_a = sum(i * i for i in range(1, 7))
sum_b = sum(i * (2 ** i) for i in range(1, 7))
prod_c = math.prod(i * (2 ** i) for i in range(1, 7))
prod_d = math.prod((i + 1) for i in range(1, 7))

print("Sum i^2:", sum_a)
print("Sum i*2^i:", sum_b)
print("Product i*2^i:", prod_c)
print("Product (i+1):", prod_d)`;

const recurrenceCode = String.raw`from functools import lru_cache

@lru_cache(maxsize=None)
def linear_recurrence(n):
    if n == 0:
        return 1
    if n == 1:
        return 2
    return 5 * linear_recurrence(n - 1) - 6 * linear_recurrence(n - 2)

def divide_and_conquer(n):
    if n == 1:
        return 7
    return 5 * divide_and_conquer(n // 2) + 3

if __name__ == "__main__":
    for n in range(8):
        print(f"T({n}) =", linear_recurrence(n))
    print("f(16) =", divide_and_conquer(16))`;

const graphCode = String.raw`from collections import deque

def build_graph(edges):
    graph = {}
    for u, v in edges:
        graph.setdefault(u, []).append(v)
        graph.setdefault(v, []).append(u)
    return graph

def has_path(graph, start, target):
    queue = deque([start])
    seen = {start}
    while queue:
        node = queue.popleft()
        if node == target:
            return True
        for nxt in graph.get(node, []):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return False

def euler_path_possible(graph):
    odd = sum(1 for node in graph if len(graph[node]) % 2 == 1)
    return odd in {0, 2}

if __name__ == "__main__":
    edges = [("A", "B"), ("B", "C"), ("C", "D"), ("D", "A"), ("A", "C")]
    G = build_graph(edges)
    print("Adjacency list:", G)
    print("Path from A to D:", has_path(G, "A", "D"))
    print("Euler path possible:", euler_path_possible(G))`;

const modularCode = String.raw`from math import gcd

def mod_inverse(a, n):
    for x in range(1, n):
        if (a * x) % n == 1:
            return x
    return None

def element_order(a, n):
    if gcd(a, n) != 1:
        return None
    value = 1
    for k in range(1, n + 1):
        value = (value * a) % n
        if value == 1:
            return k
    return None

def additive_order(a, n):
    value = 0
    for k in range(1, n + 1):
        value = (value + a) % n
        if value == 0:
            return k
    return None

if __name__ == "__main__":
    print("Inverse of 5 mod 11:", mod_inverse(5, 11))
    print("Order of 2 in Z_13^*:", element_order(2, 13))
    print("Order of 21 in Z_30 under addition:", additive_order(21, 30))`;

const diffieHellmanCode = String.raw`def public_key(g, private_key, p):
    return pow(g, private_key, p)

def shared_key(received_public, private_key, p):
    return pow(received_public, private_key, p)

if __name__ == "__main__":
    p = 13
    g = 2
    alice_private = 4
    bob_private = 3

    alice_public = public_key(g, alice_private, p)
    bob_public = public_key(g, bob_private, p)

    alice_shared = shared_key(bob_public, alice_private, p)
    bob_shared = shared_key(alice_public, bob_private, p)

    print("Alice public key:", alice_public)
    print("Bob public key:", bob_public)
    print("Alice shared key:", alice_shared)
    print("Bob shared key:", bob_shared)`;

const units = [];

units.push({
  id: "logic",
  title: "Logic and Applications",
  subtitle: "Truth tables, quantifiers, Boolean algebra, SAT, and search-style reasoning.",
  overview:
    "The PDF reference starts with truth tables, Boolean expansions, K-maps, CNF and DNF conversion, Sudoku as SAT, search queries, and quantified modeling. This unit is built around those exact exam patterns.",
  focus: ["Truth tables", "CNF and DNF", "Quantifiers", "K-map simplification", "SAT modeling"],
  summary: [
    {
      title: "How to study this unit",
      text: "First learn what a statement means, then learn the symbol rules, then solve questions by table or translation. Logic becomes easy when you stop trying to memorize blindly and instead track truth values carefully.",
    },
    {
      title: "Most asked patterns",
      text: "Implication truth tables, negation of quantified statements, conversion to SOP or POS, K-map grouping, and satisfiability decisions are the core patterns from the DPP sheets.",
    },
    {
      title: "Writing goal in exam",
      text: "Always define the symbol, write the truth condition, and then show the step that justifies the answer. In logic, missing one symbol explanation can cost clarity marks.",
    },
  ],
  subtopics: [
    {
      id: "propositional-logic",
      title: "1.1 Propositional Logic",
      importance: "Important for Exam",
      intro:
        "This subtopic is the base layer of the whole course. If you can read compound statements correctly, the rest of logic, proofs, and Boolean algebra becomes much more manageable.",
      intuition: paragraphs([
        "A proposition is just a sentence that can be definitely called true or false. Think of it like a switch: on means true, off means false. The moment a sentence is vague, incomplete, or depends on an unknown variable without context, it stops being a proposition.",
        "Compound propositions are built by connecting simple statements. For example, if <code>p</code> means 'it is raining' and <code>q</code> means 'I carry an umbrella', then <code>p and q</code> describes a combined situation.",
        "The reason truth tables matter is that they remove guessing. Instead of relying on natural language, you systematically check all possible truth combinations and see exactly when the whole statement becomes true or false.",
      ]),
      definitions: definitionGrid([
        { term: "Proposition", meaning: "A declarative statement that is either true or false, but not both.", example: "'7 is prime' is a proposition; 'x + 2 = 5' is not, unless x is fixed." },
        { term: "Truth value", meaning: "The status of a proposition: true or false.", example: "The truth value of '2 is odd' is false." },
        { term: "Negation", meaning: "The opposite of a statement.", example: "If p is 'today is Monday', then not p means 'today is not Monday'." },
        { term: "Conjunction", meaning: "A statement of the form p and q; it is true only when both parts are true.", example: "Both conditions must hold together." },
        { term: "Disjunction", meaning: "A statement of the form p or q; it is false only when both parts are false.", example: "In mathematics, 'or' is inclusive unless stated otherwise." },
        { term: "Tautology", meaning: "A compound proposition that is true for every possible truth assignment.", example: "<code>p or not p</code> is always true." },
        { term: "Contradiction", meaning: "A compound proposition that is false for every possible truth assignment.", example: "<code>p and not p</code> is always false." },
        { term: "Satisfiable", meaning: "A proposition that becomes true for at least one assignment.", example: "<code>p and q</code> is satisfiable because it is true when both are true." },
      ]),
      theory:
        paragraphs([
          "The main connectives are negation, conjunction, disjunction, implication, and biconditional. Each has a precise truth rule, and exam questions often test whether you know the rule or are relying on informal English.",
          "Implication is the most misunderstood connective. The statement <code>p implies q</code> is false only in one case: when <code>p</code> is true and <code>q</code> is false. In every other case it is true. This feels strange at first, but it is exactly what makes implication useful in mathematics.",
          "Two propositions are logically equivalent if they have identical truth values in every row of the truth table. Logical equivalence allows you to simplify expressions, convert them to CNF or DNF, and prove properties of circuits.",
        ]) +
        callout(
          "success",
          "Why equivalence matters",
          "When you replace one proposition with an equivalent one, you do not change its meaning. This is the algebraic engine behind simplification and formal proof."
        ) +
        paragraphs([
          "Operator precedence matters. Unless brackets say otherwise, negation is applied first, then conjunction, then disjunction, then implication, and finally biconditional. A large number of logic mistakes are just bracket mistakes.",
        ]),
      formulas: formulaGrid([
        {
          title: "Implication",
          formula: "p &rarr; q &equiv; &not;p &or; q",
          symbols: "<code>p</code> and <code>q</code> are propositions; <code>&not;</code> means not; <code>&or;</code> means inclusive or.",
          when: "Use this when converting implications into a form suitable for truth tables, CNF, or DNF.",
          mistake: "Do not confuse <code>p &rarr; q</code> with <code>q &rarr; p</code>. Converse is a different statement.",
        },
        {
          title: "Biconditional",
          formula: "p &harr; q &equiv; (p &rarr; q) &and; (q &rarr; p)",
          symbols: "<code>&harr;</code> means 'if and only if'.",
          when: "Use it when two conditions must have the same truth value.",
          mistake: "Students often check only one direction and forget the reverse implication.",
        },
        {
          title: "De Morgan's laws",
          formula: "&not;(p &and; q) &equiv; (&not;p) &or; (&not;q), &nbsp;&nbsp; &not;(p &or; q) &equiv; (&not;p) &and; (&not;q)",
          symbols: "The outer negation enters the bracket, flips each statement, and swaps and/or.",
          when: "Use while negating compound propositions or preparing CNF and DNF forms.",
          mistake: "Negating both symbols but not swapping <code>and</code> and <code>or</code> gives the wrong result.",
        },
        {
          title: "Tautology check",
          formula: "If every row in the truth table is true, the proposition is a tautology.",
          symbols: "You test all possible assignments to the variables.",
          when: "Use when the question asks whether a formula is valid for all cases.",
          mistake: "One true row does not make a tautology; it only proves satisfiable.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Truth table idea for implication",
          steps: [
            "Take <code>p &rarr; q</code>. There are four rows: TT, TF, FT, FF.",
            "In the row <code>p = T</code> and <code>q = F</code>, the promise 'if p then q' fails, so the value is false.",
            "In the row <code>p = F</code>, the implication is counted true because the statement made no false promise.",
            "So the final column is T, F, T, T.",
          ],
          result: "This is the single most important truth pattern in propositional logic.",
        },
        {
          title: "Check whether ((p -> q) or (q -> p)) is always true",
          steps: [
            "Rewrite each implication: <code>(not p or q) or (not q or p)</code>.",
            "Rearrange as <code>(p or not p) or (q or not q)</code>.",
            "Each bracket is a tautology, so the whole statement is always true.",
            "Therefore the proposition is a tautology without even drawing the full table.",
          ],
          result: "Answer: tautology.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 1 and 5",
          title: "Convert to DNF",
          question: "Convert <code>not(p and q) -> r</code> into DNF.",
          start: "Replace implication first, then use De Morgan's law, then distribute carefully.",
          answer: "<code>(p and q) or r</code> is one neat DNF form because <code>not(not(p and q)) or r</code> simplifies to <code>(p and q) or r</code>.",
        },
        {
          pattern: "DPP Boolean search query style",
          title: "Search engine logic",
          question: "Give a sentence returned by query <code>(computer or algorithm) and java</code> but not by <code>java and program and not computer</code>.",
          start: "Make sure the sentence contains <code>java</code> and one of the two words <code>computer</code> or <code>algorithm</code>.",
          answer: "A valid answer is: 'Java algorithm design for computer science students.' It satisfies query B but fails A because it contains <code>computer</code>.",
        },
        {
          pattern: "DPP SAT warm-up",
          title: "Satisfiable or not",
          question: "Determine whether <code>(p or not q) and (not p or q) and (not p or not q)</code> is satisfiable.",
          start: "Try rows systematically or rewrite as constraints on <code>p</code> and <code>q</code>.",
          answer: "Yes. Put <code>p = F</code>, <code>q = F</code>. Then all three clauses become true, so the formula is satisfiable.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A proposition is a declarative statement having exactly one truth value, namely true or false.",
        "Compound propositions are formed using connectives such as negation, conjunction, disjunction, implication, and biconditional.",
        "A truth table lists all possible truth assignments of the component propositions.",
        "It is used to determine the truth value of the compound proposition in every case.",
        "A proposition is called a tautology if its final column is always true, and a contradiction if its final column is always false.",
        "A proposition is satisfiable if it is true for at least one assignment of truth values.",
      ]),
      extras:
        callout(
          "exam",
          "Important for Exam",
          "Implication, tautology versus satisfiable, De Morgan's laws, and logical equivalence are repeatedly used again in proofs, SAT, and Boolean algebra."
        ) +
        callout(
          "trap",
          "MCQ Trap",
          "Many students mark <code>p -> q</code> false when <code>p</code> is false. That is incorrect. Implication is false only in the row <code>T -> F</code>."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students mix up inverse, converse, and contrapositive. For <code>p -> q</code>, the converse is <code>q -> p</code>, the inverse is <code>not p -> not q</code>, and the contrapositive is <code>not q -> not p</code>."
        ) +
        codeGrid([
          {
            title: "Truth table generator and Boolean evaluator",
            note: "This Python program evaluates Boolean expressions using <code>and</code>, <code>or</code>, <code>not</code>, <code>implies(P, Q)</code>, <code>iff(P, Q)</code>, and <code>xor(P, Q)</code>.",
            code: truthTableCode,
          },
        ]),
    },
    {
      id: "predicate-logic",
      title: "1.2 Predicate Logic and Quantifiers",
      importance: "Important for Exam",
      intro:
        "Predicate logic lets us talk about objects, not just complete statements. It is how we translate sentences like 'every student solved some problem' into mathematics.",
      intuition: paragraphs([
        "A proposition has no blanks. A predicate is like a sentence with a blank space in it. For example, <code>P(x): x is even</code> is not true or false until you specify the value of <code>x</code> or quantify over all possible values.",
        "Quantifiers tell us how many objects satisfy a predicate. Universal quantifier means 'for all'; existential quantifier means 'there exists at least one'.",
        "Order matters. The statement 'for every student, there exists a book' is not the same as 'there exists a book that every student has'. Many MCQs are built exactly on this difference.",
      ]),
      definitions: definitionGrid([
        { term: "Predicate", meaning: "A statement involving variables that becomes a proposition after values are assigned or quantified.", example: "<code>P(x): x > 3</code>." },
        { term: "Domain", meaning: "The set of values from which the variable can be chosen.", example: "If the domain is integers, then <code>x</code> can be any integer." },
        { term: "Quantifier", meaning: "A symbol that tells how many objects satisfy the predicate.", example: "<code>forall x</code> and <code>exists x</code>." },
        { term: "Universal quantifier", meaning: "The statement holds for every object in the domain.", example: "<code>forall x P(x)</code>." },
        { term: "Existential quantifier", meaning: "The statement holds for at least one object in the domain.", example: "<code>exists x P(x)</code>." },
        { term: "Free variable", meaning: "A variable not bound by a quantifier.", example: "<code>P(x, y)</code> with only <code>x</code> quantified leaves <code>y</code> free." },
        { term: "Bound variable", meaning: "A variable controlled by a quantifier.", example: "The <code>x</code> in <code>forall x P(x)</code> is bound." },
        { term: "Negation of quantifier", meaning: "Negating a quantified statement flips the quantifier and negates the predicate.", example: "<code>not(forall x P(x))</code> becomes <code>exists x not P(x)</code>." },
      ]),
      theory:
        paragraphs([
          "Predicate logic is used whenever the statement depends on objects from a set. This is why it appears in proofs, Sudoku encoding, loops in programming, and formal specifications.",
          "To translate English into symbols, first choose the domain, then define the predicate, then decide whether the sentence means 'all', 'some', 'exactly one', or a nested combination.",
          "Negation must be handled carefully. The negation of 'every student passed' is not 'every student failed'. The correct negation is 'there exists a student who did not pass'.",
        ]) +
        callout(
          "success",
          "Nested quantifier idea",
          "Read nested quantifiers one layer at a time. Say the sentence out loud: 'For every x, there exists a y such that ...'. This stops most translation mistakes."
        ) +
        paragraphs([
          "Exactly once is usually written as: there exists an element with the property, and every other element with the property must equal that element. This is common in Sudoku and graph questions.",
        ]),
      formulas: formulaGrid([
        {
          title: "Universal statement",
          formula: "&forall;x P(x)",
          symbols: "<code>forall</code> means 'for all x in the domain'.",
          when: "Use when the property must hold for every object.",
          mistake: "Do not write a universal quantifier if one counterexample is allowed.",
        },
        {
          title: "Existential statement",
          formula: "&exist;x P(x)",
          symbols: "<code>exists</code> means 'there exists at least one x'.",
          when: "Use when one witness is enough.",
          mistake: "At least one does not mean exactly one.",
        },
        {
          title: "Negation rules",
          formula: "&not;(&forall;x P(x)) &equiv; &exist;x &not;P(x), &nbsp;&nbsp; &not;(&exist;x P(x)) &equiv; &forall;x &not;P(x)",
          symbols: "Negation moves inside and flips the quantifier.",
          when: "Use in proof by contradiction and in formal negation questions.",
          mistake: "Students often keep the same quantifier and only negate the predicate, which is wrong.",
        },
        {
          title: "Exactly one object",
          formula: "&exist;x(P(x) &and; &forall;y(P(y) &rarr; y = x))",
          symbols: "First show existence, then show uniqueness.",
          when: "Use for Sudoku row constraints or unique solution style statements.",
          mistake: "Showing only existence is not enough for 'exactly one'.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Negate a quantified statement correctly",
          steps: [
            "Given: <code>forall x (Student(x) -> Passed(x))</code>.",
            "Negation flips <code>forall</code> into <code>exists</code>.",
            "Negate the inside: <code>not(Student(x) -> Passed(x))</code>.",
            "Since <code>not(A -> B)</code> is <code>A and not B</code>, the result is <code>exists x (Student(x) and not Passed(x))</code>.",
          ],
          result: "Meaning: there is at least one student who did not pass.",
        },
        {
          title: "Model 'every row contains the number 1 exactly once' in a 4 x 4 Sudoku",
          steps: [
            "Let <code>P(r, c)</code> mean: cell in row <code>r</code>, column <code>c</code> contains 1.",
            "For each row <code>r</code>, say there exists a column <code>c</code> such that <code>P(r, c)</code>.",
            "Then add uniqueness: if <code>P(r, c1)</code> and <code>P(r, c2)</code>, then <code>c1 = c2</code>.",
            "So the formal pattern is <code>forall r exists c (P(r,c) and forall d (P(r,d) -> d = c))</code>.",
          ],
          result: "This is the standard exact-one pattern.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 7",
          title: "Broken clock formalization",
          question: "Formalize: a clock is broken if it always displays the same time regardless of the real time.",
          start: "Use a constant displayed time and compare all real times to it.",
          answer: "One form is: <code>exists t forall r c(r) = t</code>, where <code>c</code> maps real time to displayed time.",
        },
        {
          pattern: "DPP Page 9",
          title: "Sudoku cell condition",
          question: "Write a proposition asserting that every cell of a 9 x 9 Sudoku contains at least one number.",
          start: "Quantify over rows and columns, then use an existential quantifier over digits 1 to 9.",
          answer: "<code>forall r forall c exists d Cell(r,c,d)</code>.",
        },
        {
          pattern: "Assertion and logic translation",
          title: "Program statement translation",
          question: "Translate: 'If x + y is a list, then x * y is not a list.'",
          start: "Name the atomic statements first, then write implication.",
          answer: "If <code>L(x+y)</code> means 'x+y is a list' and <code>L(x*y)</code> means 'x*y is a list', then write <code>L(x+y) -> not L(x*y)</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A predicate is a statement involving variables that becomes true or false when values are assigned or quantified.",
        "Predicate logic uses quantifiers such as universal quantifier and existential quantifier.",
        "The statement <code>forall x P(x)</code> means that the property <code>P</code> holds for every element of the domain.",
        "The statement <code>exists x P(x)</code> means that there is at least one element of the domain for which <code>P</code> is true.",
        "The negation rules are important: <code>not(forall x P(x))</code> is equivalent to <code>exists x not P(x)</code>, and <code>not(exists x P(x))</code> is equivalent to <code>forall x not P(x)</code>.",
        "Predicate logic is used to translate mathematical and computational statements precisely.",
      ]),
      extras:
        callout(
          "exam",
          "Important for Exam",
          "Negation of quantified statements and exact-one modeling appear frequently in SAT, Sudoku, proof writing, and loop reasoning."
        ) +
        callout(
          "trap",
          "MCQ Trap",
          "The statements <code>forall x exists y P(x,y)</code> and <code>exists y forall x P(x,y)</code> are usually not equivalent. Quantifier order matters."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students forget to state the domain. Without the domain, the same symbolic sentence can mean different things."
        ),
    },
    {
      id: "boolean-algebra",
      title: "1.3 Computer Architecture Applications - Boolean Algebra",
      importance: "Important for Exam",
      intro:
        "This is where logic becomes circuit design. The PDF spends heavy attention on SOP, POS, K-map grouping, CNF and DNF conversion, and simple SAT-style encodings.",
      intuition: paragraphs([
        "A Boolean variable can take only two values: 0 or 1. You can think of 0 as false or OFF, and 1 as true or ON. That is why Boolean algebra is perfect for digital circuits.",
        "Every circuit computes a logical function. If you know the truth table, you know the circuit behavior. If you know the minterms or maxterms, you can build canonical forms like SOP and POS.",
        "K-maps are just visual truth tables arranged in Gray-code order so that neighboring cells differ in exactly one variable. This makes simplification fast and less error-prone in exams.",
      ]),
      definitions: definitionGrid([
        { term: "Boolean variable", meaning: "A variable that takes only 0 or 1.", example: "A switch can be open or closed." },
        { term: "Minterm", meaning: "A product term that corresponds to exactly one truth-table row where the function is 1.", example: "For <code>x=1, y=0</code>, the minterm is <code>x and not y</code>." },
        { term: "Maxterm", meaning: "A sum term that corresponds to exactly one row where the function is 0.", example: "It is used in product-of-sums form." },
        { term: "SOP", meaning: "Sum of products; an OR of AND terms.", example: "Canonical DNF is an SOP form." },
        { term: "POS", meaning: "Product of sums; an AND of OR terms.", example: "Canonical CNF is a POS form." },
        { term: "K-map", meaning: "A grid used to simplify Boolean expressions by grouping neighboring 1s or 0s.", example: "Pairs, quads, and octets are grouped." },
        { term: "CNF", meaning: "Conjunctive normal form; an AND of clauses where each clause is an OR of literals.", example: "Used heavily in SAT." },
        { term: "SAT", meaning: "The satisfiability problem: does there exist an assignment that makes the formula true?", example: "Sudoku can be modeled as a SAT problem." },
      ]),
      theory:
        paragraphs([
          "Boolean identities such as idempotent law, absorption law, distributive law, and De Morgan's laws let us simplify circuits algebraically.",
          "Canonical SOP is built by listing the minterms for every row where the function is 1. Canonical POS is built by listing the maxterms for every row where the function is 0. These are systematic methods, which is why they are safe under exam pressure.",
          "A K-map groups adjacent 1-cells in powers of two. Each group eliminates variables that change inside the group, leaving only the variables that stay fixed.",
        ]) +
        callout(
          "success",
          "Circuit viewpoint",
          "Simplifying a Boolean expression does not change the function. It only reduces the number of gates needed to implement the same output."
        ) +
        paragraphs([
          "SAT modeling turns a real problem into a CNF formula. For Sudoku, the variables encode facts like 'cell (r, c) contains digit d', and the clauses encode 'at least one', 'at most one', row, column, and block constraints.",
        ]),
      formulas: formulaGrid([
        {
          title: "Canonical SOP",
          formula: "F = sum of all minterms where F = 1",
          symbols: "Each minterm uses every variable exactly once, either complemented or uncomplemented.",
          when: "Use when the truth table or K-map gives 1-cells directly.",
          mistake: "Students often omit a variable from a minterm, which makes it cover too many rows.",
        },
        {
          title: "Canonical POS",
          formula: "F = product of all maxterms where F = 0",
          symbols: "Each maxterm is an OR clause built from a 0-row.",
          when: "Use when the question asks for CNF or product-of-sums form.",
          mistake: "For a 0-row, the variable signs are opposite of what many students first expect.",
        },
        {
          title: "Absorption law",
          formula: "x &or; (x &and; y) = x, &nbsp;&nbsp; x &and; (x &or; y) = x",
          symbols: "The larger expression collapses because the smaller one already guarantees it.",
          when: "Use for fast algebraic simplification before or after K-map work.",
          mistake: "Do not use absorption unless one term fully contains the other structurally.",
        },
        {
          title: "K-map adjacency",
          formula: "Cells are adjacent if their bit labels differ in exactly one variable; edge wrap-around also counts.",
          symbols: "Gray code ordering ensures only one bit changes between neighbors.",
          when: "Use while making valid groups in 2, 3, or 4 variable K-maps.",
          mistake: "Diagonal cells are not adjacent.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Find SOP from truth rows",
          steps: [
            "Suppose <code>F(x,y,z)=1</code> at rows 1, 3, 5, and 7.",
            "Write the minterms: row 1 is <code>not x and not y and z</code>, row 3 is <code>not x and y and z</code>, row 5 is <code>x and not y and z</code>, row 7 is <code>x and y and z</code>.",
            "OR them together to get the canonical SOP.",
            "Observe that every term contains <code>z</code>; factor it if simplification is allowed.",
          ],
          result: "Canonical SOP simplifies to <code>z</code> because the function is 1 whenever <code>z=1</code>.",
        },
        {
          title: "K-map simplification of x'y + xy",
          steps: [
            "Write the two minterms on a 2-variable K-map.",
            "The 1s occupy both cells where <code>y=1</code>.",
            "Group them as a pair; the variable <code>x</code> changes inside the group and disappears.",
            "The fixed variable is <code>y</code>, so the simplified expression is <code>y</code>.",
          ],
          result: "Final minimized form: <code>y</code>.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Pages 1 to 4",
          title: "Draw the K-map",
          question: "Draw the 3-variable K-map for <code>x and y and not z + not x and y and not z + not x and not y and z</code>.",
          start: "Convert each product term into its minterm index and place 1s in Gray-code order.",
          answer: "The occupied cells are for rows 110, 010, and 001. After plotting, look for any possible pair; if none exists, keep all three product terms.",
        },
        {
          pattern: "DPP Page 5",
          title: "CNF conversion",
          question: "Convert <code>p and (q or r) -> (q and r)</code> into DNF.",
          start: "Remove implication, distribute negation if needed, then distribute OR over AND to make an OR of AND terms.",
          answer: "After simplification the DNF becomes <code>not p or (not q and r) or (q and not r)</code>.",
        },
        {
          pattern: "DPP Pages 8 and 9",
          title: "Sudoku as SAT",
          question: "State the three main kinds of constraints needed to model a 4 x 4 Sudoku as SAT.",
          start: "Think: every cell must get a value, no row repeats, no column repeats, no block repeats.",
          answer: "Use clauses for at least one value per cell, at most one value per cell, and uniqueness in each row, column, and block for every digit.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Boolean algebra studies variables that take values 0 and 1 and the operations AND, OR, and NOT.",
        "A Boolean function can be represented by a truth table, a logical expression, or a circuit.",
        "Canonical SOP is obtained by taking the sum of all minterms for which the function value is 1.",
        "Canonical POS is obtained by taking the product of all maxterms for which the function value is 0.",
        "Karnaugh maps are used to simplify Boolean expressions by grouping adjacent cells in powers of two.",
        "Boolean algebra is widely used in digital logic design and satisfiability modeling.",
      ]),
      extras:
        callout(
          "exam",
          "Important for Exam",
          "Know how to move between truth table, canonical SOP, canonical POS, K-map, and CNF or DNF. This is the heart of the DPP logic sheets."
        ) +
        callout(
          "trap",
          "MCQ Trap",
          "In a K-map, edge wrap-around is allowed, but diagonal grouping is not allowed. Many quick MCQs are based on this one fact."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students simplify a K-map too aggressively and accidentally cover a 0-cell. A valid group may cover only 1-cells, or 1-cells plus don't-cares if allowed."
        ) +
        codeGrid([
          {
            title: "Satisfiability brute-force checker",
            note: "Use this to test whether a CNF or other Boolean formula has at least one satisfying assignment.",
            code: satCode,
          },
          {
            title: "Simple K-map helper",
            note: "This helper prints a 2-variable or 3-variable K-map using Gray-code ordering so you can plot minterms quickly.",
            code: kmapCode,
          },
        ]),
    },
  ],
  commonMistakes: [
    {
      title: "Logic mistakes students repeatedly make",
      points: [
        "Confusing tautology with satisfiable.",
        "Treating implication as false when the antecedent is false.",
        "Negating quantified statements without flipping the quantifier.",
        "Forgetting that inclusive OR in mathematics allows both statements to be true.",
      ],
    },
  ],
  proofBank: [
    {
      title: "Translation template",
      when: "Use when an English sentence must be converted into propositional or predicate notation.",
      steps: [
        "State the domain clearly.",
        "Introduce each atomic proposition or predicate with words.",
        "Write the symbolic form using brackets early to avoid ambiguity.",
        "Read the symbolic statement back in English to verify it matches the original sentence.",
      ],
      note: "This is especially useful in quantifier and SAT modeling questions.",
    },
  ],
  codeLab: [
    {
      title: "Boolean expression lab",
      note: "Use this for truth table generation and quick experimentation before solving by hand.",
      code: truthTableCode,
    },
  ],
  mcqs: [
    { question: "Which of the following makes <code>p -> q</code> false?", options: ["p = T, q = T", "p = T, q = F", "p = F, q = T", "p = F, q = F"], answer: "p = T, q = F", explanation: "Implication fails only when the hypothesis is true and the conclusion is false.", trap: "Students often choose a row with <code>p = F</code>." },
    { question: "Which statement is a tautology?", options: ["p and not p", "p or not p", "p -> not p", "p xor p"], answer: "p or not p", explanation: "This is the law of excluded middle.", trap: "Do not confuse tautology with satisfiable." },
    { question: "The negation of <code>forall x P(x)</code> is:", options: ["forall x not P(x)", "exists x not P(x)", "exists x P(x)", "not exists x not P(x)"], answer: "exists x not P(x)", explanation: "Negation flips the quantifier and negates the predicate.", trap: "Keeping the same quantifier is wrong." },
    { question: "A formula true for at least one assignment is called:", options: ["tautological", "satisfiable", "contradictory", "inconsistent"], answer: "satisfiable", explanation: "At least one true row means satisfiable.", trap: "Tautology means all rows true." },
    { question: "Which one is NOT a valid K-map rule?", options: ["Groups must have size 1,2,4,8,...", "Groups can wrap around edges", "Diagonal cells may be grouped", "Larger valid groups usually simplify more"], answer: "Diagonal cells may be grouped", explanation: "Only horizontal and vertical adjacency count.", trap: "Visual closeness is not the same as K-map adjacency." },
    { question: "CNF stands for:", options: ["Canonical normal function", "Conjunctive normal form", "Conditional numeric formula", "Constrained negation form"], answer: "Conjunctive normal form", explanation: "CNF is an AND of clauses, each clause an OR of literals.", trap: "Some students mix CNF and DNF names." },
    { question: "Which formula expresses 'exactly one x satisfies P(x)'?", options: ["exists x P(x)", "forall x P(x)", "exists x (P(x) and forall y(P(y) -> y = x))", "forall x exists y P(y)"], answer: "exists x (P(x) and forall y(P(y) -> y = x))", explanation: "You must prove both existence and uniqueness.", trap: "Existence alone is not enough." },
    { question: "If a proposition is always false, it is called:", options: ["satisfiable", "equivalent", "contradiction", "biconditional"], answer: "contradiction", explanation: "A contradiction has false in every truth-table row.", trap: "Do not choose satisfiable." },
    { question: "The statement <code>forall x exists y P(x,y)</code> means:", options: ["There is one y that works for all x", "For each x, some y may depend on x", "No y exists", "Every x equals every y"], answer: "For each x, some y may depend on x", explanation: "The existential witness can change with x.", trap: "This is not the same as <code>exists y forall x P(x,y)</code>." },
    { question: "In Boolean algebra, a minterm corresponds to:", options: ["A row where the function is 0", "Any simplified product", "A single row where the function is 1", "Any clause with literals"], answer: "A single row where the function is 1", explanation: "Canonical SOP is built from those rows.", trap: "Rows where the function is 0 give maxterms, not minterms." },
  ],
  viva: [
    "What is the difference between a tautology and a satisfiable proposition?",
    "Why is <code>p -> q</code> true when <code>p</code> is false?",
    "What is the difference between a predicate and a proposition?",
    "How do you negate a universal statement?",
    "Why do K-maps use Gray-code ordering?",
  ],
  revision: [
    { title: "Definitions", points: ["Proposition, predicate, quantifier, tautology, contradiction, satisfiable, minterm, maxterm, CNF, DNF, SAT."] },
    { title: "Formulas", points: ["<code>p -> q equiv not p or q</code>", "<code>p <-> q equiv (p -> q) and (q -> p)</code>", "Negation of quantifiers flips the quantifier."] },
    { title: "Theorems and rules", points: ["De Morgan's laws", "Logical equivalence via truth tables", "K-map groups have power-of-two size and wrap-around adjacency."] },
    { title: "Exam tricks", points: ["Rewrite implication first.", "In a 0-row, build the maxterm carefully.", "For quantified statements, say the domain before writing symbols."] },
    { title: "Common MCQs", points: ["Single false row of implication", "Difference between CNF and DNF", "Exact-one quantifier modeling", "K-map valid and invalid groups"] },
    { title: "Must-practice question types", points: ["Truth table evaluation", "DNF and CNF conversion", "Sudoku SAT constraints", "Search query translation", "Quantifier negation"] },
  ],
});

units.push({
  id: "proofs",
  title: "Proofs",
  subtitle: "Proof language, rules of inference, proof methods, and loop invariant thinking.",
  overview:
    "The reference sheets include direct proof, contradiction, contraposition, pigeonhole arguments, socks and month questions, and program assertions. This unit is organized around those styles.",
  focus: ["Direct proof", "Contradiction", "Contraposition", "Induction", "Loop invariants"],
  summary: [
    {
      title: "How proofs become easier",
      text: "Most students struggle because they try to invent a proof from nothing. In reality, many proof questions fit standard templates. First identify the proof type, then fill the template with the given conditions.",
    },
    {
      title: "Most asked patterns",
      text: "Parity proofs, divisibility proofs, 'assume the opposite' contradiction proofs, induction structure, and invariant-based correctness arguments are the most exam-relevant patterns.",
    },
    {
      title: "Writing goal in exam",
      text: "A proof must read like a chain of justified statements. Each line should either use a definition, a previous line, or a known theorem.",
    },
  ],
  subtopics: [
    {
      id: "definition-of-proof",
      title: "2.1 Definition of Proofs and Axiomatic Systems",
      importance: "Important for Exam",
      intro:
        "Before using proof techniques, it is important to understand what a proof actually is and why axioms are needed.",
      intuition: paragraphs([
        "A proof is not a long paragraph that sounds convincing. It is a logically valid argument that begins from accepted facts and reaches the required conclusion.",
        "An axiomatic system is like the rule book of a game. It tells you what statements are accepted at the start and what moves are allowed to derive new statements.",
        "When people say 'example is not proof', they mean that checking a few cases never establishes a statement for all cases unless the theorem itself allows that approach.",
      ]),
      definitions: definitionGrid([
        { term: "Axiom", meaning: "A statement accepted without proof inside the system.", example: "Euclid's axioms in geometry." },
        { term: "Theorem", meaning: "A statement proved from axioms, definitions, and previously proved results.", example: "A theorem may have lemmas and corollaries around it." },
        { term: "Lemma", meaning: "A helper theorem used mainly to prove a larger result.", example: "A stepping-stone result." },
        { term: "Corollary", meaning: "A result that follows quickly from a theorem.", example: "A short consequence of a bigger theorem." },
        { term: "Conjecture", meaning: "A statement believed to be true but not yet proved.", example: "Many major theorems begin as conjectures." },
        { term: "Inference", meaning: "A valid step from known statements to a new statement.", example: "Using modus ponens is an inference." },
        { term: "Consistency", meaning: "The system does not prove both a statement and its negation.", example: "A consistent system avoids contradiction." },
        { term: "Completeness", meaning: "Every true statement of the system is provable within the system.", example: "This is a deep property, not always present." },
      ]),
      theory:
        paragraphs([
          "A proof depends on three ingredients: starting assumptions, valid rules of inference, and clearly stated definitions. If any one of these is missing, the argument becomes informal or incomplete.",
          "Axiomatic systems matter because mathematics cannot prove everything from nothing. Some starting statements must be accepted. From there, the rest is built logically.",
          "In exam writing, the most common proof failure is skipping the justification. Even if the final conclusion is correct, a missing logical bridge weakens the proof.",
        ]) +
        callout(
          "success",
          "Proof mindset",
          "When you read a theorem, ask two questions: what is given, and what must be shown? That split immediately suggests the structure of the proof."
        ),
      formulas: formulaGrid([
        {
          title: "Proof skeleton",
          formula: "Given assumptions + valid inference steps + final conclusion",
          symbols: "A proof is a sequence, not a single sentence.",
          when: "Use this as a checklist before writing any proof answer.",
          mistake: "Do not begin proving the wrong statement because you did not isolate what is given.",
        },
        {
          title: "Axiomatic flow",
          formula: "Axioms + definitions + prior theorems => new theorem",
          symbols: "The arrow here means derivation flow, not logical implication inside a formula.",
          when: "Use while explaining how a theorem fits into a larger theory.",
          mistake: "A theorem cannot be used before it is established in the current context unless the course allows it.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why 'square of an even integer is even' is a proof question",
          steps: [
            "Start with the definition of even: let <code>n = 2k</code> for some integer <code>k</code>.",
            "Square both sides: <code>n^2 = (2k)^2 = 4k^2</code>.",
            "Rewrite as <code>n^2 = 2(2k^2)</code>.",
            "Since <code>2k^2</code> is an integer, <code>n^2</code> is even by definition.",
          ],
          result: "The proof works because every step is justified by definition or algebra.",
        },
        {
          title: "Why a few examples are not enough",
          steps: [
            "Suppose you test a statement for <code>n = 1, 2, 3</code> and it works.",
            "That only proves those cases, not every integer.",
            "A proof must explain why the statement holds for all allowed values.",
            "Templates like direct proof or induction are built exactly for that universal step.",
          ],
          result: "Examples can motivate a claim, but they do not replace proof.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 32",
          title: "Direct proof warm-up",
          question: "Show that the square of an even integer is even.",
          start: "Start from the definition of even integer, not from the conclusion.",
          answer: "Write <code>n=2k</code>. Then <code>n^2=4k^2=2(2k^2)</code>, so the square is even.",
        },
        {
          pattern: "DPP parity logic",
          title: "Even plus even",
          question: "Suppose <code>m+n</code> and <code>n+p</code> are even. Show that <code>m+p</code> is even.",
          start: "Represent the given even numbers as multiples of 2 and subtract the common <code>2n</code> term.",
          answer: "If <code>m+n=2a</code> and <code>n+p=2b</code>, then <code>m+p=(m+n)+(n+p)-2n=2(a+b-n)</code>, so it is even.",
        },
        {
          pattern: "Theory understanding",
          title: "Axiomatic system question",
          question: "Why do we need axioms in a proof system?",
          start: "Think about what would happen if every statement needed a prior proof.",
          answer: "Without axioms, proof would never begin. Axioms provide the accepted starting points from which all later results are derived.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A proof is a finite sequence of logically valid statements that establishes the truth of a proposition.",
        "It starts from axioms, definitions, assumptions, and previously proved results.",
        "Each step in the proof must follow by a valid rule of inference or a justified algebraic or logical transformation.",
        "An axiomatic system consists of primitive terms, axioms, definitions, and rules of inference.",
        "Theorems are derived inside this system, and lemmas and corollaries are supporting results.",
        "Hence proof is the formal method used to establish mathematical truth.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "A true statement is not automatically proved. Truth and proven status are different ideas."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students use the result they are trying to prove in the middle of the proof. This is circular reasoning unless the proof method explicitly permits it."
        ) +
        templateGrid([
          {
            title: "Direct proof template",
            when: "Use when the theorem has the form 'if A, then B' and B can be reached naturally from A.",
            steps: [
              "Assume the hypothesis A.",
              "Rewrite A using definitions.",
              "Apply algebraic or logical steps with justification.",
              "Reach B and state that the claim is proved.",
            ],
            note: "This is the safest first choice for parity and divisibility problems.",
          },
        ]),
    },
    {
      id: "rules-of-inference",
      title: "2.2 Rules of Inference",
      importance: "Important for Exam",
      intro:
        "Rules of inference are the approved moves in logical reasoning. They justify why one line may follow from earlier lines.",
      intuition: paragraphs([
        "Think of a rule of inference as a standard pattern of correct reasoning. If your argument matches the pattern, the conclusion is guaranteed.",
        "For example, if you know 'if it rains, the road is wet' and you know 'it rains', then you are allowed to conclude 'the road is wet'. That is modus ponens.",
        "These rules are essential in proofs, program assertions, and formal argument questions.",
      ]),
      definitions: definitionGrid([
        { term: "Premise", meaning: "A starting statement in an argument.", example: "Statements given as true." },
        { term: "Conclusion", meaning: "The statement derived from the premises.", example: "What you finally infer." },
        { term: "Modus ponens", meaning: "From <code>p -> q</code> and <code>p</code>, infer <code>q</code>.", example: "If A then B; A; therefore B." },
        { term: "Modus tollens", meaning: "From <code>p -> q</code> and <code>not q</code>, infer <code>not p</code>.", example: "If A then B; not B; therefore not A." },
        { term: "Hypothetical syllogism", meaning: "From <code>p -> q</code> and <code>q -> r</code>, infer <code>p -> r</code>.", example: "Chain implications." },
        { term: "Disjunctive syllogism", meaning: "From <code>p or q</code> and <code>not p</code>, infer <code>q</code>.", example: "One option removed leaves the other." },
        { term: "Universal instantiation", meaning: "From <code>forall x P(x)</code>, infer <code>P(c)</code> for a specific object c.", example: "Apply a universal statement to one case." },
        { term: "Universal generalization", meaning: "After proving <code>P(x)</code> for an arbitrary x, conclude <code>forall x P(x)</code>.", example: "Used carefully in general proofs." },
      ]),
      theory:
        paragraphs([
          "Rules of inference separate valid arguments from invalid ones. A conclusion may sound plausible in English but still be logically invalid if it breaks the formal pattern.",
          "Two classic invalid patterns are affirming the consequent and denying the antecedent. These are favorite MCQ traps because they look almost like valid rules.",
          "When solving exam problems, it helps to label each rule explicitly: MP for modus ponens, MT for modus tollens, HS for hypothetical syllogism, and so on.",
        ]) +
        callout(
          "success",
          "Program correctness link",
          "Assertions in code often move forward by rules of inference: precondition plus tested condition yields the state after the branch or loop step."
        ),
      formulas: formulaGrid([
        {
          title: "Modus ponens",
          formula: "p, &nbsp; p &rarr; q &nbsp; therefore q",
          symbols: "A proven hypothesis and an implication give the consequence.",
          when: "Use whenever the exact antecedent is available.",
          mistake: "Do not reverse it into <code>q, p -> q, therefore p</code>.",
        },
        {
          title: "Modus tollens",
          formula: "&not;q, &nbsp; p &rarr; q &nbsp; therefore &not;p",
          symbols: "Negating the conclusion negates the hypothesis.",
          when: "Use in contradiction and contrapositive reasoning.",
          mistake: "Students often forget that the implication direction matters.",
        },
        {
          title: "Disjunctive syllogism",
          formula: "p &or; q, &nbsp; &not;p &nbsp; therefore q",
          symbols: "One option remains after the other is removed.",
          when: "Use with OR statements where one side is ruled out.",
          mistake: "You must negate one of the disjuncts, not confirm one of them.",
        },
        {
          title: "Quantified instantiation",
          formula: "&forall;x P(x) &nbsp; therefore &nbsp; P(c)",
          symbols: "<code>c</code> is a specific object from the domain.",
          when: "Use when a universal statement must be applied to a concrete case.",
          mistake: "You cannot instantiate an existential statement in the same careless way.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Modus ponens example",
          steps: [
            "Premise 1: If a number is divisible by 4, then it is even.",
            "Premise 2: 28 is divisible by 4.",
            "The argument matches the pattern <code>p, p -> q</code>.",
            "Therefore 28 is even.",
          ],
          result: "This is a valid application of modus ponens.",
        },
        {
          title: "Invalid pattern: affirming the consequent",
          steps: [
            "Premise 1: If a number is divisible by 4, then it is even.",
            "Premise 2: 10 is even.",
            "Conclusion claimed: 10 is divisible by 4.",
            "This is invalid because many even numbers are not divisible by 4.",
          ],
          result: "So <code>q</code> plus <code>p -> q</code> does not imply <code>p</code>.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 8 and 12",
          title: "Argument validation",
          question: "From <code>p -> q</code>, <code>q -> r</code>, and <code>p</code>, infer a conclusion.",
          start: "Use hypothetical syllogism first or chain MP twice.",
          answer: "Infer <code>p -> r</code> by HS, then use MP with <code>p</code> to conclude <code>r</code>.",
        },
        {
          pattern: "Predicate logic and inference",
          title: "Use universal instantiation",
          question: "Given <code>forall x (Student(x) -> Submitted(x))</code> and <code>Student(Asha)</code>, show that <code>Submitted(Asha)</code>.",
          start: "Instantiate the universal statement at <code>x = Asha</code>.",
          answer: "Get <code>Student(Asha) -> Submitted(Asha)</code>, then use modus ponens with <code>Student(Asha)</code>.",
        },
        {
          pattern: "Error spotting",
          title: "Name the fallacy",
          question: "If the server is down, the site is unreachable. The site is unreachable. Therefore the server is down.",
          start: "Compare it with the valid rule patterns.",
          answer: "This is affirming the consequent, which is invalid.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Rules of inference are valid patterns of reasoning used to derive conclusions from premises.",
        "Important rules include modus ponens, modus tollens, hypothetical syllogism, and disjunctive syllogism.",
        "For quantified statements we also use rules such as universal instantiation and universal generalization.",
        "These rules are used in constructing formal proofs and validating arguments.",
        "If an argument matches a valid inference pattern, then the conclusion follows logically from the premises.",
        "Invalid patterns such as affirming the consequent must be avoided.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "Affirming the consequent and denying the antecedent are not valid rules of inference, even though they sound natural in daily language."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students cite a rule name without matching the actual pattern. Always compare the premises line by line with the standard form."
        ),
    },
    {
      id: "types-of-proofs",
      title: "2.3 Types of Proofs",
      importance: "Important for Exam",
      intro:
        "Different theorem shapes invite different proof methods. Choosing the right method often reduces the work by half.",
      intuition: paragraphs([
        "Direct proof moves straight from assumption to conclusion. Contraposition proves an equivalent opposite-direction statement. Contradiction assumes the theorem is false and derives impossibility.",
        "Induction is different: it proves infinitely many cases by showing a base case and a repeatable step from one case to the next.",
        "A big part of mathematical maturity is not just knowing many proof methods, but recognizing which one fits the structure of the question.",
      ]),
      definitions: definitionGrid([
        { term: "Direct proof", meaning: "Assume the hypothesis and derive the conclusion directly.", example: "Parity and divisibility questions often use it." },
        { term: "Contrapositive", meaning: "The statement logically equivalent to <code>p -> q</code>, namely <code>not q -> not p</code>.", example: "Often easier than direct proof." },
        { term: "Proof by contraposition", meaning: "Prove <code>not q -> not p</code> instead of <code>p -> q</code>.", example: "Useful when the negated conclusion has a clean algebraic form." },
        { term: "Proof by contradiction", meaning: "Assume the statement is false and derive a contradiction.", example: "Common for irrationality or nonexistence." },
        { term: "Mathematical induction", meaning: "Prove a base case and then show truth for <code>n=k+1</code> assuming truth for <code>n=k</code>.", example: "Statements over positive integers." },
        { term: "Pigeonhole principle", meaning: "If more objects than boxes are distributed, some box gets at least two objects.", example: "Sock and calendar problems." },
        { term: "Set equality proof", meaning: "Show each side is a subset of the other.", example: "Prove <code>A subseteq B</code> and <code>B subseteq A</code>." },
      ]),
      theory:
        paragraphs([
          "Proof by contraposition works because <code>p -> q</code> and <code>not q -> not p</code> are logically equivalent. This method is popular when the direct path is awkward but the negated conclusion gives an obvious expression to manipulate.",
          "Proof by contradiction assumes the negation of what must be shown and pushes logically until an impossible statement appears, such as <code>0 = 1</code> or a clash with a known fact.",
          "Induction has two pillars: the base case and the inductive step. If either part is missing, the proof is incomplete.",
        ]) +
        callout(
          "success",
          "Method choice tip",
          "If the theorem conclusion is a negative statement like 'not possible', contradiction is often natural. If the theorem is about all integers n, induction is a serious candidate."
        ),
      formulas: formulaGrid([
        {
          title: "Contrapositive",
          formula: "p &rarr; q &equiv; &not;q &rarr; &not;p",
          symbols: "A statement and its contrapositive always have the same truth table.",
          when: "Use when the negated conclusion is easier to handle than the original conclusion.",
          mistake: "Do not replace the theorem with its converse.",
        },
        {
          title: "Induction structure",
          formula: "Base case + Inductive hypothesis + Inductive step => true for all n in the domain",
          symbols: "Assume the claim for <code>n=k</code>, then prove it for <code>n=k+1</code>.",
          when: "Use for statements indexed by positive integers or natural numbers.",
          mistake: "Do not assume the statement for <code>k+1</code>; that would make the proof circular.",
        },
        {
          title: "Pigeonhole principle",
          formula: "If N objects are placed into k boxes and N > k, then some box contains at least 2 objects.",
          symbols: "<code>N</code> counts objects, <code>k</code> counts boxes.",
          when: "Use in guaranteed repetition or guaranteed collision questions.",
          mistake: "Choose the boxes carefully; the theorem depends on the right interpretation.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Contraposition example",
          steps: [
            "To prove: if <code>3n + 2</code> is even, then <code>n</code> is even.",
            "Take the contrapositive: if <code>n</code> is odd, then <code>3n + 2</code> is odd.",
            "Write <code>n = 2k + 1</code>. Then <code>3n + 2 = 3(2k+1)+2 = 6k+5 = 2(3k+2)+1</code>.",
            "Hence <code>3n+2</code> is odd, so the contrapositive is true, and therefore the original statement is true.",
          ],
          result: "This is often cleaner than a direct proof.",
        },
        {
          title: "Pigeonhole example",
          steps: [
            "Choose 25 days in a year and ask about months.",
            "There are only 12 months, so the months are the boxes and the chosen days are the objects.",
            "If every month had at most 2 chosen days, total days would be at most 24.",
            "But there are 25 chosen days, so some month must contain at least 3 chosen days.",
          ],
          result: "This matches the DPP sheet exactly.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 32",
          title: "Proof by contradiction",
          question: "Show that if <code>mn</code> is even, then <code>m</code> is even or <code>n</code> is even.",
          start: "Assume the opposite: both <code>m</code> and <code>n</code> are odd.",
          answer: "Write <code>m=2a+1</code> and <code>n=2b+1</code>. Then <code>mn=2(2ab+a+b)+1</code>, which is odd, contradicting that <code>mn</code> is even.",
        },
        {
          pattern: "Induction pattern",
          title: "Base case plus step",
          question: "Prove that <code>1 + 2 + ... + n = n(n+1)/2</code>.",
          start: "Check <code>n=1</code> first, then assume true for <code>n=k</code> and prove for <code>k+1</code>.",
          answer: "Use the inductive hypothesis <code>1+...+k = k(k+1)/2</code>, then add <code>k+1</code> and simplify to <code>(k+1)(k+2)/2</code>.",
        },
        {
          pattern: "Set equality pattern",
          title: "Prove two sets are equal",
          question: "How do you prove <code>A union B = B union A</code> in standard set form?",
          start: "Show each side is a subset of the other by element chasing.",
          answer: "Take <code>x in A union B</code>. Then <code>x in A</code> or <code>x in B</code>, so <code>x in B union A</code>. Reverse the roles for the other inclusion.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Common proof methods are direct proof, proof by contraposition, proof by contradiction, and proof by mathematical induction.",
        "In direct proof we assume the hypothesis and derive the conclusion.",
        "In proof by contraposition we prove the equivalent statement <code>not q -> not p</code>.",
        "In proof by contradiction we assume the negation of the claim and derive an impossibility.",
        "In induction we verify a base case and then prove the statement for <code>k+1</code> assuming it is true for <code>k</code>.",
        "The correct method is chosen according to the structure of the theorem.",
      ]),
      extras:
        templateGrid([
          {
            title: "Proof by contradiction template",
            when: "Use when the theorem claims impossibility, uniqueness, irrationality, or divisibility impossibility.",
            steps: [
              "Assume the negation of the statement to be proved.",
              "Use definitions and known facts to derive consequences.",
              "Reach a contradiction with the assumption or a known theorem.",
              "Conclude that the original statement must be true.",
            ],
            note: "State clearly where the contradiction occurs.",
          },
          {
            title: "Proof by contraposition template",
            when: "Use for statements of the form <code>if p then q</code> when <code>not q</code> is easy to rewrite.",
            steps: [
              "Write the contrapositive <code>not q -> not p</code>.",
              "Assume <code>not q</code>.",
              "Manipulate it until you reach <code>not p</code>.",
              "Conclude the original statement by logical equivalence.",
            ],
            note: "Do not confuse contrapositive with converse.",
          },
          {
            title: "Induction template",
            when: "Use for propositions indexed by positive integers or natural numbers.",
            steps: [
              "Prove the base case.",
              "Assume the statement is true for <code>n=k</code>.",
              "Using that hypothesis, prove it for <code>n=k+1</code>.",
              "Conclude it is true for all allowed <code>n</code>.",
            ],
            note: "Write the inductive hypothesis explicitly.",
          },
          {
            title: "Pigeonhole template",
            when: "Use when more objects are forced into fewer categories.",
            steps: [
              "Identify the objects.",
              "Identify the boxes.",
              "Assume every box has too few objects.",
              "Count and reach a contradiction.",
            ],
            note: "The hard part is choosing the correct boxes.",
          },
          {
            title: "Set equality template",
            when: "Use when the question asks to prove two sets are equal.",
            steps: [
              "Take an arbitrary element from the left-hand side and prove it belongs to the right-hand side.",
              "Then reverse the argument from right to left.",
              "Conclude both inclusions and hence equality.",
            ],
            note: "Element-chasing is usually cleaner than pure symbol pushing.",
          },
        ]) +
        callout(
          "trap",
          "MCQ Trap",
          "To disprove 'the product of two irrational numbers is always irrational', one counterexample is enough, such as <code>sqrt(2) * sqrt(2) = 2</code>."
        ),
    },
    {
      id: "program-correctness",
      title: "2.4 Application in Program Correctness and Loop Invariants",
      importance: "Important for Exam",
      intro:
        "This subtopic connects discrete mathematics to code. It explains how assertions and invariants prove that a program really does what it claims.",
      intuition: paragraphs([
        "A precondition is what must be true before the program or loop starts. A postcondition is what should be true at the end. A loop invariant is the condition that stays true every time the loop guard is checked.",
        "Think of an invariant as a safety rail. The loop body may change variables, but the rail keeps the reasoning controlled from one iteration to the next.",
        "Program correctness proofs usually have three parts: initialization, maintenance, and termination. If these three are clear, the invariant proof is almost done.",
      ]),
      definitions: definitionGrid([
        { term: "Assertion", meaning: "A logical statement inserted in a program that is expected to be true at that point.", example: "Used for debugging and formal reasoning." },
        { term: "Precondition", meaning: "A condition assumed true before execution.", example: "Array is nonempty." },
        { term: "Postcondition", meaning: "A condition that should be true after execution finishes.", example: "Returned value is the maximum element." },
        { term: "Loop invariant", meaning: "A condition true before and after every loop iteration.", example: "The partial sum equals the sum of processed elements." },
        { term: "Initialization", meaning: "Showing the invariant holds before the first iteration.", example: "Before the loop begins." },
        { term: "Maintenance", meaning: "Showing one iteration preserves the invariant.", example: "Invariant true before iteration implies true after iteration." },
        { term: "Termination", meaning: "When the loop ends, invariant plus stopping condition implies the postcondition.", example: "The final correctness step." },
        { term: "Hoare triple", meaning: "A notation <code>{P} C {Q}</code> meaning: if precondition P holds and command C runs, then postcondition Q holds.", example: "Used in program verification." },
      ]),
      theory:
        paragraphs([
          "Assertions appear in the DPP because they formalize what a programmer believes should hold during execution. If an assertion fails, it means the reasoning or the code is wrong.",
          "To prove a loop correct, choose an invariant that is strong enough to lead to the postcondition but simple enough to preserve after one iteration.",
          "A common mistake is choosing the final goal as the invariant. Usually the invariant describes partial progress, not the finished result.",
        ]) +
        callout(
          "success",
          "Invariant checklist",
          "Ask: Is it true before the loop starts? If it is true now, will one loop pass keep it true? When the loop stops, does the invariant combine with the stopping condition to give the final answer?"
        ),
      formulas: formulaGrid([
        {
          title: "Hoare-style view",
          formula: "{P} C {Q}",
          symbols: "<code>P</code> is the precondition, <code>C</code> the command, <code>Q</code> the postcondition.",
          when: "Use when discussing program correctness in formal terms.",
          mistake: "It does not mean the code magically creates Q from nothing; P must hold first.",
        },
        {
          title: "Loop proof structure",
          formula: "Initialization + Maintenance + Termination => Correctness",
          symbols: "These are the three proof obligations for invariants.",
          when: "Use whenever the question asks for a loop invariant or correctness proof.",
          mistake: "Proving only initialization is not enough.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Invariant for summing first n integers",
          steps: [
            "Suppose the loop has processed values <code>1</code> through <code>i-1</code>.",
            "A natural invariant is: <code>sum = 1 + 2 + ... + (i-1)</code>.",
            "Initialization: before the loop starts, <code>i=1</code> and <code>sum=0</code>, so the invariant holds.",
            "Maintenance: after adding <code>i</code> to <code>sum</code> and incrementing <code>i</code>, the invariant still holds for the next iteration.",
            "Termination: when <code>i = n+1</code>, the invariant gives <code>sum = 1 + 2 + ... + n</code>.",
          ],
          result: "This is the standard invariant style expected in exams.",
        },
        {
          title: "Max of an array",
          steps: [
            "A good invariant is: after scanning the first <code>i</code> elements, <code>max_so_far</code> is the maximum among those first <code>i</code> elements.",
            "Initialization holds after reading the first element.",
            "Maintenance holds because each new element either replaces the current maximum or leaves it unchanged.",
            "Termination gives the maximum of the whole array.",
          ],
          result: "Notice how the invariant tracks processed data only.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Pages 10 to 12",
          title: "Quantified program statement",
          question: "A loop checks every element of a finite set <code>S</code> and returns true only if each element satisfies predicate <code>P</code>. Write the matching predicate logic statement.",
          start: "The loop succeeds exactly when there is no counterexample in <code>S</code>.",
          answer: "The returned value matches <code>forall x in S, P(x)</code>.",
        },
        {
          pattern: "Assertion failure style",
          title: "Find bad input",
          question: "If a program asserts that an array is sorted before binary search, what kind of input makes the assertion fail?",
          start: "Look for any array that is not in nondecreasing order.",
          answer: "An example is <code>[1, 5, 3, 8]</code>. The array is nonempty but not sorted, so the assertion fails.",
        },
        {
          pattern: "Invariant design",
          title: "Partial product loop",
          question: "A loop multiplies numbers from 1 to n. What invariant naturally fits it?",
          start: "Track the product of the values already processed, not the final factorial immediately.",
          answer: "A standard invariant is <code>prod = 1 * 2 * ... * (i-1)</code> before processing <code>i</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Program correctness means proving that a program satisfies its specification.",
        "A precondition states what is true before execution and a postcondition states what must be true after execution.",
        "For loops we use a loop invariant, which is a condition that remains true before and after every iteration.",
        "To prove an invariant we show initialization, maintenance, and termination.",
        "When the loop terminates, the invariant together with the loop exit condition implies the required postcondition.",
        "Assertions are practical logical statements used to document and check these conditions in programs.",
      ]),
      extras:
        callout(
          "exam",
          "Important for Exam",
          "When asked for a loop invariant, explicitly label the three parts: initialization, maintenance, and termination."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students choose an invariant that is too weak to imply the postcondition, or too strong to be preserved by the loop."
        ),
    },
  ],
  commonMistakes: [
    {
      title: "Proof-writing mistakes",
      points: [
        "Jumping from the assumption straight to the result without justification.",
        "Using the converse instead of the contrapositive.",
        "Forgetting the base case or the inductive hypothesis in induction.",
        "Choosing the final result itself as the loop invariant.",
      ],
    },
  ],
  proofBank: [
    {
      title: "Group axiom proof style",
      when: "Useful later in algebra whenever you must prove a set with an operation forms a group.",
      steps: [
        "State closure under the operation.",
        "State associativity or cite it from a known operation if allowed.",
        "Identify the identity element and verify it works.",
        "Show every element has an inverse inside the set.",
      ],
      note: "Write each axiom as a separate subheading for clarity.",
    },
  ],
  codeLab: [],
  mcqs: [
    { question: "Which of the following is a valid proof method?", options: ["Testing five examples", "Direct proof", "Guessing a formula", "Drawing a picture only"], answer: "Direct proof", explanation: "Direct proof is a formal proof method.", trap: "Examples can suggest a result but do not prove it." },
    { question: "The contrapositive of <code>p -> q</code> is:", options: ["q -> p", "not p -> not q", "not q -> not p", "p and q"], answer: "not q -> not p", explanation: "Contrapositive is logically equivalent to the original implication.", trap: "Do not choose the converse." },
    { question: "Which step is NOT part of induction?", options: ["Base case", "Inductive hypothesis", "Inductive step", "Counterexample search only"], answer: "Counterexample search only", explanation: "Induction requires the first three items.", trap: "Searching examples is not the proof itself." },
    { question: "From <code>p -> q</code> and <code>p</code>, infer:", options: ["not q", "q", "not p", "p or q"], answer: "q", explanation: "This is modus ponens.", trap: "Do not reverse the implication." },
    { question: "Which is an invalid argument form?", options: ["Modus ponens", "Modus tollens", "Affirming the consequent", "Hypothetical syllogism"], answer: "Affirming the consequent", explanation: "It is a standard fallacy.", trap: "It looks similar to modus ponens." },
    { question: "In a loop invariant proof, maintenance means:", options: ["The loop eventually stops", "The invariant is true before the loop starts", "One iteration preserves the invariant", "The postcondition is assumed"], answer: "One iteration preserves the invariant", explanation: "Maintenance is the preservation step.", trap: "Termination is the stopping part, not maintenance." },
    { question: "A corollary is:", options: ["An unproved guess", "A helper theorem only", "A quick consequence of a theorem", "A contradiction"], answer: "A quick consequence of a theorem", explanation: "A corollary follows easily from a previous theorem.", trap: "Do not confuse it with a lemma." },
    { question: "What is the best method for showing two sets are equal?", options: ["Truth table", "Element chasing both inclusions", "Only one inclusion", "Induction only"], answer: "Element chasing both inclusions", explanation: "Show each side is a subset of the other.", trap: "One inclusion alone is insufficient." },
    { question: "If a theorem claims impossibility, which method is often natural?", options: ["Contradiction", "K-map", "Truth table only", "Counting examples"], answer: "Contradiction", explanation: "Assuming the opposite often leads to a contradiction.", trap: "There is no universal method, but contradiction is common." },
    { question: "In program correctness, the postcondition refers to:", options: ["What is true before execution", "What must be true after execution", "The loop condition only", "An unused assumption"], answer: "What must be true after execution", explanation: "Postcondition is the ending guarantee.", trap: "Precondition is the starting condition." },
  ],
  viva: [
    "When is contraposition better than direct proof?",
    "Why is affirming the consequent invalid?",
    "What are the three parts of a loop invariant proof?",
    "Why is one example not a proof?",
    "How do you prove two sets are equal?",
  ],
  revision: [
    { title: "Definitions", points: ["Axiom, theorem, lemma, corollary, conjecture, premise, conclusion, invariant, precondition, postcondition."] },
    { title: "Core patterns", points: ["Direct proof", "Contraposition", "Contradiction", "Induction", "Pigeonhole principle", "Set equality via double inclusion"] },
    { title: "Inference rules", points: ["Modus ponens", "Modus tollens", "Hypothetical syllogism", "Disjunctive syllogism", "Universal instantiation"] },
    { title: "Exam tricks", points: ["State the definition first.", "Mention the proof method explicitly.", "In invariants, label initialization, maintenance, termination."] },
    { title: "Common MCQs", points: ["Contrapositive versus converse", "Valid versus invalid inference", "Base case omission", "Invariant meaning"] },
    { title: "Must-practice question types", points: ["Parity proofs", "Divisibility proofs", "Pigeonhole questions", "Assertion and loop logic", "Induction on sums and recurrences"] },
  ],
});

units.push({
  id: "sets",
  title: "Set Theory",
  subtitle: "Paradox, cardinality, countability, uncountability, and computability consequences.",
  overview:
    "The reference DPP uses characteristic functions, perfect numbers, summations, countability questions, Hilbert Hotel, and the classic countable-versus-uncountable jump toward computability.",
  focus: ["Russell's paradox", "Countability", "Uncountability", "Hilbert Hotel", "Computability link"],
  summary: [
    {
      title: "How to study this unit",
      text: "Do not treat cardinality as just a counting chapter. This unit changes how 'size' works for infinite sets, and that idea later drives uncomputability results.",
    },
    {
      title: "Most asked patterns",
      text: "Finite versus countably infinite classification, building explicit bijections, diagonal arguments, Hilbert Hotel, and countability of strings or programs are the main exam patterns.",
    },
    {
      title: "Writing goal in exam",
      text: "Whenever you claim a set is countable, state the mapping or the enumeration idea. Whenever you claim uncountable, clearly name the contradiction or diagonal step.",
    },
  ],
  subtopics: [
    {
      id: "russell-paradox",
      title: "3.1 Russell's Paradox",
      importance: "Important for Exam",
      intro:
        "Russell's paradox explains why naive set-building rules are dangerous and why modern set theory uses axioms instead of unrestricted comprehension.",
      intuition: paragraphs([
        "At first, it sounds natural to say: 'for any property, collect all things having that property into a set.' Russell showed that this unrestricted idea creates a contradiction.",
        "Consider the set of all sets that do not contain themselves. If that set contains itself, then by definition it should not contain itself. If it does not contain itself, then by definition it should contain itself. Both choices break.",
        "The lesson is not just 'paradox exists'; the real lesson is that definitions in mathematics must be controlled carefully.",
      ]),
      definitions: definitionGrid([
        { term: "Set", meaning: "A well-defined collection of distinct objects.", example: "A set may contain numbers, symbols, or other sets depending on context." },
        { term: "Subset", meaning: "A set A is a subset of B if every element of A is also an element of B.", example: "<code>{1,2}</code> is a subset of <code>{1,2,3}</code>." },
        { term: "Universal set", meaning: "A chosen set containing all objects currently under discussion.", example: "It depends on the context of the problem." },
        { term: "Naive comprehension", meaning: "The unrestricted idea that any property defines a set.", example: "This is exactly what Russell's paradox breaks." },
        { term: "Paradox", meaning: "A self-contradictory situation produced by seemingly valid reasoning.", example: "A statement that forces both true and false outcomes." },
      ]),
      theory:
        paragraphs([
          "Russell considered the collection <code>R = {x : x notin x}</code>. The central question is whether <code>R in R</code>.",
          "If <code>R in R</code>, then by the defining property of <code>R</code>, the element should satisfy <code>R notin R</code>. Contradiction.",
          "If <code>R notin R</code>, then it satisfies the defining property, so <code>R</code> must belong to itself. Contradiction again.",
        ]) +
        callout(
          "success",
          "Why this matters",
          "Modern axiomatic set theory avoids unrestricted set formation. Not every describable collection is automatically allowed to be a set."
        ),
      formulas: formulaGrid([
        {
          title: "Russell set",
          formula: "R = {x : x &notin; x}",
          symbols: "<code>x notin x</code> means x is not an element of itself.",
          when: "Use while stating the paradox formally.",
          mistake: "Do not jump directly to contradiction without examining both cases.",
        },
        {
          title: "Contradiction structure",
          formula: "R in R => R notin R, &nbsp;&nbsp; R notin R => R in R",
          symbols: "Both possible assumptions fail.",
          when: "Use in exam answers to show the paradox step by step.",
          mistake: "If you state only one direction, the paradox is not fully explained.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Two-case proof of the paradox",
          steps: [
            "Assume <code>R in R</code>. Then by the definition of R, it must satisfy <code>R notin R</code>.",
            "This contradicts the assumption.",
            "Now assume <code>R notin R</code>. Then R satisfies the defining property, so <code>R in R</code>.",
            "Again contradiction arises, so unrestricted comprehension fails.",
          ],
          result: "Both cases lead to impossibility.",
        },
        {
          title: "Barber analogy",
          steps: [
            "Imagine a barber who shaves exactly those men who do not shave themselves.",
            "Ask: does the barber shave himself?",
            "If yes, then by the rule he should not. If no, then by the rule he should.",
            "This is not a formal proof, but it gives intuition for self-reference problems.",
          ],
          result: "It is the same logical shape as Russell's paradox.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Theory explanation",
          title: "Why is Russell's paradox important?",
          question: "Explain in a few lines why Russell's paradox forced mathematicians to use axiomatic set theory.",
          start: "Mention unrestricted comprehension and the contradiction <code>R in R</code> versus <code>R notin R</code>.",
          answer: "It showed that not every property can be used to form a set, because unrestricted comprehension leads to contradiction. Therefore set formation must be restricted by axioms.",
        },
        {
          pattern: "Exam short note",
          title: "State the paradox formally",
          question: "Write the paradox in symbolic form.",
          start: "Define the set first.",
          answer: "Let <code>R = {x : x notin x}</code>. Then asking whether <code>R in R</code> leads to contradiction in both possible cases.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Russell's paradox arises from the unrestricted comprehension principle in naive set theory.",
        "Consider the set <code>R = {x : x notin x}</code> consisting of all sets that are not members of themselves.",
        "If <code>R in R</code>, then by definition <code>R notin R</code>, which is a contradiction.",
        "If <code>R notin R</code>, then by definition <code>R in R</code>, which is again a contradiction.",
        "Hence the naive principle that every property determines a set is inconsistent.",
        "This paradox motivated the development of axiomatic set theory.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "The paradox does not say all set theory is inconsistent. It says unrestricted set formation is inconsistent."
        ),
    },
    {
      id: "countability",
      title: "3.2 Countability",
      importance: "Important for Exam",
      intro:
        "Countability is the idea that an infinite set can still be listed one by one if its elements can be matched with the positive integers.",
      intuition: paragraphs([
        "A set is countable if you can imagine eventually giving every element a seat number 1, 2, 3, 4, and so on. The listing can be infinite, but no element should be left out forever.",
        "This is why the negative integers, even integers, and rational numbers are all countable even though they look larger than the positive integers.",
        "The key tool is a bijection, meaning a perfect one-to-one correspondence between your set and the positive integers.",
      ]),
      definitions: definitionGrid([
        { term: "Cardinality", meaning: "A measure of the size of a set.", example: "Finite sets use numbers; infinite sets use correspondences." },
        { term: "Bijection", meaning: "A one-to-one and onto mapping between two sets.", example: "Every element matches exactly one element on the other side." },
        { term: "Countable set", meaning: "A set that is finite or has the same cardinality as the positive integers.", example: "Integers and rational numbers are countable." },
        { term: "Countably infinite", meaning: "An infinite set that can be listed as first, second, third, and so on.", example: "The set of even integers." },
        { term: "Characteristic function", meaning: "A function that records membership by 0 and 1.", example: "Useful for set identities and logic-style set questions." },
        { term: "Hilbert Hotel", meaning: "A thought experiment showing surprising properties of countably infinite sets.", example: "A full infinite hotel can still take more guests." },
      ]),
      theory:
        paragraphs([
          "To prove a set is countably infinite, you can explicitly define a bijection with the positive integers or show a systematic listing procedure.",
          "For the integers, one standard ordering is <code>0, 1, -1, 2, -2, 3, -3, ...</code>. For even integers, map <code>n</code> to <code>2n</code>. For strings over a finite alphabet, list them by length and then lexicographic order.",
          "Hilbert Hotel shows that infinity behaves differently from finite sets. A countably infinite full hotel can still accommodate one extra guest by moving guest <code>n</code> to room <code>n+1</code>.",
        ]) +
        callout(
          "success",
          "Encoding trick",
          "If every object can be encoded as a finite string over a finite alphabet, then the set is countable because finite strings can be listed by length and lexicographic order."
        ),
      formulas: formulaGrid([
        {
          title: "Countability criterion",
          formula: "A set S is countably infinite if there exists a bijection f : N -> S",
          symbols: "<code>N</code> denotes the positive integers or natural numbers, depending on convention.",
          when: "Use as the formal definition of countably infinite.",
          mistake: "A surjection alone is not enough unless you explain how to convert it into a listing without repetition.",
        },
        {
          title: "Even integers mapping",
          formula: "f(n) = 2n",
          symbols: "Maps the positive integer <code>n</code> to the even integer <code>2n</code>.",
          when: "Use to prove even positive integers are countably infinite.",
          mistake: "Do not forget to show the mapping is both one-to-one and onto the intended set.",
        },
        {
          title: "Hotel shift",
          formula: "Guest in room n moves to room n + 1",
          symbols: "Every old guest is shifted one room forward.",
          when: "Use when one extra guest arrives at Hilbert Hotel.",
          mistake: "In finite hotels this trick fails because the last room has nowhere to go, but infinite hotels have no last room.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Show negative integers are countable",
          steps: [
            "Consider the set <code>{-1, -2, -3, ...}</code>.",
            "Define <code>f(n) = -n</code> from positive integers to this set.",
            "Every positive integer maps to exactly one negative integer, and every negative integer is hit by some positive integer.",
            "Therefore the set is countably infinite.",
          ],
          result: "A simple explicit bijection is enough.",
        },
        {
          title: "Hilbert Hotel with infinitely many new guests",
          steps: [
            "Suppose room <code>n</code> is occupied by guest <code>n</code>.",
            "Move current guest <code>n</code> to room <code>2n</code>.",
            "All even rooms are now occupied by old guests, leaving every odd room empty.",
            "Put the new guests into rooms <code>1,3,5,7,...</code>.",
          ],
          result: "A countably infinite number of new guests can be accommodated.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 20",
          title: "Classify the set",
          question: "Determine whether the set of integers less than 100 is finite, countably infinite, or uncountable.",
          start: "Check whether the set has a last or smallest element and whether it contains finitely many values.",
          answer: "It is finite because there are only finitely many integers below 100 if the problem means a bounded subset from the sheet context.",
        },
        {
          pattern: "DPP Page 20 and 21",
          title: "Programs are countable",
          question: "Why is the set of all programs in a fixed language countable?",
          start: "Programs are finite strings over a finite alphabet.",
          answer: "Finite strings over a finite alphabet are countable, so the set of programs is countable.",
        },
        {
          pattern: "DPP Hilbert Hotel",
          title: "Even rooms closed",
          question: "A full infinite hotel closes all even-numbered rooms. Can every guest still stay in the hotel?",
          start: "Reassign each guest to an odd room.",
          answer: "Yes. Move guest <code>n</code> to room <code>2n-1</code>, which is always odd and distinct.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A set is countably infinite if its elements can be put into one-to-one correspondence with the positive integers.",
        "Equivalently, the elements can be listed as first, second, third, and so on without omission.",
        "Typical countable infinite sets are the integers, the even integers, the rational numbers, and the set of all finite strings over a finite alphabet.",
        "To prove countability, we usually construct a bijection or a systematic enumeration.",
        "Hilbert Hotel illustrates that a countably infinite set can have the same cardinality as a proper subset of itself.",
        "Therefore countability is the correct notion of 'listable infinity'.",
      ]),
      extras:
        callout(
          "exam",
          "Important for Exam",
          "If the question says 'show countable', do not stop at intuition. Write the mapping or listing rule explicitly."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students say 'infinite means uncountable'. That is false. Many infinite sets are countable."
        ),
    },
    {
      id: "uncountability",
      title: "3.3 Uncountability",
      importance: "Important for Exam",
      intro:
        "Uncountability means the set is too large to be listed as first, second, third, and so on. The diagonal argument is the standard proof tool.",
      intuition: paragraphs([
        "If countable means listable, uncountable means any attempted list will miss something.",
        "The real numbers in the interval <code>(0,1)</code> are the classic example. Even if you try to list them all by decimal expansions, Cantor's diagonal construction builds a new number that differs from every listed one.",
        "This is one of the deepest results in beginner discrete mathematics because it proves there are different sizes of infinity.",
      ]),
      definitions: definitionGrid([
        { term: "Uncountable set", meaning: "A set that cannot be put into one-to-one correspondence with the positive integers.", example: "Real numbers are uncountable." },
        { term: "Diagonal argument", meaning: "A construction that changes the diagonal entries of a list to create a missing element.", example: "Used for real numbers and function spaces." },
        { term: "Power set", meaning: "The set of all subsets of a set.", example: "<code>P(A)</code>." },
        { term: "Cantor's theorem", meaning: "For every set A, the power set <code>P(A)</code> has strictly larger cardinality than A.", example: "No function from A onto <code>P(A)</code> exists." },
      ]),
      theory:
        paragraphs([
          "To show a set is uncountable, assume it is countable and imagine a complete list of its elements. Then build a new element that differs from the first listed element in one place, from the second in another place, and so on.",
          "For real numbers in <code>(0,1)</code>, use decimal or binary expansions. By changing the nth digit of the nth number, you construct a number missing from the list. Hence the list was never complete.",
          "The same idea proves that the set of all functions from the positive integers to a finite digit set is uncountable, because such functions correspond to infinite digit sequences.",
        ]) +
        callout(
          "success",
          "Decimal caution",
          "Avoid ambiguous decimal expansions like 0.4999... = 0.5 in a formal proof. Many textbook proofs use digits 1 and 2 only, or avoid 9s entirely."
        ),
      formulas: formulaGrid([
        {
          title: "Diagonal construction idea",
          formula: "Create b_n different from the nth digit of the nth listed object",
          symbols: "<code>b_n</code> is chosen so that the new object differs from row n at position n.",
          when: "Use in Cantor-style uncountability proofs.",
          mistake: "The new object must differ from every row somewhere, not just from many rows vaguely.",
        },
        {
          title: "Cantor's theorem",
          formula: "|A| < |P(A)|",
          symbols: "<code>P(A)</code> is the power set of A.",
          when: "Use to show that there is no largest cardinality and to prove uncountability results.",
          mistake: "Do not say the sizes are equal because subsets come from A. The power set is strictly larger.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Diagonal proof sketch for real numbers in (0,1)",
          steps: [
            "Assume all numbers in <code>(0,1)</code> are listed: <code>r1, r2, r3, ...</code>.",
            "Look at the first digit of <code>r1</code>, second digit of <code>r2</code>, and so on.",
            "Construct a new number by changing each diagonal digit, for example switch 1 to 2 and anything else to 1.",
            "The new number differs from <code>rn</code> in the nth digit, so it is not on the list.",
          ],
          result: "Contradiction. Therefore the set is uncountable.",
        },
        {
          title: "Why the power set of integers is uncountable",
          steps: [
            "Assume every subset of positive integers appears in a list.",
            "Build a new subset D containing exactly those integers n for which n is not in the nth listed subset.",
            "Then D differs from the nth subset at least at integer n.",
            "So D is not on the list, contradiction.",
          ],
          result: "Hence <code>P(N)</code> is uncountable.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 20",
          title: "Function space argument",
          question: "Why is the set of functions from positive integers to digits 0 to 9 uncountable?",
          start: "Interpret each function as an infinite decimal sequence.",
          answer: "It corresponds to a set at least as large as the real numbers in <code>(0,1)</code>, and diagonalization shows such infinite sequences cannot be fully listed.",
        },
        {
          pattern: "Cantor theorem style",
          title: "Power set idea",
          question: "Why can no function from a set A onto <code>P(A)</code> exist?",
          start: "Use the diagonal subset <code>D = {a in A : a notin f(a)}</code>.",
          answer: "If some <code>d</code> mapped to D, then checking whether <code>d in D</code> gives contradiction. So no surjection exists.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A set is uncountable if it cannot be listed in one-to-one correspondence with the positive integers.",
        "The standard example is the set of real numbers in the interval <code>(0,1)</code>.",
        "Cantor's diagonal argument proves this by assuming a list and constructing a new number that differs from the nth listed number in the nth digit.",
        "Hence the constructed number is not in the list, which is a contradiction.",
        "Therefore not all infinite sets are countable; some infinities are strictly larger.",
        "This idea also leads to the theorem that the power set of any set has strictly larger cardinality than the set itself.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "The set of all finite binary strings is countable, but the set of all infinite binary sequences is uncountable."
        ) +
        callout(
          "mistake",
          "Common Mistake",
          "Students write a diagonal proof but forget to explain why the constructed object differs from every row, not just some rows."
        ),
    },
    {
      id: "countability-computability",
      title: "3.4 Applications of Countability in Computability and Automata",
      importance: "Important for Exam",
      intro:
        "This is the payoff subtopic: countability results explain why some functions and languages can never be handled by any program or machine.",
      intuition: paragraphs([
        "A computer program is a finite text. Because finite texts over a finite alphabet are countable, there are only countably many programs.",
        "But there are uncountably many possible functions from integers to digits, and uncountably many languages over a finite alphabet. Therefore there are far more mathematical objects than programs that could describe them.",
        "So some functions are not computable and some languages are not decidable. This is one of the most important conceptual bridges from discrete math to theoretical computer science.",
      ]),
      definitions: definitionGrid([
        { term: "Computable function", meaning: "A function for which some program can output the correct value for every allowed input.", example: "Addition on integers is computable." },
        { term: "Language", meaning: "A set of strings over an alphabet.", example: "Any collection of binary strings." },
        { term: "Decidable language", meaning: "A language for which some algorithm always halts and answers membership correctly.", example: "All regular languages are decidable." },
        { term: "Automaton", meaning: "An abstract machine used to process strings and recognize languages.", example: "Finite automata recognize regular languages." },
        { term: "Regular language", meaning: "A language recognized by a finite automaton.", example: "Strings over {0,1} with even number of 1s." },
      ]),
      theory:
        paragraphs([
          "Because a program is a finite string from a finite alphabet, the set of all programs in a fixed language is countable.",
          "The set of all languages over a finite alphabet is the power set of the set of all strings. Since the set of all strings is countable, its power set is uncountable by Cantor's theorem.",
          "Therefore there are uncountably many languages but only countably many programs or automata descriptions. So most languages cannot be recognized or decided by any fixed machine model.",
        ]) +
        callout(
          "success",
          "Automata viewpoint",
          "Finite automata descriptions are finite strings, so there are only countably many finite automata. This immediately implies that only countably many languages can be regular."
        ),
      formulas: formulaGrid([
        {
          title: "Programs are countable",
          formula: "Programs subseteq finite strings over a finite alphabet",
          symbols: "Finite strings over a finite alphabet can be listed by length and lexicographic order.",
          when: "Use to show the number of programs is countable.",
          mistake: "Do not call the set finite; it is countably infinite.",
        },
        {
          title: "Languages are uncountable",
          formula: "Languages over Sigma = P(Sigma*)",
          symbols: "<code>Sigma*</code> is the set of all finite strings over alphabet Sigma.",
          when: "Use to show there are more languages than programs or automata.",
          mistake: "Students sometimes think strings and languages are the same type of object. A language is a set of strings.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why not every function is computable",
          steps: [
            "The set of programs is countable because programs are finite strings.",
            "The set of functions from positive integers to digits 0 to 9 is uncountable.",
            "Each computable function must be produced by some program.",
            "Therefore only countably many of those functions can be computable, so some are not computable.",
          ],
          result: "This is a pure counting proof of noncomputability.",
        },
        {
          title: "Why not every language is regular",
          steps: [
            "The set of all finite automata is countable because each automaton has a finite description.",
            "The set of all languages over an alphabet is uncountable because it is a power set of a countable set of strings.",
            "Every regular language is recognized by a finite automaton.",
            "Hence only countably many languages are regular, so most languages are not regular.",
          ],
          result: "This is a conceptual automata application of countability.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Page 20",
          title: "Computability consequence",
          question: "Use counting to show that there exist functions that are not computable.",
          start: "Compare the number of programs with the number of candidate functions.",
          answer: "Programs are countable, but functions from positive integers to digits are uncountable. So not every function can correspond to a program.",
        },
        {
          pattern: "Automata application",
          title: "Regular versus all languages",
          question: "Why can't finite automata recognize all languages over {0,1}?",
          start: "Count machine descriptions and count languages separately.",
          answer: "Finite automata are countable in number, but languages over {0,1} are uncountable. Hence many languages are outside finite automata power.",
        },
      ]),
      examAnswer: examAnswerBox([
        "The set of all programs in a fixed programming language is countable because each program is a finite string over a finite alphabet.",
        "However, the set of all functions from positive integers to digits, and the set of all languages over a finite alphabet, are uncountable.",
        "Therefore there are more functions and languages than there are programs or machine descriptions.",
        "Hence some functions are not computable and some languages are not decidable by the chosen model.",
        "Similarly, only countably many languages can be regular because only countably many finite automata exist.",
        "This is a fundamental application of countability in theoretical computer science.",
      ]),
      extras:
        callout(
          "exam",
          "Important for Exam",
          "The key contrast to remember is: strings are countable, languages are uncountable."
        ),
    },
  ],
  commonMistakes: [
    {
      title: "Set theory mistakes",
      points: [
        "Saying every infinite set is uncountable.",
        "Claiming countability without giving a mapping or listing argument.",
        "Mixing up strings with languages.",
        "Using diagonalization but not constructing the new object clearly.",
      ],
    },
  ],
  proofBank: [
    {
      title: "Countability proof template",
      when: "Use when showing a set is countable.",
      steps: [
        "Identify a known countable set, usually positive integers or finite strings.",
        "Define an explicit bijection or an enumeration rule.",
        "Explain why every target element appears and why no duplication matters.",
        "Conclude countability.",
      ],
      note: "If encoding into finite strings is possible, say so explicitly.",
    },
  ],
  codeLab: [
    {
      title: "Perfect number finder",
      note: "Matches the programming flavor of the DPP set sheet.",
      code: perfectNumberCode,
    },
    {
      title: "Summation and product calculator",
      note: "Quick helper for the summation and product style exercises from the reference sheet.",
      code: sumProductCode,
    },
  ],
  mcqs: [
    { question: "Russell's paradox shows that:", options: ["All mathematics is false", "Every collection is a set", "Unrestricted set comprehension leads to contradiction", "Finite sets do not exist"], answer: "Unrestricted set comprehension leads to contradiction", explanation: "That is the exact lesson of the paradox.", trap: "It does not destroy all set theory." },
    { question: "A set is countably infinite if it can be put in bijection with:", options: ["The real numbers", "The positive integers", "Its power set", "Only the even integers"], answer: "The positive integers", explanation: "That is the standard definition.", trap: "Even integers are also countable, but the definition uses natural numbers." },
    { question: "Which set is countably infinite?", options: ["Real numbers in (0,1)", "Power set of positive integers", "All finite binary strings", "All subsets of real numbers"], answer: "All finite binary strings", explanation: "They can be listed by length and lexicographic order.", trap: "Infinite binary sequences are uncountable, but finite binary strings are countable." },
    { question: "The diagonal argument is mainly used to prove:", options: ["Closure", "Associativity", "Uncountability", "Parity"], answer: "Uncountability", explanation: "It constructs a missing element from any proposed list.", trap: "It is not a counting-by-formula tool." },
    { question: "Hilbert Hotel shows that:", options: ["A full finite hotel can always take more guests", "A countably infinite full hotel can still accommodate more guests", "No infinite hotel can be full", "Infinite sets are all equal"], answer: "A countably infinite full hotel can still accommodate more guests", explanation: "Reassignment creates room without evicting guests.", trap: "The argument is special to infinite sets." },
    { question: "The set of all programs in a fixed language is:", options: ["Uncountable", "Countable", "Finite", "Empty"], answer: "Countable", explanation: "Programs are finite strings over a finite alphabet.", trap: "Countable does not mean finite." },
    { question: "The set of all languages over alphabet Sigma is:", options: ["Countable", "Finite", "Uncountable", "Equal to Sigma"], answer: "Uncountable", explanation: "It is the power set of the countable set Sigma*.", trap: "Do not confuse strings with languages." },
    { question: "Which statement is true?", options: ["Every infinite set is uncountable", "The integers are uncountable", "The rational numbers are countable", "Finite strings over a finite alphabet are uncountable"], answer: "The rational numbers are countable", explanation: "This is a standard theorem.", trap: "Many students assume rationals are uncountable because there are infinitely many fractions." },
    { question: "Cantor's theorem states:", options: ["|A| = |P(A)|", "|A| > |P(A)|", "|A| < |P(A)|", "A is always finite"], answer: "|A| < |P(A)|", explanation: "The power set is strictly larger.", trap: "Subsets create a larger space than the original set." },
    { question: "A language is:", options: ["A single string", "A set of strings", "A single automaton", "A proof method"], answer: "A set of strings", explanation: "That is the formal definition in automata theory.", trap: "One string is just one element of a language." },
  ],
  viva: [
    "Why does Russell's paradox force restrictions on set formation?",
    "How would you prove the even integers are countable?",
    "What is the diagonal argument trying to build?",
    "Why are programs countable but languages uncountable?",
    "What exactly is a language in automata theory?",
  ],
  revision: [
    { title: "Definitions", points: ["Set, subset, power set, cardinality, bijection, countable, countably infinite, uncountable, computable function, language."] },
    { title: "Key arguments", points: ["Russell paradox two-case contradiction", "Explicit bijection or enumeration for countability", "Cantor diagonal argument", "Programs countable versus languages uncountable"] },
    { title: "Theorems", points: ["Finite strings over a finite alphabet are countable.", "Rationals are countable.", "<code>|A| < |P(A)|</code> for every set A."] },
    { title: "Exam tricks", points: ["If asked for countability, write the map.", "If asked for uncountability, point to the missing diagonal object.", "Use Hilbert Hotel room shifts carefully."] },
    { title: "Common MCQs", points: ["Strings versus languages", "Countable versus finite", "Hilbert Hotel room reassignment", "Power set size comparison"] },
    { title: "Must-practice question types", points: ["Countability classification", "Hilbert Hotel scenarios", "Program and language counting", "Diagonal proof sketches"] },
  ],
});

units.push({
  id: "algebra",
  title: "Abstract Algebra",
  subtitle: "Groups, cyclic behavior, rings, fields, primitive roots, and cryptographic applications.",
  overview:
    "The reference material contains group axiom proofs, modulo groups, Cayley tables, dihedral and matrix groups, orders and generators, Lagrange theorem, rings and fields, polynomial arithmetic, primitive elements, and Diffie-Hellman. This unit follows that track closely.",
  focus: ["Group axioms", "Modulo groups", "Order and generators", "Lagrange theorem", "Rings and fields", "Primitive roots"],
  summary: [
    {
      title: "How to study this unit",
      text: "Do not try to memorize every algebraic object at once. First learn the checklist for proving a group, then learn how order works, then move to rings, fields, and cryptography.",
    },
    {
      title: "Most asked patterns",
      text: "Verify group axioms, compute Cayley tables, find inverses modulo n, identify generators, apply Lagrange theorem, classify ring versus field, and compute primitive roots or Diffie-Hellman keys.",
    },
    {
      title: "Writing goal in exam",
      text: "Always separate closure, associativity, identity, and inverse as distinct steps. In ring and field questions, state exactly which axiom fails rather than saying 'not a field' without reason.",
    },
  ],
  subtopics: [
    {
      id: "group-axioms",
      title: "4.1 Axioms of Group Theory",
      importance: "Important for Exam",
      intro:
        "A group is a set with one operation that behaves nicely enough to support algebraic reasoning. The four axioms are the gateway to the whole unit.",
      intuition: paragraphs([
        "A group is what remains when an operation is stable, has a neutral starting point, and every move can be undone. That is why symmetry, modular arithmetic, and matrix multiplication all fit into the same framework.",
        "The operation does not have to be ordinary multiplication or addition. It can be rotation of a square, permutation composition, or anything else satisfying the axioms.",
      ]),
      definitions: definitionGrid([
        { term: "Binary operation", meaning: "A rule that combines any two elements of the set to produce another element.", example: "Addition on integers." },
        { term: "Closure", meaning: "Applying the operation to elements of the set stays inside the set.", example: "Sum of two integers is an integer." },
        { term: "Associativity", meaning: "The grouping of the operation does not matter.", example: "<code>(ab)c = a(bc)</code>." },
        { term: "Identity element", meaning: "An element e such that <code>ae = ea = a</code> for all a.", example: "0 for addition, 1 for multiplication." },
        { term: "Inverse", meaning: "For each element a there is an element b with <code>ab = ba = e</code>.", example: "For addition, inverse of a is -a." },
        { term: "Abelian group", meaning: "A group in which <code>ab = ba</code> for all elements.", example: "Integers under addition." },
      ]),
      theory:
        paragraphs([
          "To prove a set with an operation is a group, you must verify closure, associativity, identity, and inverse. If any one axiom fails, it is not a group.",
          "Associativity is often inherited from a familiar operation. For example, rational multiplication is already associative, so you do not need to re-prove it from scratch unless the instructor expects it.",
          "Abelian is an extra property, not part of the group definition. A group may be non-abelian and still be a valid group.",
        ]) +
        callout(
          "success",
          "Exam strategy",
          "Write the four axioms as four separate headings. Examiners like seeing the checklist clearly."
        ),
      formulas: formulaGrid([
        {
          title: "Group definition",
          formula: "(G, *) is a group if closure, associativity, identity, and inverse all hold",
          symbols: "<code>G</code> is the set and <code>*</code> is the operation.",
          when: "Use when verifying or recalling the group axioms.",
          mistake: "Commutativity is not required unless the question asks whether the group is abelian.",
        },
        {
          title: "Inverse condition",
          formula: "For each a in G, there exists a<sup>-1</sup> in G such that aa<sup>-1</sup> = a<sup>-1</sup>a = e",
          symbols: "<code>e</code> is the identity element.",
          when: "Use to verify the inverse axiom in multiplicative notation.",
          mistake: "An inverse outside the set does not count.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why nonzero rationals under multiplication form a group",
          steps: [
            "Closure: product of two nonzero rationals is a nonzero rational.",
            "Associativity: inherited from ordinary multiplication.",
            "Identity: 1 belongs to the set and leaves every element unchanged.",
            "Inverse: for nonzero rational <code>a</code>, the inverse is <code>1/a</code>, which is still a nonzero rational.",
          ],
          result: "Therefore <code>Q*</code> under multiplication is a group.",
        },
        {
          title: "Why all nonzero elements of Z6 under multiplication do not form a group",
          steps: [
            "Consider the set <code>{1,2,3,4,5}</code> under multiplication modulo 6.",
            "Compute <code>2 * 3 = 6 equiv 0 mod 6</code>.",
            "But 0 is not in the set, so closure already fails.",
            "Hence the set is not a group.",
          ],
          result: "One failed axiom is enough to reject group structure.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Group Tutorial 1",
          title: "Q* under multiplication",
          question: "Prove that the set of nonzero rational numbers is a group under multiplication.",
          start: "Use the four-axiom checklist as subheadings.",
          answer: "Check closure, associativity, identity 1, and inverse <code>1/q</code> for each nonzero rational <code>q</code>.",
        },
        {
          pattern: "DPP Modular group style",
          title: "Z5* under multiplication",
          question: "Why does <code>{1,2,3,4}</code> modulo 5 work as a group under multiplication?",
          start: "Use a multiplication table or inverse search modulo 5.",
          answer: "Because 5 is prime, every nonzero class has an inverse modulo 5, closure holds, identity is 1, and associativity comes from integer multiplication.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A group is a nonempty set G together with a binary operation * satisfying four axioms.",
        "First, closure: for all a and b in G, the product a*b belongs to G.",
        "Second, associativity: for all a, b, c in G, we have (a*b)*c = a*(b*c).",
        "Third, there exists an identity element e in G such that ae = ea = a for all a in G.",
        "Fourth, every element a in G has an inverse a^-1 in G such that aa^-1 = a^-1a = e.",
        "If in addition ab = ba for all a and b, the group is called abelian.",
      ]),
      extras:
        templateGrid([
          {
            title: "Group axiom proof template",
            when: "Use whenever the question asks 'prove this is a group'.",
            steps: [
              "State closure and verify it.",
              "State associativity or cite it from the underlying operation.",
              "Identify the identity element and check both sides.",
              "Find the inverse of an arbitrary element and verify it stays in the set.",
            ],
            note: "If the question asks whether the group is abelian, check commutativity at the end.",
          },
        ]) +
        callout(
          "trap",
          "MCQ Trap",
          "A set can have an identity and some inverses but still fail to be a group because closure or associativity fails."
        ),
    },
    {
      id: "addition-modulo-groups",
      title: "4.2 Addition Modulo Groups",
      importance: "Important for Exam",
      intro:
        "Addition modulo n gives one of the cleanest group examples and introduces cyclic behavior naturally.",
      intuition: paragraphs([
        "Imagine a clock with n positions. Adding modulo n means moving forward and wrapping around after the last point.",
        "Because wrap-around addition never leaves the clock and every move can be undone by moving backward, it forms a group.",
      ]),
      definitions: definitionGrid([
        { term: "Modulo n", meaning: "Two integers are equivalent modulo n if they differ by a multiple of n.", example: "<code>14 equiv 2 mod 12</code>." },
        { term: "Residue class", meaning: "One of the distinct values <code>0,1,...,n-1</code> modulo n.", example: "These represent all integer classes mod n." },
        { term: "Cyclic group", meaning: "A group generated by repeatedly applying the operation to one element.", example: "<code>Z_n</code> under addition is cyclic." },
        { term: "Generator", meaning: "An element whose repeated operation produces every group element.", example: "1 generates <code>Z_n</code> under addition." },
      ]),
      theory:
        paragraphs([
          "The set <code>Z_n = {0,1,...,n-1}</code> under addition modulo n is always an abelian group.",
          "Identity is 0 because <code>a + 0 equiv a</code>. The inverse of <code>a</code> is <code>n-a</code> modulo n, with 0 being its own inverse.",
          "The order of element <code>a</code> in additive notation is <code>n / gcd(n,a)</code>. This tells you exactly which elements are generators: those with <code>gcd(a,n)=1</code>.",
        ]),
      formulas: formulaGrid([
        {
          title: "Additive inverse",
          formula: "Inverse of a in Z_n is n - a (mod n)",
          symbols: "If <code>a=0</code>, the inverse is 0 itself.",
          when: "Use while proving group structure or solving inverse questions.",
          mistake: "Do not use multiplicative inverse ideas in additive groups.",
        },
        {
          title: "Order in additive group",
          formula: "ord(a) = n / gcd(n, a)",
          symbols: "<code>ord(a)</code> means the smallest positive k with <code>ka equiv 0 mod n</code>.",
          when: "Use to find whether an element generates <code>Z_n</code>.",
          mistake: "Students often think the order is always n. That is true only for generators.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Generators of Z12",
          steps: [
            "An element <code>a</code> generates <code>Z12</code> if <code>gcd(a,12)=1</code>.",
            "The elements coprime to 12 are 1, 5, 7, and 11.",
            "Each of these has order 12 in additive notation.",
            "Therefore these are the generators of <code>Z12</code>.",
          ],
          result: "Element 4 is not a generator because <code>gcd(4,12)=4</code>.",
        },
        {
          title: "Order of 21 in Z30",
          steps: [
            "Use <code>ord(21) = 30 / gcd(30,21)</code>.",
            "Since <code>gcd(30,21)=3</code>, the order is <code>30/3 = 10</code>.",
            "So ten additions of 21 modulo 30 return to 0.",
          ],
          result: "Order of 21 is 10.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Tutorial Sheet 2",
          title: "Is 4 a generator of Z12?",
          question: "Determine whether element 4 generates <code>Z12</code> under addition modulo 12.",
          start: "Either list multiples of 4 modulo 12 or use the gcd formula.",
          answer: "No. The multiples are <code>4,8,0</code>, so only three elements appear. Also <code>ord(4)=12/gcd(12,4)=3</code>.",
        },
        {
          pattern: "Generator listing",
          title: "Generators of Z24",
          question: "Find all generators of <code>Z24</code> under addition modulo 24.",
          start: "Look for elements relatively prime to 24.",
          answer: "The generators are 1, 5, 7, 11, 13, 17, 19, and 23.",
        },
      ]),
      examAnswer: examAnswerBox([
        "The set <code>Z_n = {0,1,...,n-1}</code> under addition modulo n forms an abelian group.",
        "Closure and associativity follow from integer addition.",
        "The identity element is 0, since <code>a + 0 equiv a mod n</code>.",
        "The inverse of element a is <code>n-a</code> modulo n.",
        "This group is cyclic because the element 1 generates all residue classes.",
        "In general, an element a generates <code>Z_n</code> if and only if <code>gcd(a,n)=1</code>.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students sometimes search for multiplicative inverses in an additive group. Under addition modulo n, the identity is 0, not 1."
        ),
    },
    {
      id: "multiplication-modulo-groups",
      title: "4.3 Multiplication Modulo Groups",
      importance: "Important for Exam",
      intro:
        "Multiplication modulo n is more delicate than addition because not every nonzero element necessarily has an inverse.",
      intuition: paragraphs([
        "Under multiplication modulo a prime, every nonzero element behaves nicely and has an inverse. Under multiplication modulo a composite number, some nonzero elements may fail to have inverses.",
        "That is why the right multiplicative group is usually <code>U(n)</code> or <code>Z_n^*</code>, the set of units modulo n.",
      ]),
      definitions: definitionGrid([
        { term: "Unit", meaning: "An element that has a multiplicative inverse in the ring or modulo system.", example: "5 is a unit mod 6 because <code>5*5 equiv 1</code>." },
        { term: "U(n)", meaning: "The set of invertible residue classes modulo n.", example: "<code>U(10) = {1,3,7,9}</code>." },
        { term: "Relatively prime", meaning: "Two integers whose gcd is 1.", example: "Only those classes are units modulo n." },
      ]),
      theory:
        paragraphs([
          "An element <code>a</code> has a multiplicative inverse modulo n exactly when <code>gcd(a,n)=1</code>.",
          "Therefore the nonzero classes modulo a prime <code>p</code> form a multiplicative group of order <code>p-1</code>. But for composite n, the full set of nonzero classes may fail closure or inverse existence.",
          "The correct multiplicative group modulo n is <code>U(n)</code>, not necessarily all nonzero classes.",
        ]),
      formulas: formulaGrid([
        {
          title: "Inverse criterion",
          formula: "a has an inverse mod n iff gcd(a, n) = 1",
          symbols: "This comes from Bezout's identity.",
          when: "Use to decide membership in <code>U(n)</code>.",
          mistake: "Nonzero is not enough when n is composite.",
        },
        {
          title: "Prime modulus case",
          formula: "Z_p* = {1,2,...,p-1}",
          symbols: "When p is prime, every nonzero class is invertible.",
          when: "Use in primitive root and Diffie-Hellman questions.",
          mistake: "This fails for composite n.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why Z5* is a group",
          steps: [
            "The set is <code>{1,2,3,4}</code> modulo 5.",
            "Since 5 is prime, each nonzero element is relatively prime to 5 and has an inverse.",
            "Identity is 1, and associativity comes from integer multiplication.",
            "Hence it forms a group under multiplication modulo 5.",
          ],
          result: "This is the standard prime-modulus example.",
        },
        {
          title: "Why nonzero classes mod 6 fail",
          steps: [
            "Take nonzero elements <code>{1,2,3,4,5}</code> modulo 6.",
            "The product <code>2*3 equiv 0 mod 6</code>.",
            "Because 0 is not in the set, closure fails.",
            "Also 2 and 3 have no inverses modulo 6 because they are not coprime to 6.",
          ],
          result: "So the full nonzero set is not a multiplicative group.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Group Theory Tutorial 1",
          title: "Construct U(10)",
          question: "Find the units modulo 10 and form the group.",
          start: "Select numbers from 0 to 9 that are coprime to 10.",
          answer: "The units are 1, 3, 7, and 9, so <code>U(10) = {1,3,7,9}</code>.",
        },
        {
          pattern: "Rings and fields warm-up",
          title: "Inverse in Z6",
          question: "Does 5 have a multiplicative inverse in <code>Z6</code>? Does 2?",
          start: "Check products modulo 6 or use gcd.",
          answer: "5 is its own inverse because <code>5*5 equiv 1</code>. Element 2 has no inverse because <code>gcd(2,6) != 1</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Under multiplication modulo n, not every nonzero element need have an inverse.",
        "An element a has a multiplicative inverse modulo n if and only if <code>gcd(a,n)=1</code>.",
        "Therefore the multiplicative group modulo n is the set <code>U(n)</code> of units modulo n.",
        "If p is prime, then every nonzero class modulo p is invertible, so <code>Z_p^*</code> forms a group of order <code>p-1</code>.",
        "If n is composite, the set of all nonzero classes may fail closure or inverse existence.",
        "Hence care is required when forming multiplicative modulo groups.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "In modulo arithmetic, 'nonzero' and 'invertible' are not the same unless the modulus is prime."
        ),
    },
    {
      id: "other-groups",
      title: "4.4 Other Important Groups",
      importance: "Important for Exam",
      intro:
        "This subtopic broadens your group vocabulary beyond numbers: symmetries, permutations, and matrices are all group examples.",
      intuition: paragraphs([
        "A square can be rotated or flipped, and the composition of those motions forms a group. This is the dihedral group idea.",
        "A permutation is just a rearrangement of a set, and composing rearrangements forms another group. Matrix groups work similarly under multiplication, provided inverses exist.",
      ]),
      definitions: definitionGrid([
        { term: "Permutation", meaning: "A bijection from a set to itself.", example: "Reordering labels of a finite set." },
        { term: "Dihedral group", meaning: "The group of symmetries of a regular polygon.", example: "<code>D4</code> for the square." },
        { term: "GL2(R)", meaning: "The set of invertible 2 x 2 real matrices under multiplication.", example: "Determinant nonzero." },
        { term: "SL2(R)", meaning: "The set of 2 x 2 real matrices with determinant 1 under multiplication.", example: "A subgroup of GL2(R)." },
      ]),
      theory:
        paragraphs([
          "Permutation groups are usually non-abelian because the order of actions matters. Performing swap A then swap B may give a different result from performing B then A.",
          "Dihedral groups contain rotations and reflections. Rotations commute with each other, but reflections and rotations generally do not commute.",
          "Matrix groups rely on invertibility. A nonzero determinant guarantees that the matrix inverse exists and stays in the set when appropriate.",
        ]),
      formulas: formulaGrid([
        {
          title: "Invertible matrix criterion",
          formula: "A is in GL2(R) iff det(A) != 0",
          symbols: "The determinant decides whether the inverse exists.",
          when: "Use while checking group membership for matrix groups.",
          mistake: "Nonzero entries are not enough; determinant must be nonzero.",
        },
        {
          title: "Permutation composition",
          formula: "(sigma o tau)(x) = sigma(tau(x))",
          symbols: "Apply the rightmost permutation first.",
          when: "Use in permutation calculation questions.",
          mistake: "Students often compose left-to-right by accident.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why D4 is non-abelian",
          steps: [
            "Take a rotation <code>r</code> and a reflection <code>s</code> of a square.",
            "Compute <code>rs</code> and <code>sr</code> by applying the motions in order.",
            "They send vertices differently, so the results are not equal.",
            "Therefore <code>D4</code> is a non-abelian group.",
          ],
          result: "Order of operations matters in symmetry groups.",
        },
        {
          title: "Why GL2(R) is a group",
          steps: [
            "Closure: product of invertible matrices is invertible.",
            "Associativity: matrix multiplication is associative.",
            "Identity: the identity matrix belongs to the set.",
            "Inverse: every matrix in the set has an inverse, by definition of invertible.",
          ],
          result: "Hence <code>GL2(R)</code> is a group under multiplication.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Group Theory Tutorial 1",
          title: "Permutation order matters",
          question: "Given two permutations on a three-symbol set, why can <code>sigma1 o sigma2</code> differ from <code>sigma2 o sigma1</code>?",
          start: "Track one symbol through the two compositions.",
          answer: "Because the first permutation changes the input for the second. If the images differ for even one symbol, the compositions are different, so the group is non-abelian.",
        },
        {
          pattern: "Matrix group proof",
          title: "SL2(R)",
          question: "Why does determinant 1 ensure closure in <code>SL2(R)</code>?",
          start: "Use determinant multiplication rule.",
          answer: "If <code>det(A)=1</code> and <code>det(B)=1</code>, then <code>det(AB)=det(A)det(B)=1</code>, so the product stays in the set.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Important examples of groups include permutation groups, dihedral groups, and matrix groups.",
        "The dihedral group of a polygon consists of all rotations and reflections of that polygon under composition.",
        "Permutation groups consist of bijections from a set to itself under composition.",
        "The group <code>GL2(R)</code> consists of all invertible 2 x 2 real matrices under multiplication.",
        "The group <code>SL2(R)</code> consists of all 2 x 2 real matrices with determinant 1 under multiplication.",
        "Many of these groups are non-abelian because the order of composition matters.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "In permutation and function composition, always apply the rightmost map first."
        ),
    },
    {
      id: "order-element-group",
      title: "4.5 Order of an Element and Order of a Group",
      importance: "Important for Exam",
      intro:
        "Order measures repetition: how many times must you apply an element before you return to the identity?",
      intuition: paragraphs([
        "If a group element acts like a motion, its order tells you after how many repeats you come back to where you started.",
        "For the whole group, order simply means the number of elements in the group.",
      ]),
      definitions: definitionGrid([
        { term: "Order of a group", meaning: "The number of elements in the group.", example: "<code>|Z13*| = 12</code>." },
        { term: "Order of an element", meaning: "The smallest positive integer k such that <code>a^k = e</code> in multiplicative notation or <code>ka = 0</code> in additive notation.", example: "Order of 21 in <code>Z30</code> under addition is 10." },
        { term: "Identity", meaning: "The neutral element of the group.", example: "0 in additive groups and 1 in multiplicative groups." },
      ]),
      theory:
        paragraphs([
          "Element order is always a positive integer in finite groups. For additive groups modulo n, it can often be computed using gcd. For multiplicative groups, repeated powers are used.",
          "A useful fact, proved later through Lagrange's theorem, is that the order of an element divides the order of the finite group.",
        ]),
      formulas: formulaGrid([
        {
          title: "Additive order in Z_n",
          formula: "ord(a) = n / gcd(n, a)",
          symbols: "Applies to the group under addition modulo n.",
          when: "Use in generator and order questions for additive cyclic groups.",
          mistake: "Do not apply this formula to multiplicative groups.",
        },
        {
          title: "Power test",
          formula: "ord(a) = smallest positive k with a^k = e",
          symbols: "Use multiplication repeatedly until identity appears.",
          when: "Use in finite multiplicative groups such as <code>Z_p*</code>.",
          mistake: "You need the smallest positive such k, not just any k.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Order of 2 in Z13*",
          steps: [
            "Compute powers modulo 13: <code>2,4,8,3,6,12,11,9,5,10,7,1</code>.",
            "The first time identity 1 appears is at exponent 12.",
            "Therefore <code>ord(2)=12</code>.",
          ],
          result: "So 2 is a generator of <code>Z13*</code>.",
        },
        {
          title: "Possible orders in a group of order 33",
          steps: [
            "By Lagrange's theorem, the order of an element must divide 33.",
            "The positive divisors are 1, 3, 11, and 33.",
            "If the element is not identity and <code>x^11 != e</code>, then order cannot be 1 or 11.",
            "So the possible order is 3 or 33.",
          ],
          result: "The theorem removes impossible values quickly.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Tutorial Sheet 2",
          title: "Order in Z30",
          question: "Find the order of 21 in <code>Z30</code> under addition modulo 30.",
          start: "Use the additive order formula.",
          answer: "<code>ord(21)=30/gcd(30,21)=10</code>.",
        },
        {
          pattern: "Primitive element warm-up",
          title: "Power table",
          question: "Compute powers of 2 modulo 13 and identify the order.",
          start: "Multiply by 2 repeatedly and reduce modulo 13 each time.",
          answer: "Identity appears at power 12, so the order is 12.",
        },
      ]),
      examAnswer: examAnswerBox([
        "The order of a finite group is the number of elements in the group.",
        "The order of an element a is the smallest positive integer k such that <code>a^k = e</code> in multiplicative notation.",
        "In additive notation, it is the smallest positive integer k such that <code>ka = 0</code>.",
        "The order of an element measures how many repetitions are needed to return to the identity.",
        "In a finite group, the order of an element divides the order of the group.",
        "This concept is fundamental in cyclic groups, generators, and primitive elements.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "Group order and element order are different. One counts the whole set; the other counts repetition of a single element."
        ),
    },
    {
      id: "cyclic-groups",
      title: "4.6 Cyclic Groups",
      importance: "Important for Exam",
      intro:
        "A cyclic group is generated by one element. This is one of the most structured and easy-to-handle group types.",
      intuition: paragraphs([
        "If one element can produce the whole group by repeated operation, the group is cyclic. So a single generator contains the full pattern of the group.",
        "Clock arithmetic under addition is the standard finite example. Integers under addition are the standard infinite example.",
      ]),
      definitions: definitionGrid([
        { term: "Cyclic group", meaning: "A group generated by a single element.", example: "<code>G = <a></code>." },
        { term: "Generator", meaning: "An element whose repeated powers or multiples produce every group element.", example: "1 generates <code>Z_n</code> under addition." },
        { term: "Generated subgroup", meaning: "The set of all powers or multiples of an element.", example: "<code><a></code>." },
      ]),
      theory:
        paragraphs([
          "Every cyclic group is abelian because powers or multiples of the same generator commute naturally.",
          "A finite cyclic group of order n has exactly <code>phi(n)</code> generators, where <code>phi</code> is Euler's totient function.",
          "Not every abelian group is cyclic. This is an important one-way implication.",
        ]),
      formulas: formulaGrid([
        {
          title: "Cyclic notation",
          formula: "G = <a> = { ..., a^-2, a^-1, e, a, a^2, ... }",
          symbols: "In additive notation, use <code><a> = {ka : k in Z}</code>.",
          when: "Use while naming the subgroup generated by an element.",
          mistake: "Do not mix additive and multiplicative notation in the same solution carelessly.",
        },
        {
          title: "Number of generators",
          formula: "Finite cyclic group of order n has phi(n) generators",
          symbols: "<code>phi(n)</code> counts integers from 1 to n that are coprime to n.",
          when: "Use when finding all generators of <code>Z_n</code>.",
          mistake: "Only applies to cyclic groups, not arbitrary groups.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why every cyclic group is abelian",
          steps: [
            "Let <code>G = <a></code> and take any two elements <code>a^m</code> and <code>a^n</code>.",
            "Then <code>a^m a^n = a^(m+n)</code>.",
            "Also <code>a^n a^m = a^(n+m)</code>.",
            "Since integer addition commutes, the two are equal.",
          ],
          result: "Hence every cyclic group is abelian.",
        },
        {
          title: "Why D5 is not cyclic",
          steps: [
            "The group <code>D5</code> has order 10.",
            "Its rotations have order dividing 5 and its reflections have order 2.",
            "No element has order 10.",
            "Therefore no element generates the whole group, so <code>D5</code> is not cyclic.",
          ],
          result: "This matches the tutorial-sheet style question.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Tutorial Sheet 2",
          title: "Generators of Z24",
          question: "Find all distinct generators of <code>Z24</code>.",
          start: "Select elements from 0 to 23 that are coprime to 24.",
          answer: "Generators are 1, 5, 7, 11, 13, 17, 19, and 23.",
        },
        {
          pattern: "Concept question",
          title: "Abelian versus cyclic",
          question: "Is every abelian group cyclic?",
          start: "Look for a counterexample.",
          answer: "No. For example, <code>Z2 x Z2</code> is abelian but not cyclic.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A group G is called cyclic if there exists an element a in G such that every element of G is a power of a, or a multiple of a in additive notation.",
        "Such an element a is called a generator of the group.",
        "Examples include the integers under addition and <code>Z_n</code> under addition modulo n.",
        "Every cyclic group is abelian because powers of the same element commute.",
        "A finite cyclic group of order n has exactly <code>phi(n)</code> generators.",
        "However, not every abelian group is cyclic.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students remember 'cyclic implies abelian' and wrongly reverse it to 'abelian implies cyclic'. The reverse is false."
        ),
    },
    {
      id: "lagrange-theorem",
      title: "4.7 Lagrange Theorem and Corollaries",
      importance: "Important for Exam",
      intro:
        "Lagrange theorem is the main counting theorem in finite group theory and powers many quick exam conclusions.",
      intuition: paragraphs([
        "A subgroup cuts the group into equal-sized pieces called cosets. Because the whole group is partitioned into copies of the subgroup, the subgroup size must divide the group size.",
        "This one theorem immediately tells you which element orders are possible and why prime-order groups are cyclic.",
      ]),
      definitions: definitionGrid([
        { term: "Subgroup", meaning: "A subset of a group that is itself a group under the same operation.", example: "Even integers inside integers under addition." },
        { term: "Coset", meaning: "A translate of a subgroup by a group element.", example: "<code>aH = {ah : h in H}</code>." },
        { term: "Index", meaning: "The number of distinct cosets of a subgroup in the group.", example: "How many subgroup-sized pieces fill the group." },
      ]),
      theory:
        paragraphs([
          "Lagrange theorem states: if H is a subgroup of a finite group G, then <code>|H|</code> divides <code>|G|</code>.",
          "A standard corollary is that the order of any element divides the order of the group, because the subgroup generated by that element has size equal to the element order.",
          "Another corollary is that every group of prime order is cyclic: any non-identity element must have order dividing the prime and hence equal to the prime itself.",
        ]),
      formulas: formulaGrid([
        {
          title: "Lagrange theorem",
          formula: "|H| divides |G|",
          symbols: "<code>H</code> is a subgroup of finite group <code>G</code>.",
          when: "Use to test possible subgroup orders or element orders.",
          mistake: "The converse is false: if d divides |G|, a subgroup of order d need not exist in every group.",
        },
        {
          title: "Element-order corollary",
          formula: "ord(a) divides |G|",
          symbols: "The subgroup generated by a has size <code>ord(a)</code>.",
          when: "Use to reject impossible element orders quickly.",
          mistake: "It gives necessary conditions, not full existence.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why a group of order 30 cannot have an element of order 8",
          steps: [
            "If an element had order 8, then by the corollary 8 would divide 30.",
            "But 8 does not divide 30.",
            "Therefore no such element can exist.",
          ],
          result: "This is a classic one-line Lagrange application.",
        },
        {
          title: "Prime-order group is cyclic",
          steps: [
            "Let <code>|G| = p</code> where p is prime, and choose <code>a != e</code>.",
            "The order of <code>a</code> divides p by Lagrange theorem.",
            "It cannot be 1 because <code>a != e</code>.",
            "So it must be p, which means a generates the whole group.",
          ],
          result: "Hence every group of prime order is cyclic.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Tutorial Sheet 2",
          title: "Possible element orders in group of order 33",
          question: "List the possible positive orders of an element in a group of order 33.",
          start: "Take all divisors of 33.",
          answer: "Possible orders are 1, 3, 11, and 33.",
        },
        {
          pattern: "Corollary use",
          title: "Element order test",
          question: "If <code>a^m = e</code>, what can you say about the order of a?",
          start: "Use the fact that the order is the smallest positive exponent giving identity.",
          answer: "The order of a must divide m.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Lagrange theorem states that if H is a subgroup of a finite group G, then the order of H divides the order of G.",
        "The proof is based on the fact that the left cosets of H in G partition the group and each coset has the same number of elements as H.",
        "A major corollary is that the order of any element of a finite group divides the order of the group.",
        "Another corollary is that every group of prime order is cyclic.",
        "The theorem is used to rule out impossible subgroup orders and impossible element orders.",
        "However, the converse statement is not always true.",
      ]),
      extras:
        templateGrid([
          {
            title: "Lagrange-style proof template",
            when: "Use when the question asks for a divisibility conclusion from subgroup or element order.",
            steps: [
              "Identify the subgroup involved, often <code><a></code>.",
              "Apply Lagrange theorem to obtain a divisibility relation.",
              "Translate that relation into the required conclusion.",
            ],
            note: "For prime-order groups, choose any non-identity element after applying the theorem.",
          },
        ]) +
        callout(
          "trap",
          "MCQ Trap",
          "From 'd divides |G|' you cannot automatically conclude that G has an element or subgroup of order d."
        ),
    },
    {
      id: "ring-axioms",
      title: "4.8 Axioms of Ring Theory",
      importance: "Important for Exam",
      intro:
        "A ring has two operations. Addition behaves like an abelian group, while multiplication is associative and distributes over addition.",
      intuition: paragraphs([
        "A ring is like a world where you can add, subtract, and multiply, but division may fail.",
        "This makes rings more flexible than fields and more complicated than groups.",
      ]),
      definitions: definitionGrid([
        { term: "Ring", meaning: "A set with addition and multiplication where addition forms an abelian group, multiplication is associative, and distributive laws hold.", example: "Integers form a ring." },
        { term: "Commutative ring", meaning: "A ring in which multiplication also commutes.", example: "Integers are commutative; matrices are not." },
        { term: "Zero divisor", meaning: "A nonzero element a such that <code>ab = 0</code> for some nonzero b.", example: "Exists in many modular rings with composite modulus." },
        { term: "Unit", meaning: "An element having a multiplicative inverse.", example: "1 and -1 in the integers." },
        { term: "Integral domain", meaning: "A commutative ring with identity and no zero divisors.", example: "The integers." },
      ]),
      theory:
        paragraphs([
          "In a ring, addition must always form an abelian group. That means additive identity and additive inverses are guaranteed.",
          "Multiplicative inverses are not required for all nonzero elements. This is the main difference between a general ring and a field.",
          "Matrix rings are important examples because they are rings but usually not fields and not commutative under multiplication.",
        ]),
      formulas: formulaGrid([
        {
          title: "Distributive laws",
          formula: "a(b + c) = ab + ac, &nbsp;&nbsp; (a + b)c = ac + bc",
          symbols: "Multiplication distributes over addition on both sides.",
          when: "Use while verifying ring structure.",
          mistake: "Associativity of multiplication does not replace distributivity.",
        },
        {
          title: "Additive group condition",
          formula: "(R, +) is an abelian group",
          symbols: "This guarantees 0 and additive inverses.",
          when: "Use as the first item in ring proofs.",
          mistake: "A ring proof that skips additive inverses is incomplete.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why M2(Z) is a ring",
          steps: [
            "2 x 2 integer matrices are closed under matrix addition and multiplication.",
            "Under addition they form an abelian group.",
            "Matrix multiplication is associative and distributes over matrix addition.",
            "Therefore <code>M2(Z)</code> is a ring.",
          ],
          result: "It is not a field because multiplication is not commutative and many matrices are not invertible.",
        },
        {
          title: "Why Z6 is not a field",
          steps: [
            "The ring structure exists under addition and multiplication modulo 6.",
            "But nonzero element 2 has no multiplicative inverse modulo 6.",
            "Hence not every nonzero element is a unit.",
            "Therefore <code>Z6</code> is not a field.",
          ],
          result: "The correct reason is missing inverses, not just 'because 6 is composite' unless you explain why that matters.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Rings and Fields",
          title: "Is M2(Z) commutative under multiplication?",
          question: "Check whether matrix multiplication commutes in <code>M2(Z)</code>.",
          start: "Try a simple counterexample using elementary matrices.",
          answer: "No. For example, choose matrices A and B such that <code>AB != BA</code>. Therefore multiplication is not commutative.",
        },
        {
          pattern: "DPP Z6 field test",
          title: "Units in Z6",
          question: "Find one invertible and one non-invertible nonzero element in <code>Z6</code>.",
          start: "Use gcd with 6.",
          answer: "5 is invertible because <code>gcd(5,6)=1</code>. Element 2 is not invertible because <code>gcd(2,6)=2</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A ring is a set R equipped with two operations, addition and multiplication.",
        "Under addition, R forms an abelian group.",
        "Multiplication in a ring is associative and distributes over addition on both sides.",
        "A ring need not have multiplicative inverses for all nonzero elements.",
        "If multiplication is also commutative, the ring is called a commutative ring.",
        "Rings generalize arithmetic structures such as integers, matrices, and polynomial systems.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students say a ring must have multiplicative inverses for all nonzero elements. That is the definition of a field, not a general ring."
        ),
    },
    {
      id: "polynomial-rings",
      title: "4.9 Polynomial Rings",
      importance: "Important for Exam",
      intro:
        "Polynomial rings extend a coefficient ring by allowing powers of x with coefficients from that ring.",
      intuition: paragraphs([
        "A polynomial ring behaves like ordinary polynomial algebra, except all coefficients live in a chosen ring such as <code>Z5</code> or <code>Z12</code>.",
        "The key exam habit is to reduce coefficients modulo n after every addition or multiplication when required.",
      ]),
      definitions: definitionGrid([
        { term: "Polynomial ring", meaning: "The set of all polynomials with coefficients from a ring R.", example: "<code>R[x]</code>." },
        { term: "Degree", meaning: "The highest exponent with nonzero coefficient.", example: "If leading coefficient becomes 0 modulo n, degree may drop." },
        { term: "Leading coefficient", meaning: "The coefficient of the highest-degree term.", example: "Important in field and factor questions." },
      ]),
      theory:
        paragraphs([
          "Polynomial addition and multiplication are performed as usual, but coefficient arithmetic happens inside the coefficient ring.",
          "If the coefficient ring has zero divisors, polynomial behavior can differ from the familiar field case. For example, units in polynomial rings over modular systems can behave unexpectedly.",
          "In most exam computations, the main challenge is careful coefficient reduction after combining like terms.",
        ]),
      formulas: formulaGrid([
        {
          title: "Polynomial addition",
          formula: "(a_0 + a_1x + ... ) + (b_0 + b_1x + ... ) = (a_0+b_0) + (a_1+b_1)x + ...",
          symbols: "Each coefficient sum is taken in the base ring.",
          when: "Use in straightforward polynomial addition questions.",
          mistake: "Reduce each coefficient modulo n if the ring is <code>Z_n</code>.",
        },
        {
          title: "Polynomial multiplication",
          formula: "(sum a_i x^i)(sum b_j x^j) = sum (sum a_i b_j) x^(i+j)",
          symbols: "Collect like powers after multiplying all term pairs.",
          when: "Use in product questions in <code>Z_n[x]</code>.",
          mistake: "Do not forget coefficient reduction after combining terms.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Add in Z5[x]",
          steps: [
            "Take <code>(3x^2 + 2x - 4) + (4x^2 + 2)</code> in <code>Z5[x]</code>.",
            "First combine like terms: <code>7x^2 + 2x - 2</code>.",
            "Reduce coefficients modulo 5: <code>7 equiv 2</code> and <code>-2 equiv 3</code>.",
            "So the result is <code>2x^2 + 2x + 3</code>.",
          ],
          result: "Always reduce the final coefficients modulo 5.",
        },
        {
          title: "Why R[x] is not usually a field",
          steps: [
            "Consider the polynomial <code>x</code> in <code>R[x]</code>.",
            "If <code>x</code> had a multiplicative inverse in the polynomial ring, there would be polynomial <code>p(x)</code> with <code>x p(x)=1</code>.",
            "But the left side has degree at least 1 unless <code>p(x)=0</code>, and the right side has degree 0.",
            "So such an inverse cannot exist.",
          ],
          result: "Hence a polynomial ring over a nontrivial ring is not a field.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Polynomial computations",
          title: "Multiply in Z5[x]",
          question: "Multiply <code>(3x^2 + 2x - 4)(4x^2 + 2)</code> in <code>Z5[x]</code>.",
          start: "Expand normally, then reduce each coefficient modulo 5.",
          answer: "After expansion and reduction, the polynomial becomes <code>2x^4 + 3x^3 + 0x^2 + 4x + 2</code>.",
        },
        {
          pattern: "Degree question",
          title: "State the degree",
          question: "What is the degree of <code>4x^3 - 2x + 7</code> in <code>Z5[x]</code>?",
          start: "Reduce coefficients first if needed and then look at the highest nonzero power.",
          answer: "The degree is 3 because the leading coefficient 4 remains nonzero modulo 5.",
        },
      ]),
      examAnswer: examAnswerBox([
        "The polynomial ring <code>R[x]</code> consists of all polynomials in x with coefficients from the ring R.",
        "Addition and multiplication are defined termwise and by distributivity, respectively.",
        "When R is a modular ring such as <code>Z_n</code>, all coefficient operations are performed modulo n.",
        "The degree of a polynomial is the highest exponent with nonzero coefficient.",
        "In general, <code>R[x]</code> is a ring but not a field because nonconstant polynomials such as x do not have multiplicative inverses.",
        "Polynomial rings are central in algebra and coding-style modular arithmetic questions.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "A coefficient like -4 in <code>Z5[x]</code> is the same as 1. Reduce before finalizing the answer."
        ),
    },
    {
      id: "field-axioms",
      title: "4.10 Axioms of Fields",
      importance: "Important for Exam",
      intro:
        "A field is a ring where division by every nonzero element is possible.",
      intuition: paragraphs([
        "Fields are the cleanest arithmetic systems. You can add, subtract, multiply, and divide by any nonzero element.",
        "Rings may have zero divisors or non-invertible nonzero elements. Fields do not.",
      ]),
      definitions: definitionGrid([
        { term: "Field", meaning: "A commutative ring with identity in which every nonzero element has a multiplicative inverse.", example: "Rational numbers, real numbers, and <code>Z_p</code> for prime p." },
        { term: "Characteristic", meaning: "The smallest positive integer n such that <code>n*1 = 0</code>, if it exists.", example: "<code>Z_p</code> has characteristic p." },
        { term: "Finite field", meaning: "A field with finitely many elements.", example: "<code>F3</code> or <code>Z3</code>." },
      ]),
      theory:
        paragraphs([
          "A field is automatically a commutative ring, but with the extra property that every nonzero element is a unit.",
          "The standard modular example is <code>Z_p</code> when p is prime. If n is composite, then <code>Z_n</code> is not a field because some nonzero classes fail to have inverses.",
          "Fields are especially important for linear algebra, coding theory, and polynomial algebra.",
        ]),
      formulas: formulaGrid([
        {
          title: "Field condition",
          formula: "Every nonzero a in F has a multiplicative inverse a^-1",
          symbols: "Zero is excluded from the inverse requirement.",
          when: "Use in field classification questions.",
          mistake: "Students sometimes try to find an inverse for 0. That is never required and never possible.",
        },
        {
          title: "Prime modulus test",
          formula: "Z_n is a field iff n is prime",
          symbols: "For basic modular rings in this course.",
          when: "Use in quick field-or-not questions.",
          mistake: "This does not say every finite field looks exactly like <code>Z_n</code>; it only handles the simple modular family here.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why Z6 is not a field",
          steps: [
            "Take nonzero element 2 in <code>Z6</code>.",
            "There is no <code>x</code> with <code>2x equiv 1 mod 6</code>.",
            "So 2 has no multiplicative inverse.",
            "Hence <code>Z6</code> is not a field.",
          ],
          result: "One failed nonzero inverse is enough.",
        },
        {
          title: "Why Z5 is a field",
          steps: [
            "Every nonzero element 1,2,3,4 is coprime to 5.",
            "Therefore each has a multiplicative inverse modulo 5.",
            "Addition and multiplication modulo 5 already satisfy the ring axioms.",
            "Hence <code>Z5</code> is a field.",
          ],
          result: "Prime modulus gives the clean field case.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Rings and Fields",
          title: "Field test",
          question: "Is <code>Q(sqrt(2)) = {a + b sqrt(2) : a,b in Q}</code> a field?",
          start: "Think about closure and whether nonzero elements have multiplicative inverses of the same form.",
          answer: "Yes. The inverse of <code>a + b sqrt(2)</code> is <code>(a - b sqrt(2)) / (a^2 - 2b^2)</code>, provided the denominator is nonzero.",
        },
        {
          pattern: "Prime modulus idea",
          title: "Quick classification",
          question: "Which of <code>Z18</code> and <code>Z3</code> is a field?",
          start: "Use the prime modulus test.",
          answer: "<code>Z3</code> is a field; <code>Z18</code> is not because 18 is composite.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A field is a commutative ring with identity such that every nonzero element has a multiplicative inverse.",
        "Thus addition, subtraction, multiplication, and division by nonzero elements are all possible in a field.",
        "Examples include the rational numbers, real numbers, complex numbers, and <code>Z_p</code> for prime p.",
        "A ring such as <code>Z6</code> is not a field because some nonzero elements do not have inverses.",
        "Fields are important because polynomial and linear algebra behavior is especially clean over fields.",
        "Therefore field axioms are stronger than ring axioms.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "A commutative ring with identity is not automatically a field. You still must check inverses for all nonzero elements."
        ),
    },
    {
      id: "primitive-elements",
      title: "4.11 Primitive Elements",
      importance: "Important for Exam",
      intro:
        "A primitive element or primitive root modulo p is a generator of the multiplicative group <code>Z_p*</code>.",
      intuition: paragraphs([
        "In a cyclic multiplicative group, one special element can produce every nonzero class by repeated powers. That special element is called primitive.",
        "Primitive roots are useful because discrete logarithms and Diffie-Hellman are built on the idea of powers of a generator.",
      ]),
      definitions: definitionGrid([
        { term: "Primitive root", meaning: "An element that generates the entire multiplicative group modulo p.", example: "If <code>ord(g)=p-1</code>, then g is primitive in <code>Z_p*</code>." },
        { term: "Discrete logarithm", meaning: "Given g and g^x mod p, recover x.", example: "Believed hard for suitable large parameters." },
        { term: "Order of an element", meaning: "Smallest positive k with <code>g^k equiv 1</code>.", example: "Primitive means this order is maximal." },
      ]),
      theory:
        paragraphs([
          "In <code>Z_p*</code> for prime p, the group order is <code>p-1</code>. An element is primitive exactly when its order equals <code>p-1</code>.",
          "A fast test uses prime factors of <code>p-1</code>. If for every prime divisor q of <code>p-1</code>, the value <code>g^((p-1)/q)</code> is not congruent to 1 mod p, then g is primitive.",
        ]),
      formulas: formulaGrid([
        {
          title: "Primitive root test",
          formula: "g is primitive mod p iff ord(g) = p - 1",
          symbols: "<code>p</code> is prime and <code>g</code> belongs to <code>Z_p*</code>.",
          when: "Use while testing candidates such as 2, 3, or 4 modulo a prime.",
          mistake: "You must work in the multiplicative group, not under addition.",
        },
        {
          title: "Factor test",
          formula: "g^((p-1)/q) not equiv 1 (mod p) for every prime factor q of p-1",
          symbols: "This avoids computing all powers from scratch.",
          when: "Use for efficient primitive root testing.",
          mistake: "Check only prime divisors of <code>p-1</code>, not every divisor.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Test 2 modulo 13",
          steps: [
            "The group <code>Z13*</code> has order 12.",
            "Compute powers of 2 modulo 13 until 1 appears: it first appears at exponent 12.",
            "Therefore <code>ord(2)=12</code>.",
            "Hence 2 is a primitive element modulo 13.",
          ],
          result: "This is the exact table-style DPP pattern.",
        },
        {
          title: "Use factor test for 3 modulo 13",
          steps: [
            "Prime factors of 12 are 2 and 3.",
            "Compute <code>3^6 mod 13</code> and <code>3^4 mod 13</code>.",
            "If neither is 1 modulo 13, then the order is not a proper divisor 6 or 4 and must be 12.",
            "So 3 is primitive if both tests pass.",
          ],
          result: "This is faster than listing all powers in larger examples.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Primitive Element",
          title: "Primitive root test",
          question: "Test whether 4 is primitive modulo 11.",
          start: "Since <code>|Z11*|=10</code>, factor 10 into prime divisors 2 and 5.",
          answer: "Check <code>4^5 mod 11</code> and <code>4^2 mod 11</code>. If neither is 1, then 4 is primitive.",
        },
        {
          pattern: "Order question",
          title: "What must the order be?",
          question: "If <code>Z13*</code> has order 12, what must the order of a primitive element be?",
          start: "Primitive means generator of the whole multiplicative group.",
          answer: "It must be 12.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Let p be a prime. The multiplicative group <code>Z_p^*</code> has order <code>p-1</code>.",
        "An element g in this group is called a primitive element or primitive root if it generates the whole group.",
        "Equivalently, g is primitive if its order is <code>p-1</code>.",
        "To test primitiveness, we may compute powers directly or use the factor test with prime divisors of <code>p-1</code>.",
        "Primitive roots are important because they support discrete logarithm and cryptographic constructions.",
        "Hence primitive elements are generators of multiplicative cyclic groups modulo primes.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "If one power gives 1 too early, the element is not primitive even if many other powers look distinct."
        ),
    },
    {
      id: "diffie-hellman",
      title: "4.12 Applications in Cryptography - Discrete Logarithmic Problem and Diffie-Hellman",
      importance: "Important for Exam",
      intro:
        "Diffie-Hellman uses modular exponentiation in a cyclic multiplicative group so that two parties can agree on a shared secret publicly.",
      intuition: paragraphs([
        "Alice and Bob agree on a prime p and a generator g. Each picks a secret exponent. They exchange powers of g, not the exponents themselves.",
        "Because exponentiation is easy but discrete logarithm is hard for good parameters, both sides can compute the same shared key while an observer cannot easily recover it.",
      ]),
      definitions: definitionGrid([
        { term: "Public key", meaning: "The value that may be shared openly.", example: "<code>g^a mod p</code>." },
        { term: "Private key", meaning: "The secret exponent chosen by a participant.", example: "<code>a</code> or <code>b</code>." },
        { term: "Shared key", meaning: "The common secret both parties compute.", example: "<code>g^(ab) mod p</code>." },
        { term: "Discrete logarithmic problem", meaning: "Given g and <code>g^a mod p</code>, find a.", example: "Hardness assumption behind the scheme." },
      ]),
      theory:
        paragraphs([
          "Let the public parameters be a prime <code>p</code> and a generator <code>g</code> of <code>Z_p*</code>. Alice chooses private key <code>a</code>, Bob chooses private key <code>b</code>.",
          "Alice sends <code>A = g^a mod p</code>. Bob sends <code>B = g^b mod p</code>. Alice computes <code>B^a mod p = g^(ab) mod p</code>, and Bob computes <code>A^b mod p = g^(ab) mod p</code>.",
          "Both sides obtain the same shared key because exponent multiplication is commutative in the exponent arithmetic.",
        ]),
      formulas: formulaGrid([
        {
          title: "Public key formulas",
          formula: "A = g^a mod p, &nbsp;&nbsp; B = g^b mod p",
          symbols: "<code>a</code> and <code>b</code> are private exponents.",
          when: "Use in the first step of Diffie-Hellman questions.",
          mistake: "Do not swap base and exponent. The private key is the exponent.",
        },
        {
          title: "Shared key formula",
          formula: "K = B^a mod p = A^b mod p = g^(ab) mod p",
          symbols: "Both sides compute the same modular power.",
          when: "Use to finish the exchange and verify equality.",
          mistake: "Always reduce modulo p at each step to keep numbers manageable.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Diffie-Hellman with p=13 and g=2",
          steps: [
            "Alice chooses <code>a=4</code>. Her public key is <code>A = 2^4 mod 13 = 16 mod 13 = 3</code>.",
            "Bob chooses <code>b=3</code>. His public key is <code>B = 2^3 mod 13 = 8</code>.",
            "Alice computes <code>K = B^a mod 13 = 8^4 mod 13 = 1</code>.",
            "Bob computes <code>K = A^b mod 13 = 3^3 mod 13 = 1</code>.",
          ],
          result: "Shared key is 1 for this small example.",
        },
        {
          title: "Why security does not come from hiding g or p",
          steps: [
            "The base <code>g</code> and modulus <code>p</code> are public.",
            "The attacker sees <code>g</code>, <code>p</code>, <code>A</code>, and <code>B</code>.",
            "To recover the shared key directly, the attacker would need private exponents or solve the discrete logarithm problem.",
            "For large secure parameters, that problem is intended to be computationally hard.",
          ],
          result: "Security rests on hardness, not secrecy of public parameters.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Primitive Element and Applications",
          title: "Compute public keys",
          question: "With <code>p=13</code>, <code>g=2</code>, <code>a=4</code>, and <code>b=3</code>, compute A and B.",
          start: "Use direct modular exponentiation.",
          answer: "A = 3 and B = 8.",
        },
        {
          pattern: "DPP shared key",
          title: "Compute shared key",
          question: "Using the same data, compute the shared secret on both sides.",
          start: "Alice uses <code>B^a</code>; Bob uses <code>A^b</code>.",
          answer: "Both obtain 1 modulo 13.",
        },
      ]),
      examAnswer: examAnswerBox([
        "In Diffie-Hellman key exchange, two users publicly agree on a prime p and a generator g of <code>Z_p^*</code>.",
        "If Alice chooses private key a and Bob chooses private key b, then their public keys are <code>A = g^a mod p</code> and <code>B = g^b mod p</code>.",
        "Alice computes the shared key as <code>B^a mod p</code> and Bob computes it as <code>A^b mod p</code>.",
        "Both values are equal to <code>g^(ab) mod p</code>.",
        "The method is secure because recovering a private exponent from the public data leads to the discrete logarithm problem.",
        "Hence Diffie-Hellman gives a shared secret over a public channel.",
      ]),
      extras:
        codeGrid([
          {
            title: "Modular arithmetic helper",
            note: "Use this for inverse checks, additive order, and multiplicative order practice.",
            code: modularCode,
          },
          {
            title: "Diffie-Hellman demo",
            note: "This program reproduces the small <code>p=13</code>, <code>g=2</code> example and prints both public keys and the shared key.",
            code: diffieHellmanCode,
          },
        ]) +
        callout(
          "mistake",
          "Common Mistake",
          "Students sometimes compute <code>a^g mod p</code> instead of <code>g^a mod p</code>. The generator is the base."
        ),
    },
  ],
  commonMistakes: [
    {
      title: "Abstract algebra mistakes",
      points: [
        "Forgetting to keep the inverse inside the set.",
        "Using addition-group ideas in multiplicative groups or vice versa.",
        "Assuming every divisor of group order gives a subgroup automatically.",
        "Forgetting to reduce coefficients modulo n in polynomial calculations.",
      ],
    },
  ],
  proofBank: [
    {
      title: "Ring or field classification template",
      when: "Use when a set with addition and multiplication must be classified.",
      steps: [
        "Check whether addition forms an abelian group.",
        "Check multiplication associativity and distributive laws.",
        "If it is a ring, ask whether multiplication is commutative and whether every nonzero element has an inverse.",
        "Conclude ring, commutative ring, or field with a precise reason.",
      ],
      note: "Do not simply state 'not a field'; name the failing property.",
    },
  ],
  codeLab: [
    {
      title: "Modular arithmetic helper",
      note: "Useful for inverse, order, and generator practice.",
      code: modularCode,
    },
    {
      title: "Diffie-Hellman key exchange demo",
      note: "A compact executable example for the cryptography section.",
      code: diffieHellmanCode,
    },
  ],
  mcqs: [
    { question: "Which property is NOT required for a group?", options: ["Closure", "Associativity", "Commutativity", "Inverse"], answer: "Commutativity", explanation: "A group need not be abelian.", trap: "Many students think commutativity is part of the definition." },
    { question: "The identity element of <code>Z_n</code> under addition modulo n is:", options: ["1", "0", "n", "-1"], answer: "0", explanation: "Adding 0 changes nothing.", trap: "1 is the multiplicative identity, not the additive one." },
    { question: "An element a has an inverse modulo n iff:", options: ["a is nonzero", "a < n", "gcd(a,n)=1", "a divides n"], answer: "gcd(a,n)=1", explanation: "That is the standard invertibility criterion.", trap: "Nonzero is not enough for composite modulus." },
    { question: "Which group is always cyclic?", options: ["Any group of prime order", "Any abelian group", "Any dihedral group", "Any matrix group"], answer: "Any group of prime order", explanation: "A non-identity element must have order p.", trap: "Abelian does not imply cyclic." },
    { question: "Lagrange theorem implies:", options: ["Every divisor gives a subgroup", "The order of any element divides the group order", "Every group is cyclic", "Every subgroup is normal"], answer: "The order of any element divides the group order", explanation: "This is a core corollary.", trap: "The converse existence statement is false in general." },
    { question: "Which of the following is a field?", options: ["Z6", "Z10", "Z5", "M2(Z)"], answer: "Z5", explanation: "Prime modulus gives a field.", trap: "Composite modular rings are not fields." },
    { question: "The degree of a polynomial is:", options: ["The number of coefficients", "The highest exponent with nonzero coefficient", "Always the number of terms", "The constant term"], answer: "The highest exponent with nonzero coefficient", explanation: "This is the formal definition.", trap: "After modular reduction, a leading coefficient may vanish." },
    { question: "A primitive root modulo p must have order:", options: ["1", "p", "p-1", "Any divisor of p-1"], answer: "p-1", explanation: "It must generate the whole multiplicative group.", trap: "Order equal to a proper divisor means it is not primitive." },
    { question: "In Diffie-Hellman, Alice's public key is:", options: ["a^g mod p", "g^a mod p", "p^a mod g", "a+b mod p"], answer: "g^a mod p", explanation: "The private key is the exponent.", trap: "Base and exponent are often swapped by mistake." },
    { question: "Why is D4 non-abelian?", options: ["It has too many elements", "Rotations and reflections need not commute", "It has no identity", "It is not a group"], answer: "Rotations and reflections need not commute", explanation: "Composition order matters.", trap: "Non-abelian does not mean not a group." },
  ],
  viva: [
    "Why is commutativity optional in a group?",
    "How do you test whether an element is invertible modulo n?",
    "Why is every prime-order group cyclic?",
    "Why is <code>R[x]</code> usually not a field?",
    "What does Diffie-Hellman rely on for security?",
  ],
  revision: [
    { title: "Definitions", points: ["Group, abelian group, generator, cyclic group, subgroup, coset, ring, field, unit, primitive root, discrete logarithm."] },
    { title: "Core formulas", points: ["<code>ord(a)=n/gcd(n,a)</code> in additive <code>Z_n</code>", "Inverse modulo n iff <code>gcd(a,n)=1</code>", "<code>|H| divides |G|</code>", "Primitive root has order <code>p-1</code>."] },
    { title: "Theorems", points: ["Every cyclic group is abelian.", "Every group of prime order is cyclic.", "Order of element divides order of finite group.", "<code>Z_n</code> is a field iff n is prime."] },
    { title: "Exam tricks", points: ["Use the four-axiom checklist for groups.", "In field questions, look for one nonzero element without inverse.", "Reduce coefficients immediately in <code>Z_n[x]</code>."] },
    { title: "Common MCQs", points: ["Nonzero versus invertible mod n", "Prime-order group cyclic", "Field versus ring", "Primitive root order", "Diffie-Hellman public-key formula"] },
    { title: "Must-practice question types", points: ["Cayley tables", "Generators of <code>Z_n</code>", "Lagrange corollaries", "Polynomial arithmetic in modular rings", "Primitive root tests", "Diffie-Hellman computations"] },
  ],
});

units.push({
  id: "counting",
  title: "Advanced Counting",
  subtitle: "Recurrences, Master theorem, generating functions, and counting applications.",
  overview:
    "The reference papers contain divide-and-conquer recurrences, linear recurrences with characteristic roots, Master theorem, generating-function pattern recognition, coin and token counting, and solving recurrences by generating functions.",
  focus: ["Recurrences", "Master theorem", "Growth of functions", "Generating functions", "Counting applications"],
  summary: [
    {
      title: "How to study this unit",
      text: "Learn the shape of each question type. Some ask for an explicit formula, some ask only for growth, and some ask for a generating function. The first step is always to identify what kind of output the examiner wants.",
    },
    {
      title: "Most asked patterns",
      text: "Solve linear recurrences, classify recurrence type, use substitution or iteration for divide-and-conquer recurrences, apply Master theorem, and read coefficients from generating functions.",
    },
    {
      title: "Writing goal in exam",
      text: "Show the recurrence, state the method, do the algebra cleanly, and clearly separate exact solution from asymptotic estimate if both are asked.",
    },
  ],
  subtopics: [
    {
      id: "recurrence-recursion",
      title: "5.1 Recurrence Relations of Recursion Algorithms",
      importance: "Important for Exam",
      intro:
        "A recurrence relation defines a sequence or running time using earlier values. Recursive algorithms naturally create recurrences.",
      intuition: paragraphs([
        "If an algorithm solves a problem by calling itself on smaller inputs, its running time depends on earlier running times. That dependency is written as a recurrence.",
        "A recurrence is not complete without initial conditions. The recurrence tells you how to move, and the initial condition tells you where you start.",
      ]),
      definitions: definitionGrid([
        { term: "Recurrence relation", meaning: "An equation expressing each term using earlier terms.", example: "<code>a_n = 5a_(n-1) - 6a_(n-2)</code>." },
        { term: "Initial condition", meaning: "A starting value needed to determine the sequence uniquely.", example: "<code>a_0 = 1</code>." },
        { term: "Linear recurrence", meaning: "A recurrence where terms appear to the first power and are not multiplied together.", example: "<code>a_n = 3a_(n-1) + 2</code>." },
        { term: "Homogeneous", meaning: "A recurrence with no extra term independent of previous sequence values.", example: "<code>a_n = 3a_(n-1) + 4a_(n-2)</code>." },
      ]),
      theory:
        paragraphs([
          "Linear homogeneous recurrences with constant coefficients are often solved using characteristic equations. Nonhomogeneous recurrences usually need a particular solution plus the homogeneous solution.",
          "Some exam problems only want classification: linear or not, homogeneous or not, degree, and order. Read the wording carefully before solving more than necessary.",
        ]),
      formulas: formulaGrid([
        {
          title: "Characteristic equation idea",
          formula: "If a_n = c_1 a_(n-1) + ... + c_k a_(n-k), try a_n = r^n",
          symbols: "Substituting <code>r^n</code> turns the recurrence into a polynomial equation in r.",
          when: "Use for linear homogeneous recurrences with constant coefficients.",
          mistake: "Do not use this directly when coefficients depend on n.",
        },
        {
          title: "Repeated root form",
          formula: "If r is a repeated root of multiplicity m, terms look like (A_0 + A_1 n + ... + A_(m-1) n^(m-1)) r^n",
          symbols: "Needed when the characteristic polynomial has repeated roots.",
          when: "Use after solving the characteristic equation.",
          mistake: "A repeated root needs polynomial factors in n, not just another constant.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Solve T(n) = 5T(n-1) - 6T(n-2)",
          steps: [
            "Write the characteristic equation <code>r^2 - 5r + 6 = 0</code>.",
            "Factor it as <code>(r-2)(r-3)=0</code>.",
            "So the general solution is <code>T(n)=A2^n + B3^n</code>.",
            "Use the initial conditions to solve for A and B.",
          ],
          result: "This is the standard constant-coefficient method.",
        },
        {
          title: "Classify a recurrence",
          steps: [
            "Take <code>a_n = a_(n-1) + n</code>.",
            "It is linear because sequence terms are first degree.",
            "It is not homogeneous because of the extra <code>n</code> term.",
            "It has order 1 because it depends only on <code>a_(n-1)</code>.",
          ],
          result: "Always separate classification from solving.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Recurrence Relations",
          title: "Classification question",
          question: "Is <code>a_n = a_(n-1) + a_(n-4)</code> linear homogeneous with constant coefficients?",
          start: "Check whether coefficients are constants and whether extra terms exist.",
          answer: "Yes. It is linear homogeneous with constant coefficients and has order 4.",
        },
        {
          pattern: "DPP exact-solution style",
          title: "Difference equation",
          question: "Solve <code>a_n = a_(n-1) + n^2</code>, <code>a_0 = 0</code>.",
          start: "Iterate the recurrence into a sum.",
          answer: "This gives <code>a_n = sum_(k=1)^n k^2 = n(n+1)(2n+1)/6</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A recurrence relation defines a term or running time in terms of earlier values.",
        "Recursive algorithms naturally give rise to recurrences because a large problem is expressed through smaller subproblems.",
        "To solve a linear homogeneous recurrence with constant coefficients, we often use the characteristic equation method.",
        "Initial conditions are required to determine the constants in the general solution.",
        "Some recurrences are solved by iteration, substitution, or summation instead of characteristic roots.",
        "Recurrence relations are a central tool in algorithm analysis.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students solve a recurrence without using the initial conditions, so they stop at a family of solutions instead of the actual sequence."
        ),
    },
    {
      id: "divide-and-conquer",
      title: "5.2 Recurrence Relations of Divide and Conquer Algorithms",
      importance: "Important for Exam",
      intro:
        "Divide-and-conquer recurrences describe algorithms that split a problem into smaller subproblems and then combine the results.",
      intuition: paragraphs([
        "A typical form is <code>T(n) = aT(n/b) + f(n)</code>. The number <code>a</code> counts subproblems, <code>n/b</code> is the subproblem size, and <code>f(n)</code> is the divide-plus-combine cost.",
        "The main question is whether the total work is dominated by the recursive part or by the nonrecursive combine part.",
      ]),
      definitions: definitionGrid([
        { term: "Divide and conquer", meaning: "Solve a problem by splitting it into smaller similar problems, solving them recursively, and combining the results.", example: "Merge sort." },
        { term: "Subproblem count", meaning: "The number a in <code>aT(n/b)</code>.", example: "Two halves in merge sort means a=2." },
        { term: "Combine cost", meaning: "The extra work outside recursive calls.", example: "Merging two sorted arrays." },
      ]),
      theory:
        paragraphs([
          "When n is a perfect power of the division factor, repeated substitution often reveals the pattern cleanly.",
          "Some unusual recurrences, such as <code>T(n)=2T(sqrt(n))+1</code>, need substitution of variables first to bring them into a more familiar form.",
        ]),
      formulas: formulaGrid([
        {
          title: "Standard form",
          formula: "T(n) = aT(n/b) + f(n)",
          symbols: "<code>a</code> is the number of subproblems, <code>b</code> is the shrink factor, and <code>f(n)</code> is nonrecursive work.",
          when: "Use to identify divide-and-conquer recurrences.",
          mistake: "Not every recurrence fits the Master theorem directly.",
        },
        {
          title: "Repeated substitution idea",
          formula: "Expand T(n), T(n/b), T(n/b^2), ... until the base case appears",
          symbols: "Each level may contribute a predictable amount.",
          when: "Use before or alongside Master theorem.",
          mistake: "Always track how many levels the expansion has.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "T(n) = 8T(n/2) + n^2",
          steps: [
            "Compare with <code>a=8</code>, <code>b=2</code>, so <code>n^(log_b a) = n^3</code>.",
            "The combine cost is <code>n^2</code>, which is polynomially smaller than <code>n^3</code>.",
            "By Master theorem or recursion-tree reasoning, the solution is <code>Theta(n^3)</code>.",
          ],
          result: "Recursive work dominates.",
        },
        {
          title: "T(n) = 2T(sqrt(n)) + 1",
          steps: [
            "Let <code>n = 2^(2^m)</code> or use a logarithmic substitution to straighten the square root.",
            "Then the recurrence becomes a simpler linear recurrence in the new variable.",
            "After solving there, translate back into n.",
          ],
          result: "Variable substitution is the main idea for unusual shrink rates.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Divide-and-conquer",
          title: "Estimate growth",
          question: "Given <code>f(n)=5f(n/2)+3</code> with <code>f(1)=7</code>, estimate the growth of <code>f(n)</code> if it is increasing.",
          start: "Compare the recurrence with the form <code>aT(n/b)+f(n)</code>.",
          answer: "The growth is <code>Theta(n^(log_2 5))</code> because the additive constant is smaller than the recursive expansion.",
        },
        {
          pattern: "DPP direct substitution",
          title: "Exact value at powers",
          question: "Find <code>f(2^k)</code> when <code>f(n)=5f(n/2)+3</code> and <code>f(1)=7</code>.",
          start: "Define <code>g(k)=f(2^k)</code> and solve <code>g(k)=5g(k-1)+3</code>.",
          answer: "Solve the linear recurrence in k; the closed form is <code>g(k)= (31/4)5^k - 3/4</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A divide-and-conquer recurrence has the form <code>T(n)=aT(n/b)+f(n)</code>.",
        "Here a is the number of subproblems, n/b is the size of each subproblem, and f(n) is the nonrecursive work.",
        "Such recurrences arise from algorithms that divide the problem, solve subproblems recursively, and combine the results.",
        "They may be solved by substitution, recursion trees, or the Master theorem when applicable.",
        "The growth depends on the balance between recursive work and combine work.",
        "These recurrences are central in the analysis of sorting and searching algorithms.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "Do not apply Master theorem blindly to recurrences that are not in the correct form, such as <code>T(n)=2T(sqrt(n))+1</code>."
        ),
    },
    {
      id: "master-theorem",
      title: "5.3 Master's Theorem and Growth of Functions",
      importance: "Important for Exam",
      intro:
        "Master theorem is the fast classification tool for standard divide-and-conquer recurrences.",
      intuition: paragraphs([
        "The recurrence creates a recursion tree. Master theorem compares the total recursive leaf growth <code>n^(log_b a)</code> with the combine work <code>f(n)</code>.",
        "Depending on which side is larger, one of three cases gives the asymptotic answer.",
      ]),
      definitions: definitionGrid([
        { term: "Asymptotic growth", meaning: "The large-input behavior of a function.", example: "Captured by O, Omega, and Theta notation." },
        { term: "Theta notation", meaning: "A tight asymptotic bound.", example: "<code>Theta(n log n)</code>." },
        { term: "Regularity condition", meaning: "A technical condition in Master theorem case 3 ensuring the combine work dominates cleanly.", example: "Needed for some case-3 proofs." },
      ]),
      theory:
        paragraphs([
          "Case 1: if <code>f(n)</code> is polynomially smaller than <code>n^(log_b a)</code>, recursive work dominates.",
          "Case 2: if <code>f(n)</code> matches <code>n^(log_b a)</code> up to log factors, the extra log factor grows by one.",
          "Case 3: if <code>f(n)</code> is polynomially larger and the regularity condition holds, the combine work dominates.",
        ]),
      formulas: formulaGrid([
        {
          title: "Master comparison quantity",
          formula: "n^(log_b a)",
          symbols: "This is the critical function determined by the recursion shape.",
          when: "Compute it first in every Master theorem question.",
          mistake: "Use the correct base b in the logarithm.",
        },
        {
          title: "Case 1",
          formula: "If f(n) = O(n^(log_b a - epsilon)), then T(n) = Theta(n^(log_b a))",
          symbols: "<code>epsilon > 0</code> means polynomially smaller.",
          when: "Use when combine work is clearly smaller.",
          mistake: "A smaller log factor alone is not enough unless it fits the theorem form.",
        },
        {
          title: "Case 2",
          formula: "If f(n) = Theta(n^(log_b a) log^k n), then T(n) = Theta(n^(log_b a) log^(k+1) n)",
          symbols: "Usually k is a nonnegative integer in this course setting.",
          when: "Use when the combine work matches the critical function.",
          mistake: "Do not forget the extra log factor in the answer.",
        },
        {
          title: "Case 3",
          formula: "If f(n) = Omega(n^(log_b a + epsilon)) and af(n/b) <= c f(n), then T(n) = Theta(f(n))",
          symbols: "The inequality with <code>c < 1</code> is the regularity condition.",
          when: "Use when combine work is polynomially larger.",
          mistake: "Students often ignore the regularity condition.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Merge sort recurrence",
          steps: [
            "For merge sort, <code>T(n)=2T(n/2)+n</code>.",
            "Here <code>a=2</code>, <code>b=2</code>, so <code>n^(log_b a)=n</code>.",
            "Since <code>f(n)=n</code> matches the critical function, this is case 2.",
            "Therefore <code>T(n)=Theta(n log n)</code>.",
          ],
          result: "This is the classic Master theorem example.",
        },
        {
          title: "Binary search recurrence",
          steps: [
            "For binary search, <code>T(n)=T(n/2)+1</code>.",
            "Here <code>a=1</code>, <code>b=2</code>, so <code>n^(log_2 1)=1</code>.",
            "Since <code>f(n)=1</code> matches the critical term, use case 2 with k=0.",
            "So <code>T(n)=Theta(log n)</code>.",
          ],
          result: "A small recurrence still fits the theorem perfectly.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Master theorem",
          title: "Case identification",
          question: "Classify <code>T(n)=3T(n/3)+n</code> by Master theorem.",
          start: "Compute <code>n^(log_3 3)</code> first.",
          answer: "The critical term is n, so this is case 2 and <code>T(n)=Theta(n log n)</code>.",
        },
        {
          pattern: "Growth comparison",
          title: "Dominating term",
          question: "Solve asymptotically <code>T(n)=4T(n/2)+n</code>.",
          start: "Compare n with <code>n^(log_2 4)=n^2</code>.",
          answer: "Since n is polynomially smaller than <code>n^2</code>, case 1 applies and <code>T(n)=Theta(n^2)</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Master theorem is used to solve recurrences of the form <code>T(n)=aT(n/b)+f(n)</code>.",
        "The key comparison quantity is <code>n^(log_b a)</code>.",
        "If f(n) is polynomially smaller, then the recursive part dominates.",
        "If f(n) matches the critical term up to logarithmic factors, then an extra logarithmic factor appears.",
        "If f(n) is polynomially larger and the regularity condition holds, then the combine term dominates.",
        "Thus Master theorem gives a quick asymptotic classification of standard divide-and-conquer recurrences.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students sometimes compare with <code>a/b</code> instead of <code>n^(log_b a)</code>. The logarithmic exponent is the critical quantity."
        ),
    },
    {
      id: "generating-functions",
      title: "5.4 Generating Functions",
      importance: "Important for Exam",
      intro:
        "A generating function packages a sequence into a formal power series. It turns sequence questions into algebra questions.",
      intuition: paragraphs([
        "Think of the coefficient of <code>x^n</code> as storing the nth term of the sequence. The whole sequence becomes one algebraic object.",
        "Shifts, sums, products, and derivatives of generating functions correspond to recognizable sequence operations.",
      ]),
      definitions: definitionGrid([
        { term: "Ordinary generating function", meaning: "For sequence <code>a_0, a_1, a_2, ...</code>, it is <code>A(x)=sum a_n x^n</code>.", example: "A sequence-to-series encoding." },
        { term: "Coefficient extraction", meaning: "Reading the coefficient of <code>x^n</code> from a generating function.", example: "Used to solve counting problems." },
        { term: "Geometric series", meaning: "The basic generating function <code>1/(1-x)=1+x+x^2+...</code>.", example: "The foundation of many constructions." },
      ]),
      theory:
        paragraphs([
          "Generating functions are especially useful when sequences have visible patterns such as shifts, periodicity, geometric growth, or binomial coefficients.",
          "Multiplying by <code>x^k</code> shifts a sequence right by k places. Dividing by <code>1-x</code> corresponds to repeated accumulation. Differentiation helps attach factors like n.",
        ]),
      formulas: formulaGrid([
        {
          title: "Ordinary generating function",
          formula: "A(x) = a_0 + a_1 x + a_2 x^2 + ... = sum_(n>=0) a_n x^n",
          symbols: "Coefficient of <code>x^n</code> is the nth term.",
          when: "Use to encode any sequence in this unit.",
          mistake: "Keep track of the indexing. A wrong starting index changes the whole answer.",
        },
        {
          title: "Geometric series",
          formula: "1 / (1 - x) = 1 + x + x^2 + x^3 + ...",
          symbols: "Valid as a formal power series in this context.",
          when: "Use as the base block for constant 1 sequences or bounded adjustments.",
          mistake: "Students forget to multiply by powers of x for shifted sequences.",
        },
        {
          title: "Derivative trick",
          formula: "x / (1 - x)^2 = x + 2x^2 + 3x^3 + ...",
          symbols: "Helps generate coefficients involving n.",
          when: "Use for sequences like <code>1,2,3,4,...</code> with indexing adjustment.",
          mistake: "Watch whether the sequence starts at n=0 or n=1.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Sequence 2, 4, 8, 16, ...",
          steps: [
            "Recognize the nth term as <code>2^(n+1)</code> if indexing starts at 0.",
            "The generating function is <code>2 + 4x + 8x^2 + ...</code>.",
            "Factor out 2 to get <code>2(1 + 2x + (2x)^2 + ...)</code>.",
            "So the generating function is <code>2/(1-2x)</code>.",
          ],
          result: "Geometric pattern recognition is the key.",
        },
        {
          title: "Sequence 0,0,0,1,2,3,4,...",
          steps: [
            "Start with the basic sequence <code>1,2,3,4,...</code> whose generating function is <code>x/(1-x)^2</code> after index adjustment.",
            "Shift it right by three places by multiplying with <code>x^3</code>.",
            "Hence the generating function is <code>x^4/(1-x)^2</code>.",
          ],
          result: "Shifts are handled by multiplying by powers of x.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Generating Functions",
          title: "Periodic sequence",
          question: "Find the generating function for <code>0,1,0,0,1,0,0,1,...</code>.",
          start: "See the 1s at powers 1, 4, 7, ... which differ by 3.",
          answer: "The generating function is <code>x + x^4 + x^7 + ... = x/(1-x^3)</code>.",
        },
        {
          pattern: "Binomial coefficients",
          title: "Generate C(7,k)",
          question: "What is the generating function for <code>C(7,0), C(7,1), ..., C(7,7)</code>?",
          start: "Recall the binomial theorem.",
          answer: "It is <code>(1+x)^7</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "The ordinary generating function of a sequence <code>a_0, a_1, a_2, ...</code> is <code>A(x)=sum_(n>=0) a_n x^n</code>.",
        "It converts a sequence problem into an algebraic power-series problem.",
        "The coefficient of <code>x^n</code> in the generating function is the nth term of the sequence.",
        "Useful building blocks include the geometric series <code>1/(1-x)</code> and its derivatives.",
        "Shifts in the sequence correspond to multiplication by powers of x.",
        "Generating functions are used in counting, sequence recognition, and recurrence solving.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "A sequence that starts with zeros usually needs a shifted generating function. Forgetting the shift is a common error."
        ),
    },
    {
      id: "gf-counting",
      title: "5.5 Applications of Generating Functions in Counting",
      importance: "Important for Exam",
      intro:
        "Generating functions count choices by turning each allowed local choice into a power-series factor.",
      intuition: paragraphs([
        "If one child may receive 0, 1, 2, or 3 toys, then that child contributes the factor <code>1 + x + x^2 + x^3</code>. The exponent records how many toys are given.",
        "Multiplying one factor per child or per coin type combines independent choices. The answer is then the coefficient of the target power.",
      ]),
      definitions: definitionGrid([
        { term: "Coefficient method", meaning: "The number of solutions is the coefficient of a chosen power of x.", example: "Coefficient of <code>x^r</code> gives total value r." },
        { term: "Bounded choice factor", meaning: "A factor representing a variable with lower and upper bounds.", example: "<code>x^2 + x^3 + x^4</code> for 'at least 2 and at most 4'." },
        { term: "Unbounded choice factor", meaning: "A factor representing unlimited copies of a value.", example: "<code>1 + x^5 + x^10 + ... = 1/(1-x^5)</code>." },
      ]),
      theory:
        paragraphs([
          "For identical objects distributed among distinct boxes, multiplication of generating functions is the standard method.",
          "If order does not matter, use one factor per denomination or per variable. If order matters, the answer usually needs a recurrence or a different generating function based on sequences of choices rather than sets of counts.",
        ]),
      formulas: formulaGrid([
        {
          title: "At least and at most bounds",
          formula: "x^L + x^(L+1) + ... + x^U",
          symbols: "Represents a variable taking any integer value from L to U.",
          when: "Use in bounded distribution problems.",
          mistake: "Students often use <code>1/(1-x)</code> even when there is an upper bound.",
        },
        {
          title: "Unlimited copies of denomination d",
          formula: "1 + x^d + x^(2d) + ... = 1/(1-x^d)",
          symbols: "Coefficient of <code>x^r</code> counts ways to contribute total r from that denomination.",
          when: "Use in change-making questions where order does not matter.",
          mistake: "This counts combinations, not ordered sequences.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Eight identical cookies among three children, each gets 2 to 4",
          steps: [
            "Each child contributes factor <code>x^2 + x^3 + x^4</code>.",
            "Total generating function is <code>(x^2 + x^3 + x^4)^3</code>.",
            "We need the coefficient of <code>x^8</code>.",
            "Expand or shift: <code>x^6(1+x+x^2)^3</code>, so extract coefficient of <code>x^2</code> in <code>(1+x+x^2)^3</code>.",
          ],
          result: "That coefficient gives the number of valid distributions.",
        },
        {
          title: "Making change with 1, 2, and 5 when order does not matter",
          steps: [
            "Use factors <code>1/(1-x)</code>, <code>1/(1-x^2)</code>, and <code>1/(1-x^5)</code>.",
            "Multiply them to form the generating function.",
            "The coefficient of <code>x^r</code> gives the number of ways to make value r.",
          ],
          result: "This matches the DPP token or coin style.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Generating Functions",
          title: "Constrained equation",
          question: "Find the number of solutions to <code>e1 + e2 + e3 = 17</code> with <code>2 < e1 < 5</code>, <code>3 < e2 < 6</code>, and <code>4 < e3 < 7</code>.",
          start: "Translate bounds into generating factors.",
          answer: "Use factors <code>(x^3+x^4)</code>, <code>(x^4+x^5)</code>, and <code>(x^5+x^6)</code>; the answer is the coefficient of <code>x^17</code> in their product.",
        },
        {
          pattern: "DPP change-making",
          title: "Coins and bills",
          question: "What generating function counts ways to make k dollars using 1,2,5,10-dollar pieces when order does not matter?",
          start: "Use one unlimited-copy factor per denomination.",
          answer: "The generating function is <code>1/((1-x)(1-x^2)(1-x^5)(1-x^10))</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Generating functions solve counting problems by encoding each local choice as a power-series factor.",
        "The exponent of x records the amount, sum, or total being counted.",
        "For bounded choices we use finite sums such as <code>x^L + ... + x^U</code>, and for unlimited choices we use geometric-series factors such as <code>1/(1-x^d)</code>.",
        "After multiplying the relevant factors, the required count is the coefficient of the target power of x.",
        "This method is especially useful for distributions of identical objects, coin-change problems, and constrained integer solutions.",
        "Therefore generating functions turn counting into coefficient extraction.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students confuse 'order matters' with 'order does not matter'. Ordinary product factors of coin denominations count combinations, not ordered sequences."
        ),
    },
    {
      id: "gf-recurrence-solving",
      title: "5.6 Applications of Generating Functions in Solving Recurrence Relations",
      importance: "Important for Exam",
      intro:
        "Generating functions can convert a recurrence into an algebraic equation in one variable, which can then be solved and expanded back into coefficients.",
      intuition: paragraphs([
        "Instead of solving the sequence term by term, you package the whole sequence into <code>A(x)</code>. The recurrence becomes an equation involving <code>A(x)</code>, shifts of <code>A(x)</code>, and initial values.",
        "After simplifying, you extract the coefficient formula or closed form.",
      ]),
      definitions: definitionGrid([
        { term: "Closed form", meaning: "A direct formula for the nth term without earlier terms.", example: "Useful for exact sequence computation." },
        { term: "Shifted generating function", meaning: "Series expressions like <code>sum a_(n-1) x^n</code> rewritten in terms of <code>A(x)</code>.", example: "Usually becomes <code>xA(x)</code> after adjustment." },
      ]),
      theory:
        paragraphs([
          "The standard workflow is: define <code>A(x)</code>, multiply the recurrence by <code>x^n</code>, sum over n, rewrite shifted sums in terms of <code>A(x)</code>, solve algebraically, and finally read coefficients.",
          "This method is especially elegant for linear recurrences with simple nonhomogeneous terms or when the recurrence is already tied to a counting interpretation.",
        ]),
      formulas: formulaGrid([
        {
          title: "Shift identity",
          formula: "sum_(n>=1) a_(n-1) x^n = x A(x)",
          symbols: "Assuming <code>A(x)=sum_(n>=0) a_n x^n</code>.",
          when: "Use when the recurrence contains <code>a_(n-1)</code>.",
          mistake: "Adjust the starting index carefully if the recurrence begins later.",
        },
        {
          title: "Example recurrence form",
          formula: "a_n = c a_(n-1) + f(n)",
          symbols: "After multiplying by <code>x^n</code>, the recurrence becomes an algebraic equation in <code>A(x)</code>.",
          when: "Use when converting sequence recurrences to generating functions.",
          mistake: "Do not lose the initial term when rewriting the sums.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Solve a_n = 3a_(n-1), a_0 = 2",
          steps: [
            "Define <code>A(x)=sum a_n x^n</code>.",
            "The recurrence gives <code>A(x) - 2 = 3xA(x)</code>.",
            "So <code>A(x)=2/(1-3x)</code>.",
            "Expand as a geometric series to get <code>a_n = 2*3^n</code>.",
          ],
          result: "This matches the direct recurrence solution.",
        },
        {
          title: "Why this method helps",
          steps: [
            "Some recurrences look algebraically messy term by term.",
            "The generating function packages all shifts neatly into powers of x.",
            "Once a rational expression is obtained, partial fractions or known series expansions recover the coefficient formula.",
          ],
          result: "It is a bridge between sequence algebra and power-series algebra.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "DPP Generating Functions",
          title: "Codeword recurrence",
          question: "Use generating functions to solve <code>a_n = 8a_(n-1) + 10^(n-1)</code> with <code>a_1 = 9</code>.",
          start: "Multiply by <code>x^n</code>, sum from the correct starting index, and solve for <code>A(x)</code>.",
          answer: "The final closed form can be extracted after solving the rational generating function; the answer separates an <code>8^n</code> part and a <code>10^n</code> part.",
        },
        {
          pattern: "Short recurrence",
          title: "Simple geometric recurrence",
          question: "Use generating functions to solve <code>a_n = 2a_(n-1)</code>, <code>a_0=3</code>.",
          start: "Rewrite the shifted sum as <code>xA(x)</code>.",
          answer: "You get <code>A(x)=3/(1-2x)</code>, hence <code>a_n=3*2^n</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "To solve a recurrence by generating functions, first define the generating function <code>A(x)=sum a_n x^n</code>.",
        "Then multiply the recurrence by suitable powers of x and sum over the valid indices.",
        "Rewrite the shifted sums in terms of <code>A(x)</code> and the initial conditions.",
        "Solve the resulting algebraic equation for <code>A(x)</code>.",
        "Finally expand the generating function or use partial fractions to extract the formula for <code>a_n</code>.",
        "This method is especially useful for linear recurrences and counting-related sequences.",
      ]),
      extras:
        codeGrid([
          {
            title: "Recurrence simulator",
            note: "This script computes terms of a linear recurrence and includes a small divide-and-conquer example for experimentation.",
            code: recurrenceCode,
          },
        ]) +
        callout(
          "trap",
          "MCQ Trap",
          "When rewriting sums, forgetting the first term or shifting the index incorrectly ruins the entire generating-function equation."
        ),
    },
  ],
  commonMistakes: [
    {
      title: "Advanced counting mistakes",
      points: [
        "Solving for growth when the question asked for exact form, or vice versa.",
        "Applying Master theorem to recurrences that do not fit its form.",
        "Forgetting initial conditions in recurrence solutions.",
        "Using the wrong shift in generating functions.",
      ],
    },
  ],
  proofBank: [],
  codeLab: [
    {
      title: "Recurrence and divide-and-conquer simulator",
      note: "Useful for testing recurrence values and building intuition before writing the formal solution.",
      code: recurrenceCode,
    },
  ],
  mcqs: [
    { question: "Which extra information is necessary to determine a recurrence sequence uniquely?", options: ["A graph", "Initial conditions", "A modulus", "A permutation"], answer: "Initial conditions", explanation: "Without them the constants remain undetermined.", trap: "The recurrence alone is usually not enough." },
    { question: "The standard divide-and-conquer form is:", options: ["T(n)=T(n-1)+1", "T(n)=aT(n/b)+f(n)", "T(n)=n^2+1", "T(n)=T(sqrt(n))+T(n-1)"], answer: "T(n)=aT(n/b)+f(n)", explanation: "This is the Master theorem form.", trap: "Not every recurrence fits it directly." },
    { question: "In Master theorem, the critical comparison term is:", options: ["a+b", "n^(log_b a)", "log_a b", "n/a"], answer: "n^(log_b a)", explanation: "This term captures the recursion branching and shrink rate.", trap: "Students often reverse the logarithm." },
    { question: "The generating function of the constant 1 sequence is:", options: ["1/(1-x)", "1-x", "x/(1-x)^2", "1/(1+x)"], answer: "1/(1-x)", explanation: "It expands as 1 + x + x^2 + ...", trap: "Do not confuse it with the arithmetic progression formula." },
    { question: "Which method is natural for <code>a_n = 5a_(n-1)-6a_(n-2)</code>?", options: ["K-map", "Characteristic equation", "Graph traversal", "Hilbert Hotel"], answer: "Characteristic equation", explanation: "It is a linear homogeneous recurrence with constant coefficients.", trap: "Different units can look similar under exam stress." },
    { question: "To count bounded distributions with generating functions, we usually use:", options: ["Infinite geometric series only", "Finite polynomial factors", "Truth tables", "Prime factorizations"], answer: "Finite polynomial factors", explanation: "Bounds create finite ranges of exponents.", trap: "Infinite factors overcount when upper bounds exist." },
    { question: "If <code>f(n)=Theta(n^(log_b a))</code> in Master case 2, then the answer picks up:", options: ["No extra factor", "An extra logarithmic factor", "An exponential factor", "A factorial factor"], answer: "An extra logarithmic factor", explanation: "Case 2 adds one more log factor.", trap: "Case 1 and case 2 are easy to confuse." },
    { question: "What does the coefficient of <code>x^r</code> usually represent in counting generating functions?", options: ["The derivative value", "The number of ways to obtain total r", "The base case", "The modulus"], answer: "The number of ways to obtain total r", explanation: "That is the coefficient-extraction principle.", trap: "Do not confuse coefficients with exponents." },
    { question: "Which is true about recurrence solutions?", options: ["A repeated root uses only one constant", "A repeated root needs polynomial factors in n", "Repeated roots make the recurrence unsolvable", "Repeated roots mean the sequence is finite"], answer: "A repeated root needs polynomial factors in n", explanation: "This is the standard characteristic-root correction.", trap: "Ignoring multiplicity gives an incomplete general solution." },
    { question: "Generating functions solve recurrences by turning them into:", options: ["Geometry problems", "Algebraic equations in A(x)", "Graph coloring problems", "Set paradoxes"], answer: "Algebraic equations in A(x)", explanation: "The sequence is encoded as a power series.", trap: "The series is formal algebra, not geometric graphing." },
  ],
  viva: [
    "Why are initial conditions necessary in recurrence problems?",
    "What does <code>n^(log_b a)</code> represent in Master theorem?",
    "How do shifts appear in generating functions?",
    "When does order matter in counting problems?",
    "Why might Master theorem fail on an unusual recurrence?",
  ],
  revision: [
    { title: "Definitions", points: ["Recurrence, initial condition, linear homogeneous recurrence, divide and conquer, generating function, coefficient extraction."] },
    { title: "Core formulas", points: ["Characteristic equation method", "Master theorem cases", "<code>1/(1-x)</code>", "<code>x/(1-x)^2</code>", "Shift by multiplying powers of x."] },
    { title: "Theorems", points: ["Case structure of Master theorem", "Repeated-root correction", "Coefficient extraction principle."] },
    { title: "Exam tricks", points: ["Check what the question asks: exact form or asymptotic form.", "Write the recurrence in standard notation before solving.", "State the target coefficient in counting problems."] },
    { title: "Common MCQs", points: ["Master case choice", "Generating-function shifts", "Repeated roots", "Initial-condition role"] },
    { title: "Must-practice question types", points: ["Characteristic-root recurrences", "Master theorem growth", "Coin-change generating functions", "Generating-function recurrence solving"] },
  ],
});

units.push({
  id: "graphs",
  title: "Graph Theory",
  subtitle: "Vocabulary, graph families, bipartite structure, Euler paths, and Hamiltonian paths.",
  overview:
    "This unit is built for direct exam writing: definitions, standard graph families, edge and degree counts, and the differences between Euler and Hamiltonian ideas.",
  focus: ["Terminology", "Graph types", "Common graph families", "Bipartite graphs", "Euler and Hamiltonian paths"],
  summary: [
    {
      title: "How to study this unit",
      text: "Memorize definitions only after seeing a small sketch of each object. Graph theory becomes much easier when you can visualize the structure while reading the term.",
    },
    {
      title: "Most asked patterns",
      text: "Degree calculations, handshake lemma, identifying graph families like Kn or Km,n, bipartite checks, and Euler-versus-Hamiltonian conditions are the main scoring areas.",
    },
    {
      title: "Writing goal in exam",
      text: "Use precise vocabulary: vertex, edge, walk, path, cycle, connected, degree, bipartite, Euler, and Hamiltonian are not interchangeable words.",
    },
  ],
  subtopics: [
    {
      id: "graph-terminologies",
      title: "6.1 Graph Terminologies",
      importance: "Important for Exam",
      intro:
        "This vocabulary is the grammar of graph theory. Precise definitions matter because exam questions often hinge on one word.",
      intuition: paragraphs([
        "A graph is a collection of dots and links. The dots are vertices, and the links are edges.",
        "Some graph words count repeated travel, some forbid repetition of edges, and some forbid repetition of vertices. That is why walk, trail, path, and cycle are different.",
      ]),
      definitions: definitionGrid([
        { term: "Graph", meaning: "A pair of sets consisting of vertices and edges.", example: "Vertices are points and edges join them." },
        { term: "Vertex", meaning: "A node or point of the graph.", example: "Also called a node." },
        { term: "Edge", meaning: "A connection between two vertices.", example: "In a simple graph, an edge joins two distinct vertices." },
        { term: "Degree", meaning: "The number of edges incident with a vertex.", example: "A loop counts twice in degree, if loops are allowed." },
        { term: "Walk", meaning: "A sequence of vertices and edges where consecutive vertices are connected.", example: "Vertices and edges may repeat." },
        { term: "Path", meaning: "A walk with no repeated vertices.", example: "Used for reachability." },
        { term: "Cycle", meaning: "A closed path with no repeated vertices except the start and end.", example: "Triangle is a 3-cycle." },
        { term: "Connected graph", meaning: "A graph where every pair of vertices is joined by a path.", example: "No isolated component exists." },
      ]),
      theory:
        paragraphs([
          "The handshake lemma states that the sum of all vertex degrees equals twice the number of edges. Every edge contributes 1 degree to each endpoint.",
          "This immediately implies that the number of odd-degree vertices in any graph is even. That fact is crucial for Euler-path questions later.",
        ]),
      formulas: formulaGrid([
        {
          title: "Handshake lemma",
          formula: "sum of degrees of all vertices = 2|E|",
          symbols: "<code>|E|</code> means number of edges.",
          when: "Use for total-degree and edge-count questions.",
          mistake: "Do not divide by 2 twice. The sum already counts each edge twice.",
        },
        {
          title: "Odd-degree consequence",
          formula: "The number of odd-degree vertices is even",
          symbols: "Comes directly from the handshake lemma.",
          when: "Use in Euler path and contradiction questions.",
          mistake: "Zero odd-degree vertices is allowed because zero is even.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Use handshake lemma",
          steps: [
            "Suppose a graph has vertex degrees 3, 3, 2, 2, 2.",
            "The degree sum is 12.",
            "So the number of edges is <code>12/2 = 6</code>.",
          ],
          result: "Total degree divided by 2 gives the edge count.",
        },
        {
          title: "Path versus walk",
          steps: [
            "A walk may revisit vertices and edges.",
            "A path cannot repeat vertices.",
            "A cycle is a closed path except the start and end coincide.",
          ],
          result: "Using the correct word avoids definition mistakes in exams.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Vocabulary drill",
          title: "Graph classification",
          question: "A route repeats one edge but ends at a different vertex. Is it a path?",
          start: "Check the path definition carefully.",
          answer: "No. A path cannot repeat vertices, and repeating an edge would already break simple path behavior.",
        },
        {
          pattern: "Degree count",
          title: "Edge count from degrees",
          question: "If the degree sum is 20, how many edges does the graph have?",
          start: "Use the handshake lemma.",
          answer: "The graph has 10 edges.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A graph consists of a set of vertices and a set of edges connecting pairs of vertices.",
        "The degree of a vertex is the number of incident edges.",
        "A walk is a sequence of adjacent vertices and edges, while a path is a walk with no repeated vertices.",
        "A cycle is a closed path with no repeated vertices other than the first and last.",
        "A graph is connected if every pair of vertices is joined by a path.",
        "The handshake lemma states that the sum of the vertex degrees is twice the number of edges.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students use 'path' for every traversal. In graph theory, a walk, trail, path, and cycle are different objects."
        ),
    },
    {
      id: "types-of-graphs",
      title: "6.2 Types of Graphs",
      importance: "Important for Exam",
      intro:
        "Graph types tell you what kinds of edges are allowed and what structure the graph is expected to have.",
      intuition: paragraphs([
        "A simple graph has the cleanest rules: no loops and no multiple edges. Other graph types relax these restrictions or add direction and weights.",
      ]),
      definitions: definitionGrid([
        { term: "Simple graph", meaning: "A graph with no loops and no multiple edges.", example: "The default setting in most basic questions." },
        { term: "Multigraph", meaning: "A graph that may have multiple edges between the same pair of vertices.", example: "Parallel edges allowed." },
        { term: "Pseudograph", meaning: "A graph that may have loops and multiple edges.", example: "A loop contributes 2 to degree." },
        { term: "Directed graph", meaning: "A graph whose edges have direction.", example: "Ordered pairs of vertices." },
        { term: "Weighted graph", meaning: "A graph whose edges carry numerical labels or costs.", example: "Shortest-path problems." },
        { term: "Regular graph", meaning: "A graph in which every vertex has the same degree.", example: "A k-regular graph." },
      ]),
      theory:
        paragraphs([
          "The graph type matters because degree formulas and allowable structures can change. For example, loops are forbidden in simple graphs but allowed in pseudographs.",
          "Directed graphs split degree into indegree and outdegree, while weighted graphs focus on edge costs rather than just adjacency.",
        ]),
      formulas: formulaGrid([
        {
          title: "k-regular graph",
          formula: "Every vertex has degree k",
          symbols: "<code>k</code> is the common degree.",
          when: "Use when identifying or counting edges in regular graphs.",
          mistake: "Do not assume regular means complete.",
        },
        {
          title: "Directed-degree balance",
          formula: "Sum of indegrees = sum of outdegrees = number of directed edges",
          symbols: "Each directed edge contributes one incoming and one outgoing count.",
          when: "Use in digraph questions.",
          mistake: "This is different from the undirected handshake form.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Classify a graph with loops",
          steps: [
            "If a graph allows a vertex connected to itself, it has a loop.",
            "A simple graph cannot contain loops.",
            "So the graph must be a pseudograph or another broader class, not a simple graph.",
          ],
          result: "One loop is enough to break simplicity.",
        },
        {
          title: "Regular but not complete",
          steps: [
            "A cycle <code>C4</code> has degree 2 at every vertex.",
            "So it is 2-regular.",
            "But it is not complete because not every pair of vertices is connected.",
          ],
          result: "Regular and complete are different ideas.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Definition check",
          title: "Simple or not",
          question: "A graph has two edges connecting the same pair of vertices. Is it simple?",
          start: "Recall what simple graphs forbid.",
          answer: "No. Parallel edges are not allowed in a simple graph.",
        },
        {
          pattern: "Directed graph",
          title: "In-degree and out-degree",
          question: "What is the relationship between total indegree and total outdegree in a digraph?",
          start: "Think about what one directed edge contributes.",
          answer: "They are always equal and both equal the number of directed edges.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A simple graph has no loops and no multiple edges.",
        "A multigraph may contain multiple edges between the same pair of vertices.",
        "A pseudograph may contain both loops and multiple edges.",
        "A directed graph has oriented edges, so we use indegree and outdegree.",
        "A weighted graph assigns numerical weights to edges.",
        "These graph types differ in their allowed structures and therefore in the properties we study.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "A regular graph need not be complete, and a complete graph need not have the same degree as another complete graph unless the number of vertices matches."
        ),
    },
    {
      id: "common-graphs",
      title: "6.3 Some Common Graphs - Kn, Cn, Wn, Qn, Km,n",
      importance: "Important for Exam",
      intro:
        "These named graph families appear often because their vertex counts, edge counts, and degrees follow standard formulas.",
      intuition: paragraphs([
        "Instead of redrawing each graph from scratch, learn its shape and formula. Then many questions become one-line answers.",
      ]),
      definitions: definitionGrid([
        { term: "Complete graph K_n", meaning: "A simple graph where every pair of distinct vertices is joined by an edge.", example: "Each vertex has degree <code>n-1</code>." },
        { term: "Cycle graph C_n", meaning: "A graph forming a single cycle on n vertices.", example: "Each vertex has degree 2." },
        { term: "Wheel graph W_n", meaning: "A cycle with one additional central vertex connected to every cycle vertex.", example: "This convention gives <code>n+1</code> vertices if the rim is <code>C_n</code>." },
        { term: "Hypercube Q_n", meaning: "A graph whose vertices are binary strings of length n, with edges joining strings differing in one bit.", example: "<code>Q_3</code> is the cube graph." },
        { term: "Complete bipartite graph K_(m,n)", meaning: "A bipartite graph with every vertex in one part joined to every vertex in the other part.", example: "No edges inside the same part." },
      ]),
      theory:
        paragraphs([
          "For <code>K_n</code>, each of the n vertices joins to every other, so degrees and edge counts are immediate.",
          "For <code>Q_n</code>, every binary string has n neighbors, one for each bit flip. This gives a very clean regular graph structure.",
          "State your wheel-graph convention in the exam if the course notes are ambiguous. Here we use <code>W_n</code> for a center plus cycle <code>C_n</code>, so it has <code>n+1</code> vertices.",
        ]),
      formulas: formulaGrid([
        {
          title: "Complete graph",
          formula: "|E(K_n)| = n(n-1)/2, &nbsp;&nbsp; deg = n-1",
          symbols: "Every pair of vertices contributes one edge.",
          when: "Use in K_n counting questions.",
          mistake: "Do not multiply n by n-1 without dividing by 2; each edge would be counted twice.",
        },
        {
          title: "Cycle and wheel",
          formula: "|E(C_n)| = n, &nbsp;&nbsp; |E(W_n)| = 2n",
          symbols: "Wheel has n rim edges and n spokes in this convention.",
          when: "Use for cycle and wheel counting.",
          mistake: "Check the wheel convention stated by the course if a different one is used.",
        },
        {
          title: "Complete bipartite graph",
          formula: "|E(K_(m,n))| = mn",
          symbols: "Each of the m vertices on one side connects to all n on the other side.",
          when: "Use in bipartite-family questions.",
          mistake: "There are no edges inside the same part.",
        },
        {
          title: "Hypercube",
          formula: "|V(Q_n)| = 2^n, &nbsp;&nbsp; |E(Q_n)| = n2^(n-1)",
          symbols: "Each of the <code>2^n</code> vertices has degree n, then divide total degree by 2.",
          when: "Use for cube and hypercube count questions.",
          mistake: "Do not forget the final division by 2 in the edge count.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Edges in K5",
          steps: [
            "Use <code>|E(K_n)| = n(n-1)/2</code>.",
            "For <code>n=5</code>, this gives <code>5*4/2 = 10</code>.",
          ],
          result: "<code>K5</code> has 10 edges.",
        },
        {
          title: "Vertices and edges of Q3",
          steps: [
            "A 3-dimensional hypercube has <code>2^3 = 8</code> vertices.",
            "Each vertex has degree 3, so total degree is 24.",
            "By handshake lemma, edges are <code>24/2 = 12</code>.",
          ],
          result: "<code>Q3</code> has 8 vertices and 12 edges.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Standard family formula",
          title: "Complete bipartite edge count",
          question: "How many edges are in <code>K_(3,5)</code>?",
          start: "Use the product formula.",
          answer: "There are <code>3*5 = 15</code> edges.",
        },
        {
          pattern: "Hypercube formula",
          title: "Q4 counts",
          question: "Find the number of vertices and edges in <code>Q4</code>.",
          start: "Use the hypercube formulas.",
          answer: "Vertices: <code>2^4 = 16</code>. Edges: <code>4*2^3 = 32</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "The complete graph <code>K_n</code> has n vertices, every pair joined by an edge, so each vertex has degree <code>n-1</code> and the number of edges is <code>n(n-1)/2</code>.",
        "The cycle graph <code>C_n</code> has n vertices and n edges, with every vertex of degree 2.",
        "The wheel graph <code>W_n</code> is formed by adding a central vertex to <code>C_n</code> and joining it to every cycle vertex.",
        "The hypercube <code>Q_n</code> has <code>2^n</code> vertices and <code>n2^(n-1)</code> edges.",
        "The complete bipartite graph <code>K_(m,n)</code> has <code>m+n</code> vertices and <code>mn</code> edges.",
        "These standard families are frequently used in formula-based exam questions.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students often forget the wheel convention. If the notation is ambiguous, state your convention before using a formula."
        ),
    },
    {
      id: "bipartite-graphs",
      title: "6.4 Bipartite Graphs",
      importance: "Important for Exam",
      intro:
        "Bipartite graphs are graphs whose vertices can be split into two parts with edges only across the split.",
      intuition: paragraphs([
        "Think of two camps, left and right. Edges are allowed only from left to right, never within the same camp.",
        "This makes bipartite graphs perfect for matching problems and for detecting odd-cycle structure.",
      ]),
      definitions: definitionGrid([
        { term: "Bipartite graph", meaning: "A graph whose vertex set can be partitioned into two disjoint parts so that every edge joins vertices from different parts.", example: "No edge lies within one part." },
        { term: "2-coloring", meaning: "Coloring vertices with two colors so adjacent vertices receive different colors.", example: "Equivalent to being bipartite." },
        { term: "Odd cycle", meaning: "A cycle of odd length.", example: "A triangle is an odd cycle." },
      ]),
      theory:
        paragraphs([
          "A graph is bipartite if and only if it has no odd cycle. This theorem is extremely useful because it gives both a structural and a checking criterion.",
          "Complete bipartite graphs are denoted <code>K_(m,n)</code> and contain all possible cross edges between the two parts.",
        ]),
      formulas: formulaGrid([
        {
          title: "Bipartite criterion",
          formula: "Graph is bipartite iff it has no odd cycle",
          symbols: "This is one of the main theorems of elementary graph theory.",
          when: "Use to prove or disprove bipartiteness quickly.",
          mistake: "One odd cycle anywhere in the graph destroys bipartiteness.",
        },
        {
          title: "Complete bipartite graph degree",
          formula: "In K_(m,n), vertices in the m-part have degree n, and vertices in the n-part have degree m",
          symbols: "Every cross-connection is present.",
          when: "Use in degree and edge questions.",
          mistake: "Do not say every vertex has degree <code>m+n</code>.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Why C5 is not bipartite",
          steps: [
            "The graph <code>C5</code> is a cycle of length 5.",
            "Length 5 is odd.",
            "A graph with an odd cycle cannot be bipartite.",
          ],
          result: "So <code>C5</code> is not bipartite.",
        },
        {
          title: "Why a tree is bipartite",
          steps: [
            "A tree has no cycle at all, so in particular it has no odd cycle.",
            "By the odd-cycle criterion, every tree is bipartite.",
          ],
          result: "This is a useful quick theorem.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Criterion use",
          title: "Check bipartiteness",
          question: "Is <code>C6</code> bipartite?",
          start: "Use the odd-cycle criterion.",
          answer: "Yes. <code>C6</code> is an even cycle and has no odd cycle, so it is bipartite.",
        },
        {
          pattern: "Standard formula",
          title: "Degree in K(4,7)",
          question: "What are the vertex degrees in <code>K_(4,7)</code>?",
          start: "Each vertex connects to all vertices on the opposite side only.",
          answer: "Vertices in the 4-part have degree 7, and vertices in the 7-part have degree 4.",
        },
      ]),
      examAnswer: examAnswerBox([
        "A graph is bipartite if its vertex set can be partitioned into two disjoint sets such that every edge joins a vertex from one part to a vertex from the other part.",
        "Equivalently, the graph is 2-colorable.",
        "A fundamental theorem states that a graph is bipartite if and only if it contains no odd cycle.",
        "Complete bipartite graphs are denoted by <code>K_(m,n)</code>.",
        "In <code>K_(m,n)</code>, each vertex in one part is connected to every vertex in the other part.",
        "Bipartite graphs are important in matching and allocation problems.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "Even if most of the graph looks bipartite, one hidden odd cycle is enough to make the whole graph non-bipartite."
        ),
    },
    {
      id: "euler-hamilton",
      title: "6.5 Euler Paths and Hamiltonian Paths",
      importance: "Important for Exam",
      intro:
        "Euler and Hamiltonian questions look similar because both involve traversal, but they are fundamentally different.",
      intuition: paragraphs([
        "Euler asks to use every edge exactly once. Hamilton asks to visit every vertex exactly once. Edge focus versus vertex focus is the central distinction.",
        "Euler questions have a clean degree criterion. Hamilton questions are harder and usually rely on structural reasoning rather than one simple necessary-and-sufficient test at this level.",
      ]),
      definitions: definitionGrid([
        { term: "Euler path", meaning: "A path that uses every edge exactly once.", example: "Also called Euler trail." },
        { term: "Euler circuit", meaning: "A closed Euler path.", example: "Starts and ends at the same vertex." },
        { term: "Hamiltonian path", meaning: "A path that visits every vertex exactly once.", example: "Edges may remain unused." },
        { term: "Hamiltonian cycle", meaning: "A cycle that visits every vertex exactly once.", example: "Returns to the starting vertex." },
      ]),
      theory:
        paragraphs([
          "A connected graph has an Euler circuit if and only if every vertex has even degree. It has an Euler path but not necessarily a circuit if and only if exactly two vertices have odd degree.",
          "There is no equally simple complete criterion for Hamiltonian paths and cycles in beginner courses, so many questions rely on inspection, contradiction, or sufficient conditions.",
        ]),
      formulas: formulaGrid([
        {
          title: "Euler circuit criterion",
          formula: "Connected graph + all vertices even degree",
          symbols: "Both conditions matter.",
          when: "Use while deciding whether an Euler circuit exists.",
          mistake: "Degree condition alone is not enough if the graph is disconnected.",
        },
        {
          title: "Euler path criterion",
          formula: "Connected graph + exactly 0 or 2 odd-degree vertices",
          symbols: "0 odd means Euler circuit; 2 odd means Euler path only.",
          when: "Use for edge-traversal existence problems.",
          mistake: "More than 2 odd-degree vertices means no Euler path.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Euler path test",
          steps: [
            "Suppose a connected graph has exactly two vertices of odd degree.",
            "By the Euler criterion, it has an Euler path.",
            "The path must start at one odd vertex and end at the other.",
          ],
          result: "This is the standard exam statement.",
        },
        {
          title: "Euler versus Hamiltonian distinction",
          steps: [
            "A graph may have an Euler circuit without being Hamiltonian.",
            "A graph may be Hamiltonian without having an Euler path.",
            "The two concepts focus on different objects: edges versus vertices.",
          ],
          result: "Never use one criterion to answer the other type of question.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "Path criterion",
          title: "Odd-degree count",
          question: "Can a connected graph with four odd-degree vertices have an Euler path?",
          start: "Use the odd-degree rule directly.",
          answer: "No. A connected graph can have an Euler path only when the number of odd-degree vertices is 0 or 2.",
        },
        {
          pattern: "Concept comparison",
          title: "Edge versus vertex",
          question: "What is the difference between an Euler path and a Hamiltonian path?",
          start: "State what is used exactly once in each case.",
          answer: "Euler path uses every edge exactly once. Hamiltonian path visits every vertex exactly once.",
        },
      ]),
      examAnswer: examAnswerBox([
        "An Euler path is a path that uses every edge of a graph exactly once, and an Euler circuit is a closed Euler path.",
        "A connected graph has an Euler circuit if and only if every vertex has even degree.",
        "A connected graph has an Euler path if and only if exactly zero or two vertices have odd degree.",
        "A Hamiltonian path is a path that visits every vertex exactly once, and a Hamiltonian cycle returns to the starting vertex.",
        "Euler problems are edge-based, whereas Hamiltonian problems are vertex-based.",
        "Therefore the criteria and intuition for the two concepts are different.",
      ]),
      extras:
        codeGrid([
          {
            title: "Graph representation and path checking",
            note: "This code builds an undirected graph, checks reachability with BFS, and tests the simple odd-degree condition for Euler-path possibility.",
            code: graphCode,
          },
        ]) +
        callout(
          "mistake",
          "Common Mistake",
          "Students often answer a Hamiltonian question using Euler's odd-degree criterion. That criterion applies only to Euler paths and circuits."
        ),
    },
  ],
  commonMistakes: [
    {
      title: "Graph theory mistakes",
      points: [
        "Using walk, path, and cycle as if they mean the same thing.",
        "Forgetting the connectedness condition in Euler problems.",
        "Mixing complete graphs with complete bipartite graphs.",
        "Using Euler criteria for Hamiltonian questions.",
      ],
    },
  ],
  proofBank: [],
  codeLab: [
    {
      title: "Graph representation and path helper",
      note: "Useful for adjacency intuition, reachability, and Euler-path degree checks.",
      code: graphCode,
    },
  ],
  mcqs: [
    { question: "The handshake lemma states:", options: ["Sum of degrees = number of edges", "Sum of degrees = twice the number of edges", "Number of odd vertices = number of edges", "Every graph is regular"], answer: "Sum of degrees = twice the number of edges", explanation: "Each edge contributes to two endpoint degrees.", trap: "Do not forget the factor 2." },
    { question: "A path is:", options: ["Any walk", "A walk with no repeated vertices", "A closed walk only", "A graph with no edges"], answer: "A walk with no repeated vertices", explanation: "That is the standard definition used here.", trap: "A walk may repeat vertices; a path does not." },
    { question: "How many edges does K6 have?", options: ["12", "15", "18", "30"], answer: "15", explanation: "Use <code>6*5/2</code>.", trap: "Multiplying 6 and 5 without dividing by 2 double-counts edges." },
    { question: "Which graph is bipartite?", options: ["C3", "C5", "C6", "K3"], answer: "C6", explanation: "Even cycles are bipartite; odd cycles are not.", trap: "One odd cycle destroys bipartiteness." },
    { question: "A connected graph has an Euler circuit when:", options: ["Exactly two odd vertices exist", "All vertices have even degree", "All vertices have odd degree", "It is complete"], answer: "All vertices have even degree", explanation: "Together with connectedness, that is the criterion.", trap: "Exactly two odd vertices gives an Euler path, not necessarily a circuit." },
    { question: "In K_(m,n), the number of edges is:", options: ["m+n", "mn", "m(n-1)", "n(n-1)/2"], answer: "mn", explanation: "Every vertex in one part connects to all in the other.", trap: "There are no edges within the same part." },
    { question: "The graph Q3 has how many vertices?", options: ["6", "8", "12", "16"], answer: "8", explanation: "Use <code>2^3</code>.", trap: "12 is the number of edges, not vertices." },
    { question: "A Hamiltonian path uses every:", options: ["edge exactly once", "vertex exactly once", "edge at least twice", "component exactly once"], answer: "vertex exactly once", explanation: "Hamiltonian is vertex-focused.", trap: "Edge-focused is Euler." },
    { question: "A graph with a loop can be:", options: ["Simple", "Only bipartite", "Not simple", "Always complete"], answer: "Not simple", explanation: "Simple graphs forbid loops.", trap: "One loop already breaks simplicity." },
    { question: "The number of odd-degree vertices in any graph is:", options: ["Always 1", "Always 2", "Always even", "Always zero"], answer: "Always even", explanation: "This follows from the handshake lemma.", trap: "It need not be zero; it just must be even." },
  ],
  viva: [
    "Why does the handshake lemma have a factor of 2?",
    "How do you tell whether a graph is bipartite quickly?",
    "What is the difference between K_n and K_(m,n)?",
    "Why are Euler and Hamiltonian questions different?",
    "What are the standard counts for Q_n?",
  ],
  revision: [
    { title: "Definitions", points: ["Graph, vertex, edge, degree, walk, path, cycle, connected, simple graph, bipartite, Euler path, Hamiltonian path."] },
    { title: "Core formulas", points: ["Handshake lemma", "<code>|E(K_n)| = n(n-1)/2</code>", "<code>|E(K_(m,n))| = mn</code>", "<code>|V(Q_n)| = 2^n</code>", "<code>|E(Q_n)| = n2^(n-1)</code>"] },
    { title: "Theorems", points: ["Odd-degree vertices count is even", "Graph is bipartite iff no odd cycle", "Euler path and Euler circuit criteria"] },
    { title: "Exam tricks", points: ["Name the correct traversal object.", "Check connectedness before using Euler degree counts.", "State wheel convention if needed."] },
    { title: "Common MCQs", points: ["Path versus walk", "Bipartite criterion", "K_n and K_(m,n) counts", "Euler versus Hamiltonian"] },
    { title: "Must-practice question types", points: ["Degree counting", "Named graph family formulas", "Bipartite tests", "Euler-path existence", "Hamiltonian understanding questions"] },
  ],
});

units.push({
  id: "dpp-zone",
  title: "DPP Practice Zone",
  subtitle: "Mixed drill sets modeled on the uploaded DPP style: short prompts, proof-friendly writing, and exam-level pressure.",
  overview:
    "This zone is for active practice, not passive reading. The question styles mirror the uploaded PDF: rapid Boolean work, proof prompts, set-cardinality reasoning, modular computations, recurrence drills, and graph-path checks.",
  focus: ["Timed practice", "Pattern recognition", "Step discipline", "MCQ traps", "Exam writing"],
  summary: [
    {
      title: "How to use this zone",
      text: "Pick one drill set, set a short timer, write full working, then compare with the approach hints. The goal is not just getting the final answer but writing the answer in a way that earns marks.",
    },
    {
      title: "Best revision sequence",
      text: "Start with Logic or Proofs if you need confidence, then move to Algebra or Counting, and finish with mixed MCQs. Rotate solved examples and blank-paper attempts.",
    },
    {
      title: "Writing goal in exam mode",
      text: "Under time pressure, write the key formula, one justified transformation, and the final statement cleanly. Half-finished rough thinking rarely gets full marks.",
    },
  ],
  subtopics: [
    {
      id: "dpp-logic",
      title: "DPP Logic Drill Set",
      importance: "Important for Exam",
      intro:
        "This drill set mirrors the early pages of the DPP: truth tables, SOP or POS, K-map thinking, CNF or DNF conversion, satisfiability, and quantified translations.",
      intuition: paragraphs([
        "Logic questions reward discipline more than speed. If you write the symbol meaning and the first transformation correctly, the rest usually follows.",
      ]),
      definitions: definitionGrid([
        { term: "Clause", meaning: "An OR of literals inside a CNF formula.", example: "<code>(p or not q or r)</code>." },
        { term: "Literal", meaning: "A variable or its negation.", example: "<code>p</code> or <code>not p</code>." },
        { term: "Model", meaning: "An assignment of truth values satisfying the formula.", example: "Used in SAT questions." },
      ]),
      theory:
        paragraphs([
          "For fast exam work: remove implication first, apply De Morgan's laws second, and only then distribute or simplify. This order avoids most algebraic errors.",
        ]),
      formulas: formulaGrid([
        {
          title: "Fast implication rewrite",
          formula: "p &rarr; q &equiv; &not;p &or; q",
          symbols: "Turn implication into OR before CNF or DNF work.",
          when: "Use at the first step of most symbolic simplifications.",
          mistake: "Do not reverse the implication.",
        },
        {
          title: "Quantifier negation",
          formula: "&not;(&forall;x P(x)) &equiv; &exist;x &not;P(x)",
          symbols: "Flip the quantifier and negate the predicate.",
          when: "Use in rapid predicate drill questions.",
          mistake: "Do not keep the same quantifier.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Rapid SAT check",
          steps: [
            "Take <code>(p or not q) and (not p or q) and (not p or not q)</code>.",
            "Try <code>p=F, q=F</code>.",
            "Each clause becomes true, so the formula is satisfiable.",
          ],
          result: "A single satisfying assignment is enough.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "PDF pattern: logic and SAT",
          title: "Timed set 1",
          question: "Convert <code>p or not(q <-> p and r)</code> into DNF.",
          start: "Expand the biconditional into two implications before distributing.",
          answer: "Target a clean OR of AND terms and simplify duplicates at the end.",
        },
        {
          pattern: "PDF pattern: Sudoku SAT",
          title: "Timed set 2",
          question: "Write the exact-one condition for one digit in one row of Sudoku.",
          start: "Write existence plus uniqueness.",
          answer: "Use <code>exists c (P(r,c) and forall d (P(r,d) -> d=c))</code> or its SAT clause equivalent.",
        },
      ]),
      examAnswer: examAnswerBox([
        "State the atom or predicate meaning first.",
        "Rewrite implication or biconditional before expanding further.",
        "Apply De Morgan's law carefully if negation is present.",
        "For SAT, give either a satisfying assignment or prove none exists.",
        "For quantifiers, state the domain and write the translated formula.",
        "End with the final simplified or formal expression clearly boxed.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "If a formula has one true row, it is satisfiable; that does not make it a tautology."
        ),
    },
    {
      id: "dpp-proofs",
      title: "DPP Proofs Drill Set",
      importance: "Important for Exam",
      intro:
        "This drill set trains method selection: direct proof, contradiction, contraposition, induction, pigeonhole, and loop-invariant wording.",
      intuition: paragraphs([
        "The biggest proof-time saver is choosing the method early. If the claim is universal over integers, think direct proof or induction. If it states impossibility, think contradiction.",
      ]),
      definitions: definitionGrid([
        { term: "Method selection", meaning: "Choosing the proof type that best matches the theorem shape.", example: "Not every proof should start the same way." },
        { term: "Counterexample", meaning: "One example that disproves a universal claim.", example: "Enough to disprove 'always' statements." },
      ]),
      theory:
        paragraphs([
          "For timed proof writing, start by rewriting the statement in your own symbolic words. This often reveals whether contraposition or contradiction is cleaner than direct proof.",
        ]),
      formulas: formulaGrid([
        {
          title: "Contrapositive reminder",
          formula: "p &rarr; q &equiv; &not;q &rarr; &not;p",
          symbols: "Useful when the negated conclusion has a simple form.",
          when: "Use for parity and divisibility proofs.",
          mistake: "Do not confuse with converse.",
        },
        {
          title: "Induction skeleton",
          formula: "Base case -> Inductive hypothesis -> Inductive step",
          symbols: "Three parts, all required.",
          when: "Use for sequences or formulas over n.",
          mistake: "Do not skip the base case.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Disprove a universal claim quickly",
          steps: [
            "Claim: product of two irrational numbers is always irrational.",
            "Take <code>sqrt(2)</code> and <code>sqrt(2)</code>.",
            "Their product is 2, which is rational.",
          ],
          result: "One counterexample disproves the statement.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "PDF pattern: proof methods",
          title: "Timed set 1",
          question: "Prove that if <code>3n+2</code> is even, then n is even.",
          start: "Use contraposition or contradiction, not a messy direct proof.",
          answer: "Contraposition works cleanly by writing <code>n=2k+1</code> and showing <code>3n+2</code> becomes odd.",
        },
        {
          pattern: "PDF pattern: pigeonhole",
          title: "Timed set 2",
          question: "Show that in any 25 chosen days, some month contains at least 3 of them.",
          start: "Use 12 months as boxes.",
          answer: "If every month had at most 2 days, there would be at most 24 chosen days. Contradiction.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Write the given statement in symbolic or structural form first.",
        "Name the proof method explicitly.",
        "State the assumption that begins that method.",
        "Use definitions like even, odd, divisible, subset, or invariant immediately.",
        "Point to the contradiction or final implication clearly.",
        "End with one line concluding the theorem is proved.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students know the method name but still write an unstructured paragraph. A proof must show its logic one step at a time."
        ),
    },
    {
      id: "dpp-algebra",
      title: "DPP Algebra Drill Set",
      importance: "Important for Exam",
      intro:
        "This drill set mirrors the group, ring, field, primitive-root, and Diffie-Hellman question style of the uploaded sheets.",
      intuition: paragraphs([
        "Algebra drills are checklist-heavy. For group questions, use the axioms. For field questions, search for one missing inverse. For primitive roots, compare the order with the group order.",
      ]),
      definitions: definitionGrid([
        { term: "Checklist proof", meaning: "A proof organized around required axioms or criteria.", example: "Perfect for group and ring classification." },
        { term: "Generator test", meaning: "A quick way to see whether one element produces the whole group.", example: "Often done with order or gcd." },
      ]),
      theory:
        paragraphs([
          "The fastest exam strategy is to identify the structure first: additive group, multiplicative group, ring, or field. Each type has a different identity element and a different notion of inverse.",
        ]),
      formulas: formulaGrid([
        {
          title: "Additive order",
          formula: "ord(a) = n / gcd(n, a)",
          symbols: "For <code>Z_n</code> under addition.",
          when: "Use for generator and order questions in additive groups.",
          mistake: "Not for multiplicative groups.",
        },
        {
          title: "Primitive root condition",
          formula: "ord(g) = p - 1",
          symbols: "Needed for a primitive root modulo prime p.",
          when: "Use in cryptography and generator questions.",
          mistake: "One early return to 1 means the element is not primitive.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Fast field rejection",
          steps: [
            "Check <code>Z6</code>.",
            "Nonzero element 2 has no inverse modulo 6.",
            "Therefore <code>Z6</code> is not a field.",
          ],
          result: "One missing nonzero inverse is enough.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "PDF pattern: generators and orders",
          title: "Timed set 1",
          question: "Find all generators of <code>Z12</code> under addition modulo 12.",
          start: "Take elements coprime to 12.",
          answer: "The generators are 1, 5, 7, and 11.",
        },
        {
          pattern: "PDF pattern: Diffie-Hellman",
          title: "Timed set 2",
          question: "With <code>p=13</code>, <code>g=2</code>, and private keys 4 and 3, compute the shared key.",
          start: "First compute the public keys.",
          answer: "Public keys are 3 and 8, and the shared key is 1.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Identify the algebraic structure first.",
        "For groups, check closure, associativity, identity, and inverse.",
        "For fields, test whether every nonzero element has an inverse.",
        "For order or generator questions, compute the element order carefully.",
        "For primitive roots, compare the order with <code>p-1</code>.",
        "In cryptography questions, reduce modulo p at every exponentiation step.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "The identity is 0 in additive groups and 1 in multiplicative groups. Mixing them causes many avoidable mistakes."
        ),
    },
    {
      id: "dpp-counting",
      title: "DPP Counting Drill Set",
      importance: "Important for Exam",
      intro:
        "This drill set matches the recurrence and generating-function questions from the reference PDF.",
      intuition: paragraphs([
        "The fastest route is to classify first: exact recurrence formula, growth only, or generating-function coefficient question.",
      ]),
      definitions: definitionGrid([
        { term: "Case selection", meaning: "Choosing the correct method among recurrence solving, Master theorem, and generating-function extraction.", example: "The first exam decision in counting problems." },
      ]),
      theory:
        paragraphs([
          "If the recurrence looks like <code>a_n</code> with previous terms, think sequence methods. If it looks like <code>T(n)=aT(n/b)+f(n)</code>, think divide and conquer or Master theorem. If the question asks 'number of ways', think generating functions.",
        ]),
      formulas: formulaGrid([
        {
          title: "Master quick check",
          formula: "Compare f(n) with n^(log_b a)",
          symbols: "This decides the Master case.",
          when: "Use in asymptotic divide-and-conquer drills.",
          mistake: "Do not skip the comparison step.",
        },
        {
          title: "Coefficient extraction",
          formula: "[x^r] F(x)",
          symbols: "Read as 'coefficient of x^r in F(x)'.",
          when: "Use in generating-function counting questions.",
          mistake: "Do not stop after writing the generating function if the question wants the actual coefficient.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Master theorem quick solve",
          steps: [
            "For <code>T(n)=2T(n/2)+n</code>, compute the critical term n.",
            "Since <code>f(n)=n</code> matches it, use case 2.",
            "Therefore <code>T(n)=Theta(n log n)</code>.",
          ],
          result: "One clean comparison is enough.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "PDF pattern: recurrence",
          title: "Timed set 1",
          question: "Solve or estimate <code>T(n)=8T(n/2)+n^2</code>.",
          start: "Compare with <code>n^(log_2 8)=n^3</code>.",
          answer: "Recursive work dominates, so <code>T(n)=Theta(n^3)</code>.",
        },
        {
          pattern: "PDF pattern: generating functions",
          title: "Timed set 2",
          question: "What is the generating function for the sequence <code>2,-2,2,-2,...</code>?",
          start: "Recognize alternating geometric behavior.",
          answer: "The generating function is <code>2/(1+x)</code> if indexing starts at 0.",
        },
      ]),
      examAnswer: examAnswerBox([
        "First classify the problem type: recurrence, asymptotic recurrence, or generating-function count.",
        "If it is a linear recurrence, write the method such as characteristic equation or iteration.",
        "If it is divide-and-conquer, compute the Master comparison quantity.",
        "If it is a generating-function problem, define the factor or the series clearly.",
        "Show enough algebra to justify the final expression or asymptotic bound.",
        "State the final exact or asymptotic answer clearly at the end.",
      ]),
      extras:
        callout(
          "mistake",
          "Common Mistake",
          "Students switch between exact formulas and asymptotic symbols in the same line without saying which kind of answer the question asked for."
        ),
    },
    {
      id: "dpp-graph",
      title: "DPP Graph Drill Set",
      importance: "Important for Exam",
      intro:
        "This drill set is for rapid graph-family formulas, bipartite checks, and Euler or Hamiltonian reasoning.",
      intuition: paragraphs([
        "Graph questions usually become simple once you identify the correct family or criterion. The trap is mixing vocabulary or applying the wrong criterion.",
      ]),
      definitions: definitionGrid([
        { term: "Criterion question", meaning: "A question solved by a yes/no theorem such as the odd-cycle test or Euler degree condition.", example: "Bipartite and Euler tasks often work this way." },
      ]),
      theory:
        paragraphs([
          "Use formulas for standard families and theorems for structure checks. Avoid inventing complicated arguments when a standard criterion already answers the question.",
        ]),
      formulas: formulaGrid([
        {
          title: "Euler path test",
          formula: "Connected + 0 or 2 odd-degree vertices",
          symbols: "0 odd gives a circuit, 2 odd gives an open Euler path.",
          when: "Use for edge-traversal problems.",
          mistake: "Hamiltonian questions need different thinking.",
        },
        {
          title: "Bipartite test",
          formula: "No odd cycle",
          symbols: "Equivalent to 2-colorability.",
          when: "Use to accept or reject bipartiteness quickly.",
          mistake: "One odd cycle is enough to fail the test.",
        },
      ]),
      examples: exampleGrid([
        {
          title: "Quick family count",
          steps: [
            "For <code>K_(3,5)</code>, use the complete bipartite formula.",
            "Edges = <code>3*5 = 15</code>.",
          ],
          result: "Named-family questions should be fast marks.",
        },
      ]),
      practice: practiceGrid([
        {
          pattern: "PDF-style theory drill",
          title: "Timed set 1",
          question: "Can a connected graph with exactly two odd-degree vertices have an Euler path?",
          start: "Use the criterion directly.",
          answer: "Yes. Such a graph has an Euler path starting at one odd vertex and ending at the other.",
        },
        {
          pattern: "Standard-family drill",
          title: "Timed set 2",
          question: "Find the number of edges in <code>Q4</code>.",
          start: "Use the hypercube edge formula.",
          answer: "Edges = <code>4*2^3 = 32</code>.",
        },
      ]),
      examAnswer: examAnswerBox([
        "Identify the graph family or the relevant criterion first.",
        "If the graph is named, write the standard formula immediately.",
        "If the question is about bipartiteness, check for odd cycles.",
        "If the question is about Euler paths, count odd-degree vertices and check connectedness.",
        "State clearly whether the problem is edge-based or vertex-based.",
        "Write the final conclusion in one precise graph-theory sentence.",
      ]),
      extras:
        callout(
          "trap",
          "MCQ Trap",
          "A graph can be connected and still fail to have an Euler path if it has more than two odd-degree vertices."
        ),
    },
  ],
  commonMistakes: [
    {
      title: "Exam-mode mistakes",
      points: [
        "Writing final answers without showing the first justified step.",
        "Choosing the wrong method under time pressure.",
        "Skipping definitions when the question explicitly asks for theory.",
        "Not labeling assumptions in proof-heavy questions.",
      ],
    },
  ],
  proofBank: [
    {
      title: "Rapid-answer template",
      when: "Use when the question is short but still needs full-credit structure.",
      steps: [
        "Write the key definition or formula first.",
        "Substitute the given values or assumptions.",
        "Show one or two justified transformations.",
        "State the conclusion in the language of the question.",
      ],
      note: "This is especially helpful for 2-mark and 5-mark theory-plus-calculation questions.",
    },
  ],
  codeLab: [
    {
      title: "Quick truth table tool",
      note: "Helpful for fast logic drilling.",
      code: truthTableCode,
    },
    {
      title: "Quick recurrence tool",
      note: "Helpful for recurrence and growth intuition.",
      code: recurrenceCode,
    },
  ],
  mcqs: [
    { question: "In a timed logic question, the safest first step for implication is:", options: ["Guess the truth table", "Rewrite <code>p -> q</code> as <code>not p or q</code>", "Use contradiction immediately", "Set all variables true"], answer: "Rewrite <code>p -> q</code> as <code>not p or q</code>", explanation: "This standard rewrite starts many symbolic simplifications cleanly.", trap: "Do not delay the standard transformation." },
    { question: "A universal statement is disproved by:", options: ["Another theorem", "One counterexample", "Two examples", "A truth table only"], answer: "One counterexample", explanation: "A single failure disproves an 'all' statement.", trap: "Students sometimes think many examples are needed." },
    { question: "When checking whether Z_n is a field, the fastest test is usually:", options: ["Draw a graph", "Check whether n is prime", "Find a generator first", "Write a K-map"], answer: "Check whether n is prime", explanation: "For simple modular rings, prime modulus is the key test.", trap: "Generator questions belong to cyclic groups, not field testing." },
    { question: "For <code>T(n)=2T(n/2)+n</code>, the asymptotic answer is:", options: ["Theta(n)", "Theta(log n)", "Theta(n log n)", "Theta(n^2)"], answer: "Theta(n log n)", explanation: "This is the standard Master theorem case 2 example.", trap: "Students often stop at the critical term n and miss the extra log factor." },
    { question: "The coefficient of <code>x^8</code> in a product generating function usually counts:", options: ["A derivative", "A total of 8 chosen units", "The eighth prime", "A graph path"], answer: "A total of 8 chosen units", explanation: "The exponent tracks the total amount in counting problems.", trap: "Coefficient extraction is a counting operation here." },
    { question: "A connected graph with exactly two odd-degree vertices has:", options: ["An Euler circuit", "No Euler path", "An Euler path", "A Hamiltonian cycle"], answer: "An Euler path", explanation: "Exactly two odd vertices give an open Euler path.", trap: "All-even is needed for an Euler circuit." },
    { question: "In Diffie-Hellman, the private key is:", options: ["The modulus p", "The generator g", "The exponent chosen secretly", "The shared public base"], answer: "The exponent chosen secretly", explanation: "The exponent is kept private.", trap: "The base and modulus are public." },
    { question: "Which phrase best describes a good 5-mark proof answer?", options: ["One-line final result", "Definition plus justified steps plus conclusion", "Only symbols", "Only examples"], answer: "Definition plus justified steps plus conclusion", explanation: "That structure earns marks reliably.", trap: "A correct but unexplained result may lose marks." },
    { question: "A hidden odd cycle destroys:", options: ["Connectivity only", "Bipartiteness", "Completeness", "Degree sum"], answer: "Bipartiteness", explanation: "A graph is bipartite iff it has no odd cycle.", trap: "Students often focus only on visible partitions." },
    { question: "The main purpose of this DPP zone is:", options: ["Replace theory entirely", "Provide active exam-style practice", "Teach only code", "Avoid proofs"], answer: "Provide active exam-style practice", explanation: "It is designed for timed drill and answer writing.", trap: "It supplements theory; it does not replace it." },
  ],
  viva: [
    "What is the first step you take in a CNF or DNF conversion?",
    "How do you choose between contradiction and contraposition?",
    "What is the quickest field test for Z_n?",
    "What does the coefficient of x^r represent in a counting generating function?",
    "How do you tell Euler and Hamiltonian questions apart?",
  ],
  revision: [
    { title: "Definitions", points: ["Clause, literal, counterexample, generator, coefficient extraction, criterion question."] },
    { title: "Exam rules", points: ["Write definitions first.", "Name the method.", "Show one justified step before the result.", "State the final answer in the question's language."] },
    { title: "Common traps", points: ["Tautology versus satisfiable", "Converse versus contrapositive", "Nonzero versus invertible", "Euler versus Hamiltonian", "Exact versus asymptotic answer"] },
    { title: "Fast formulas", points: ["<code>p -> q equiv not p or q</code>", "<code>ord(a)=n/gcd(n,a)</code> in additive groups", "Master theorem comparison term <code>n^(log_b a)</code>", "Handshake lemma"] },
    { title: "Must-practice question types", points: ["K-map and SAT drills", "Short proofs", "Modulo inverse and generator questions", "Recurrence-growth identification", "Graph criterion questions"] },
    { title: "Exam-day checklist", points: ["Read the command word carefully.", "Box the final answer.", "Keep notation consistent.", "Leave time for one MCQ recheck at the end."] },
  ],
});

const sectionMeta = [
  { key: "intuition", title: "Beginner Intuition" },
  { key: "definitions", title: "Basic Word Definitions" },
  { key: "theory", title: "Deep Theory" },
  { key: "formulas", title: "Formula / Symbol Explanation" },
  { key: "examples", title: "Step-by-Step Solved Examples" },
  { key: "practice", title: "DPP-Style Practice" },
  { key: "examAnswer", title: "Exam Answer Format" },
  { key: "extras", title: "Exam Pitfalls, Templates, and Tools" },
];

let currentUnitId = localStorage.getItem(STORAGE_KEYS.unit) || units[0].id;

const buildSearchIndex = () => {
  const index = [];
  units.forEach((unit) => {
    unit.subtopics.forEach((subtopic) => {
      const body = sectionMeta
        .map((section) => subtopic[section.key] || "")
        .join(" ");
      index.push({
        type: "Subtopic",
        unitId: unit.id,
        unitTitle: unit.title,
        title: subtopic.title,
        anchorId: subtopic.id,
        text: stripHTML(`${unit.title} ${subtopic.title} ${subtopic.intro} ${body}`),
      });
    });

    index.push({
      type: "Unit Review",
      unitId: unit.id,
      unitTitle: unit.title,
      title: `${unit.title} - MCQ, Viva, and Revision`,
      anchorId: `unit-${unit.id}-mcq`,
      text: [
        unit.title,
        unit.mcqs.map((item) => `${item.question} ${item.answer} ${item.explanation} ${item.trap}`).join(" "),
        unit.viva.join(" "),
        unit.revision.map((item) => `${item.title} ${item.points.join(" ")}`).join(" "),
        (unit.commonMistakes || []).map((item) => `${item.title} ${item.points.join(" ")}`).join(" "),
        (unit.proofBank || []).map((item) => `${item.title} ${item.when} ${item.steps.join(" ")} ${item.note || ""}`).join(" "),
      ]
        .join(" ")
        .replace(/\s+/g, " "),
    });
  });
  return index;
};

const searchIndex = buildSearchIndex();

const fallbackCopy = (text) => {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "absolute";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
};

const snippetFor = (query, text) => {
  const lowered = text.toLowerCase();
  const needle = query.toLowerCase();
  const index = lowered.indexOf(needle);
  if (index === -1) {
    return text.slice(0, 180) + (text.length > 180 ? "..." : "");
  }
  const start = Math.max(0, index - 70);
  const end = Math.min(text.length, index + 110);
  return `${start > 0 ? "..." : ""}${text.slice(start, end)}${end < text.length ? "..." : ""}`;
};

const renderSubtopic = (subtopic) => `
  <article class="subtopic-card" id="${subtopic.id}">
    <div class="subtopic-card-header">
      <div>
        <h4>${subtopic.title}</h4>
        <p class="subtopic-intro">${subtopic.intro}</p>
      </div>
      <span class="importance-tag">${subtopic.importance}</span>
    </div>
    ${sectionMeta
      .map((section, index) =>
        subtopic[section.key]
          ? renderSectionBlock(index + 1, section.title, subtopic[section.key], index < 2)
          : ""
      )
      .join("")}
  </article>
`;

const renderUnitResources = (unit) => {
  const cards = [];
  if (unit.commonMistakes?.length) {
    cards.push(`
      <div class="resource-card">
        <h4>Common Mistakes</h4>
        ${mistakeGrid(unit.commonMistakes)}
      </div>
    `);
  }
  if (unit.proofBank?.length) {
    cards.push(`
      <div class="resource-card">
        <h4>Proof Templates and Frameworks</h4>
        ${templateGrid(unit.proofBank)}
      </div>
    `);
  }
  if (unit.codeLab?.length) {
    cards.push(`
      <div class="resource-card">
        <h4>Coding Section</h4>
        ${codeGrid(unit.codeLab)}
      </div>
    `);
  }
  if (!cards.length) {
    return "";
  }
  return `
    <section class="surface-card" id="unit-${unit.id}-resources">
      <p class="section-label">Unit Toolkit</p>
      <h3 class="section-heading">Common Mistakes, Templates, and Coding Support</h3>
      <div class="resource-grid">
        ${cards.join("")}
      </div>
    </section>
  `;
};

const renderUnit = (unitId) => {
  const unit = units.find((item) => item.id === unitId) || units[0];
  currentUnitId = unit.id;
  localStorage.setItem(STORAGE_KEYS.unit, currentUnitId);
  currentUnitLabel.textContent = unit.title;

  contentRoot.innerHTML = `
    <section class="unit-shell">
      <div class="unit-hero">
        <p class="section-label">Exam-Focused Unit</p>
        <h3>${unit.title}</h3>
        <p class="unit-hero-copy">${unit.overview}</p>
        <div class="focus-row">
          ${unit.focus.map((item) => `<span class="focus-tag">${item}</span>`).join("")}
        </div>
      </div>

      <div class="unit-layout">
        <section class="unit-summary-grid">
          ${unit.summary
            .map(
              (item) => `
                <article class="unit-summary-card">
                  <h4>${item.title}</h4>
                  <p>${item.text}</p>
                </article>
              `
            )
            .join("")}
        </section>

        <section class="subtopic-nav-card surface-card">
          <p class="section-label">Subtopics</p>
          <h3 class="section-heading">Jump Inside This Unit</h3>
          <div class="subtopic-chip-row">
            ${unit.subtopics
              .map(
                (subtopic) => `
                  <button class="subtopic-chip" type="button" data-scroll-target="${subtopic.id}">
                    ${subtopic.title}
                  </button>
                `
              )
              .join("")}
          </div>
        </section>

        ${unit.subtopics.map(renderSubtopic).join("")}

        ${renderUnitResources(unit)}

        <section class="surface-card" id="unit-${unit.id}-mcq">
          <p class="section-label">MCQ and Viva</p>
          <h3 class="section-heading">${unit.title} MCQ and Viva Section</h3>
          ${mcqGrid(unit.mcqs)}
          <div class="resource-card" style="margin-top: 18px;">
            <h4>Viva Rapid Fire</h4>
            ${listHTML(unit.viva)}
          </div>
        </section>

        <section class="surface-card" id="unit-${unit.id}-revision">
          <p class="section-label">Quick Revision Sheet</p>
          <h3 class="section-heading">${unit.title} Quick Revision Sheet</h3>
          ${revisionGrid(unit.revision)}
        </section>
      </div>
    </section>
  `;

  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.unitId === unit.id);
  });
};

const renderSidebar = () => {
  unitNav.innerHTML = units
    .map(
      (unit) => `
        <button class="nav-button ${unit.id === currentUnitId ? "active" : ""}" type="button" data-unit-id="${unit.id}">
          <strong>${unit.title}</strong>
          <span>${unit.subtitle}</span>
        </button>
      `
    )
    .join("");
};

const showSearchResults = (query) => {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    searchResults.classList.add("hidden");
    searchResults.innerHTML = "";
    return;
  }

  const results = searchIndex
    .filter((item) => item.text.toLowerCase().includes(trimmed.toLowerCase()))
    .slice(0, 18);

  searchResults.classList.remove("hidden");
  searchResults.innerHTML = `
    <div class="search-results-header">
      <div>
        <p class="section-label">Search Results</p>
        <h3 class="section-heading">${results.length} result${results.length === 1 ? "" : "s"} for "${trimmed}"</h3>
      </div>
      <span class="result-badge">Searches notes, formulas, solved examples, and unit review blocks</span>
    </div>
    <div class="search-results-grid">
      ${
        results.length
          ? results
              .map(
                (item) => `
                  <button class="search-result-item" type="button" data-result-unit="${item.unitId}" data-result-anchor="${item.anchorId}">
                    <strong>${item.title}</strong>
                    <p>${item.unitTitle} · ${item.type}</p>
                    <p>${snippetFor(trimmed, item.text)}</p>
                  </button>
                `
              )
              .join("")
          : `<div class="search-result-item"><strong>No direct match found.</strong><p>Try a shorter keyword such as "tautology", "Hilbert", "generator", "Master", "bipartite", or "Diffie".</p></div>`
      }
    </div>
  `;
};

const applyTheme = (theme) => {
  const dark = theme === "dark";
  document.body.classList.toggle("dark-mode", dark);
  themeToggle.querySelector(".toggle-label").textContent = dark ? "Light Mode" : "Dark Mode";
  localStorage.setItem(STORAGE_KEYS.theme, dark ? "dark" : "light");
};

const openSidebar = () => {
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("visible");
};

const closeSidebar = () => {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("visible");
};

document.addEventListener("click", (event) => {
  const unitButton = event.target.closest(".nav-button");
  if (unitButton) {
    renderUnit(unitButton.dataset.unitId);
    closeSidebar();
    return;
  }

  const subtopicButton = event.target.closest("[data-scroll-target]");
  if (subtopicButton) {
    const target = document.getElementById(subtopicButton.dataset.scrollTarget);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.querySelectorAll("details").forEach((detail, index) => {
        if (index < 2) {
          detail.open = true;
        }
      });
    }
    return;
  }

  const resultButton = event.target.closest(".search-result-item[data-result-unit]");
  if (resultButton) {
    const { resultUnit, resultAnchor } = resultButton.dataset;
    renderUnit(resultUnit);
    setTimeout(() => {
      const target = document.getElementById(resultAnchor);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.querySelectorAll("details").forEach((detail) => {
          detail.open = true;
        });
      }
    }, 50);
    closeSidebar();
    return;
  }

  const copyButton = event.target.closest(".copy-button");
  if (copyButton) {
    const text = copyButton.dataset.copy || "";
    const finishCopy = () => {
      const original = copyButton.textContent;
      copyButton.textContent = "Copied";
      window.setTimeout(() => {
        copyButton.textContent = original;
      }, 1200);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(finishCopy)
        .catch(() => {
          fallbackCopy(text);
          finishCopy();
        });
    } else {
      fallbackCopy(text);
      finishCopy();
    }
    return;
  }
});

searchInput.addEventListener("input", (event) => {
  showSearchResults(event.target.value);
});

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchResults.classList.add("hidden");
  searchResults.innerHTML = "";
  searchInput.focus();
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
  applyTheme(nextTheme);
});

menuToggle.addEventListener("click", openSidebar);
sidebarOverlay.addEventListener("click", closeSidebar);

backToTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", () => {
  backToTopButton.classList.toggle("visible", window.scrollY > 500);
});

renderSidebar();
renderUnit(currentUnitId);
applyTheme(localStorage.getItem(STORAGE_KEYS.theme) || "light");
