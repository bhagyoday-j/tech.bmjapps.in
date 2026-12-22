export interface CalculatorFieldOption {
  label: string;
  value: string;
}

export interface CalculatorField {
  key: string;
  label: string;
  type: "number" | "text" | "select";
  unit?: string | ((values: Record<string, string>) => string);
  placeholder?: string;
  step?: string;
  min?: string;
  max?: string;
  options?: CalculatorFieldOption[];
  defaultValue?: string;
  help?: string;
  showWhen?: (values: Record<string, string>) => boolean;
}

export interface CalculatorResultRow {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
  note?: string;
}

export interface CalculatorResult {
  results?: CalculatorResultRow[];
  note?: string;
}

export interface CalculatorDefinition {
  slug: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  formula: string;
  formulaNote?: string;
  notes?: string[];
  fields: CalculatorField[];
  compute: (values: Record<string, string>) => CalculatorResult;
}

export interface PharmaToolMeta {
  slug: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  kind: "calculator" | "camera";
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

export function formatNumber(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 0.001 || abs >= 1_000_000)) {
    return value.toExponential(3);
  }
  return String(parseFloat(value.toFixed(digits)));
}

function readNumber(values: Record<string, string>, key: string, label: string): number {
  const raw = (values[key] ?? "").trim();
  if (raw === "") throw new Error(`Enter ${label}.`);
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`${label} must be a valid number.`);
  return n;
}

function readPositive(values: Record<string, string>, key: string, label: string): number {
  const n = readNumber(values, key, label);
  if (n <= 0) throw new Error(`${label} must be greater than 0.`);
  return n;
}

function readNonNegative(values: Record<string, string>, key: string, label: string): number {
  const n = readNumber(values, key, label);
  if (n < 0) throw new Error(`${label} cannot be negative.`);
  return n;
}

function readOptionalPositive(
  values: Record<string, string>,
  key: string,
  label: string
): number | undefined {
  const raw = (values[key] ?? "").trim();
  if (raw === "") return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`${label} must be a valid number.`);
  if (n <= 0) throw new Error(`${label} must be greater than 0.`);
  return n;
}

/* ------------------------------------------------------------------ */
/* Molecular weight: formula parser and atomic weights                 */
/* ------------------------------------------------------------------ */

const ATOMIC_WEIGHT_LIST: [string, number][] = [
  ["H", 1.008], ["He", 4.0026], ["Li", 6.94], ["Be", 9.0122], ["B", 10.81],
  ["C", 12.011], ["N", 14.007], ["O", 15.999], ["F", 18.998], ["Ne", 20.18],
  ["Na", 22.99], ["Mg", 24.305], ["Al", 26.982], ["Si", 28.085], ["P", 30.974],
  ["S", 32.06], ["Cl", 35.45], ["Ar", 39.948], ["K", 39.098], ["Ca", 40.078],
  ["Sc", 44.956], ["Ti", 47.867], ["V", 50.942], ["Cr", 51.996], ["Mn", 54.938],
  ["Fe", 55.845], ["Co", 58.933], ["Ni", 58.693], ["Cu", 63.546], ["Zn", 65.38],
  ["Ga", 69.723], ["Ge", 72.63], ["As", 74.922], ["Se", 78.971], ["Br", 79.904],
  ["Kr", 83.798], ["Rb", 85.468], ["Sr", 87.62], ["Y", 88.906], ["Zr", 91.224],
  ["Nb", 92.906], ["Mo", 95.95], ["Tc", 98], ["Ru", 101.07], ["Rh", 102.91],
  ["Pd", 106.42], ["Ag", 107.87], ["Cd", 112.41], ["In", 114.82], ["Sn", 118.71],
  ["Sb", 121.76], ["Te", 127.6], ["I", 126.9], ["Xe", 131.29], ["Cs", 132.91],
  ["Ba", 137.33], ["La", 138.91], ["Ce", 140.12], ["Pr", 140.91], ["Nd", 144.24],
  ["Pm", 145], ["Sm", 150.36], ["Eu", 151.96], ["Gd", 157.25], ["Tb", 158.93],
  ["Dy", 162.5], ["Ho", 164.93], ["Er", 167.26], ["Tm", 168.93], ["Yb", 173.05],
  ["Lu", 174.97], ["Hf", 178.49], ["Ta", 180.95], ["W", 183.84], ["Re", 186.21],
  ["Os", 190.23], ["Ir", 192.22], ["Pt", 195.08], ["Au", 196.97], ["Hg", 200.59],
  ["Tl", 204.38], ["Pb", 207.2], ["Bi", 208.98], ["Po", 209], ["At", 210],
  ["Rn", 222], ["Fr", 223], ["Ra", 226], ["Ac", 227], ["Th", 232.04],
  ["Pa", 231.04], ["U", 238.03], ["Np", 237], ["Pu", 244], ["Am", 243],
  ["Cm", 247], ["Bk", 247], ["Cf", 251], ["Es", 252], ["Fm", 257],
  ["Md", 258], ["No", 259], ["Lr", 266], ["Rf", 267], ["Db", 268],
  ["Sg", 269], ["Bh", 270], ["Hs", 270], ["Mt", 278], ["Ds", 281],
  ["Rg", 282], ["Cn", 285], ["Nh", 286], ["Fl", 289], ["Mc", 290],
  ["Lv", 293], ["Ts", 294], ["Og", 294],
];

const ATOMIC_WEIGHTS: Record<string, number> = Object.fromEntries(ATOMIC_WEIGHT_LIST);

function parseSequence(input: string): Map<string, number> {
  let i = 0;
  const n = input.length;

  function parseUntil(stop?: string): Map<string, number> {
    const counts = new Map<string, number>();

    while (i < n) {
      const ch = input[i];

      if (stop && ch === stop) {
        i++;
        return counts;
      }

      if (ch === ")" || ch === "]") {
        throw new Error("Check the brackets in the formula.");
      }

      if (ch === "(" || ch === "[") {
        const close = ch === "(" ? ")" : "]";
        i++;
        const inner = parseUntil(close);
        const start = i;
        while (i < n && /[0-9]/.test(input[i])) i++;
        const multiplier = i > start ? parseInt(input.slice(start, i), 10) : 1;
        if (multiplier <= 0) throw new Error("Subscript counts must be greater than 0.");
        for (const [el, count] of inner) {
          counts.set(el, (counts.get(el) ?? 0) + count * multiplier);
        }
        continue;
      }

      if (/[A-Z]/.test(ch)) {
        const start = i;
        i++;
        while (i < n && /[a-z]/.test(input[i])) i++;
        const symbol = input.slice(start, i);
        if (!ATOMIC_WEIGHTS[symbol]) {
          throw new Error(`Unknown element "${symbol}". Check the element symbol.`);
        }
        const countStart = i;
        while (i < n && /[0-9]/.test(input[i])) i++;
        const count = i > countStart ? parseInt(input.slice(countStart, i), 10) : 1;
        if (count <= 0) throw new Error("Subscript counts must be greater than 0.");
        counts.set(symbol, (counts.get(symbol) ?? 0) + count);
        continue;
      }

      throw new Error(`Invalid character "${ch}" in the formula.`);
    }

    if (stop) throw new Error("A bracket is not closed in the formula.");
    return counts;
  }

  return parseUntil();
}

function parseChemicalFormula(raw: string): Map<string, number> {
  const formula = raw.replace(/\s+/g, "");
  if (!formula) throw new Error("Enter a chemical formula.");

  const segments = formula.split(/[·.*]/).filter((segment) => segment.length > 0);
  if (segments.length === 0) throw new Error("Enter a chemical formula.");

  const total = new Map<string, number>();
  for (let segment of segments) {
    let multiplier = 1;
    const match = segment.match(/^(\d+)(.*)$/);
    if (match) {
      multiplier = parseInt(match[1], 10);
      segment = match[2];
      if (!segment) {
        throw new Error("A hydrate multiplier needs a group after it.");
      }
      if (multiplier <= 0) throw new Error("Hydrate multipliers must be greater than 0.");
    }
    const counts = parseSequence(segment);
    for (const [element, count] of counts) {
      total.set(element, (total.get(element) ?? 0) + count * multiplier);
    }
  }

  if (total.size === 0) throw new Error("No elements found in the formula.");
  return total;
}

/* ------------------------------------------------------------------ */
/* Flow characterization tables                                        */
/* ------------------------------------------------------------------ */

function carrFlowCharacter(index: number): string {
  if (index <= 10) return "Excellent flow";
  if (index <= 15) return "Good flow";
  if (index <= 20) return "Fair flow";
  if (index <= 25) return "Passable";
  if (index <= 31) return "Poor flow";
  if (index <= 37) return "Very poor flow";
  return "Very, very poor flow";
}

function hausnerFlowCharacter(ratio: number): string {
  if (ratio <= 1.11) return "Excellent flow";
  if (ratio <= 1.18) return "Good flow";
  if (ratio <= 1.25) return "Fair flow";
  if (ratio <= 1.34) return "Passable";
  if (ratio <= 1.45) return "Poor flow";
  if (ratio <= 1.59) return "Very poor flow";
  return "Very, very poor flow";
}

/* ------------------------------------------------------------------ */
/* Calculator definitions                                              */
/* ------------------------------------------------------------------ */

export const PHARMA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "density-calculator",
    name: "Density Calculator",
    description:
      "Find the density of a solid or liquid from its mass and volume, with common unit conversions.",
    category: "Density & Flow",
    icon: "density",
    formula: "Density (ρ) = Mass (m) ÷ Volume (V)",
    formulaNote: "1 mL = 1 cm³. 1 g/mL = 1 g/cm³ = 1 kg/L = 1000 mg/mL.",
    notes: [
      "Use a calibrated balance and a clean volumetric flask or graduated cylinder for accurate results.",
      "Enter mass in grams and volume in millilitres.",
    ],
    fields: [
      { key: "mass", label: "Mass of sample", type: "number", unit: "g", defaultValue: "10", step: "any", min: "0" },
      { key: "volume", label: "Volume of sample", type: "number", unit: "mL", defaultValue: "10", step: "any", min: "0" },
    ],
    compute: (values) => {
      const mass = readPositive(values, "mass", "Mass of sample");
      const volume = readPositive(values, "volume", "Volume of sample");
      const density = mass / volume;
      return {
        results: [
          { label: "Density", value: formatNumber(density, 4), unit: "g/mL", highlight: true },
          { label: "Density", value: formatNumber(density, 4), unit: "g/cm³" },
          { label: "Density", value: formatNumber(density, 4), unit: "kg/L" },
          { label: "Density", value: formatNumber(density * 1000, 3), unit: "mg/mL" },
        ],
      };
    },
  },
  {
    slug: "bulk-tapped-density-calculator",
    name: "Bulk & Tapped Density Calculator",
    description:
      "Calculate bulk density and tapped density of a powder from its mass, bulk volume, and tapped volume.",
    category: "Density & Flow",
    icon: "bulk",
    formula: "Bulk density = Mass ÷ Bulk volume\nTapped density = Mass ÷ Tapped volume",
    formulaNote: "Both densities are shown in g/mL (equal to g/cm³).",
    notes: [
      "Tapped volume must be less than or equal to bulk volume.",
      "Use the same powder mass for both measurements.",
    ],
    fields: [
      { key: "mass", label: "Mass of powder", type: "number", unit: "g", defaultValue: "20", step: "any", min: "0" },
      { key: "bulkVolume", label: "Bulk volume (V₀)", type: "number", unit: "mL", defaultValue: "50", step: "any", min: "0" },
      { key: "tappedVolume", label: "Tapped volume (Vf)", type: "number", unit: "mL", defaultValue: "40", step: "any", min: "0" },
    ],
    compute: (values) => {
      const mass = readPositive(values, "mass", "Mass of powder");
      const bulkVolume = readPositive(values, "bulkVolume", "Bulk volume");
      const tappedVolume = readPositive(values, "tappedVolume", "Tapped volume");
      if (tappedVolume > bulkVolume) {
        throw new Error("Tapped volume must be less than or equal to bulk volume.");
      }
      const bulkDensity = mass / bulkVolume;
      const tappedDensity = mass / tappedVolume;
      return {
        results: [
          { label: "Bulk density", value: formatNumber(bulkDensity, 4), unit: "g/mL", highlight: true },
          { label: "Tapped density", value: formatNumber(tappedDensity, 4), unit: "g/mL", highlight: true },
          { label: "Bulk density", value: formatNumber(bulkDensity, 4), unit: "g/cm³" },
          { label: "Tapped density", value: formatNumber(tappedDensity, 4), unit: "g/cm³" },
        ],
      };
    },
  },
  {
    slug: "carrs-index-calculator",
    name: "Carr's Index Calculator",
    description:
      "Calculate Carr's compressibility index from bulk and tapped density and see the powder flow character.",
    category: "Density & Flow",
    icon: "carr",
    formula: "Carr's Index (%) = [(Tapped density − Bulk density) ÷ Tapped density] × 100",
    formulaNote: "A lower value means better powder flow.",
    notes: [
      "Flow character follows the common USP bulk density / tapped density table.",
      "Use densities in the same unit on both sides.",
    ],
    fields: [
      { key: "bulkDensity", label: "Bulk density", type: "number", unit: "g/mL", defaultValue: "0.40", step: "any", min: "0" },
      { key: "tappedDensity", label: "Tapped density", type: "number", unit: "g/mL", defaultValue: "0.50", step: "any", min: "0" },
    ],
    compute: (values) => {
      const bulk = readPositive(values, "bulkDensity", "Bulk density");
      const tapped = readPositive(values, "tappedDensity", "Tapped density");
      if (tapped < bulk) {
        throw new Error("Tapped density must be greater than or equal to bulk density.");
      }
      const index = ((tapped - bulk) / tapped) * 100;
      return {
        results: [
          { label: "Carr's index (compressibility index)", value: formatNumber(index, 2), unit: "%", highlight: true },
          { label: "Powder flow character", value: carrFlowCharacter(index) },
        ],
        note:
          "Flow guide: ≤10 excellent, 11–15 good, 16–20 fair, 21–25 passable, 26–31 poor, 32–37 very poor, >37 very, very poor.",
      };
    },
  },
  {
    slug: "hausner-ratio-calculator",
    name: "Hausner Ratio Calculator",
    description:
      "Calculate the Hausner ratio from tapped and bulk density and check the expected powder flow.",
    category: "Density & Flow",
    icon: "hausner",
    formula: "Hausner Ratio = Tapped density ÷ Bulk density",
    formulaNote: "A ratio below about 1.25 is linked to good powder flow.",
    notes: [
      "Use densities in the same unit on both sides.",
      "Flow character follows the common Hausner ratio table.",
    ],
    fields: [
      { key: "bulkDensity", label: "Bulk density", type: "number", unit: "g/mL", defaultValue: "0.40", step: "any", min: "0" },
      { key: "tappedDensity", label: "Tapped density", type: "number", unit: "g/mL", defaultValue: "0.50", step: "any", min: "0" },
    ],
    compute: (values) => {
      const bulk = readPositive(values, "bulkDensity", "Bulk density");
      const tapped = readPositive(values, "tappedDensity", "Tapped density");
      if (tapped < bulk) {
        throw new Error("Tapped density must be greater than or equal to bulk density.");
      }
      const ratio = tapped / bulk;
      return {
        results: [
          { label: "Hausner ratio", value: formatNumber(ratio, 3), highlight: true },
          { label: "Powder flow character", value: hausnerFlowCharacter(ratio) },
        ],
        note:
          "Flow guide: 1.00–1.11 excellent, 1.12–1.18 good, 1.19–1.25 fair, 1.26–1.34 passable, 1.35–1.45 poor, 1.46–1.59 very poor, >1.59 very, very poor.",
      };
    },
  },
  {
    slug: "percentage-strength-calculator",
    name: "Percentage Strength Calculator",
    description:
      "Calculate percentage strength as % w/v, % w/w, or % v/v and show the ratio strength.",
    category: "Solutions & Concentration",
    icon: "percent",
    formula: "% w/v = (g of solute ÷ mL of solution) × 100\n% w/w = (g of solute ÷ g of solution) × 100\n% v/v = (mL of solute ÷ mL of solution) × 100",
    formulaNote: "Percentage strength tells how many parts of solute are in 100 parts of solution.",
    notes: [
      "For % w/v, use the final volume of the solution, not the volume of solvent added.",
      "Ratio strength is the inverse of the percentage: 5% w/v = 1:20.",
    ],
    fields: [
      {
        key: "mode",
        label: "Strength type",
        type: "select",
        defaultValue: "wv",
        options: [
          { label: "% w/v (grams per 100 mL)", value: "wv" },
          { label: "% w/w (grams per 100 g)", value: "ww" },
          { label: "% v/v (mL per 100 mL)", value: "vv" },
        ],
      },
      {
        key: "solute",
        label: "Amount of solute",
        type: "number",
        unit: (values) => (values.mode === "vv" ? "mL" : "g"),
        defaultValue: "5",
        step: "any",
        min: "0",
      },
      {
        key: "solution",
        label: "Total amount of solution",
        type: "number",
        unit: (values) => (values.mode === "ww" ? "g" : "mL"),
        defaultValue: "100",
        step: "any",
        min: "0",
      },
    ],
    compute: (values) => {
      const mode = values.mode || "wv";
      const solute = readPositive(values, "solute", "Amount of solute");
      const solution = readPositive(values, "solution", "Total amount of solution");
      if ((mode === "ww" || mode === "vv") && solute > solution) {
        throw new Error("Solute amount cannot be greater than the total amount of solution.");
      }
      const percent = (solute / solution) * 100;
      const typeLabel =
        mode === "wv" ? "w/v (g per 100 mL)" : mode === "ww" ? "w/w (g per 100 g)" : "v/v (mL per 100 mL)";
      return {
        results: [
          { label: "Percentage strength", value: formatNumber(percent, 3), unit: `% ${typeLabel}`, highlight: true },
          { label: "Ratio strength", value: `1 : ${formatNumber(100 / percent, 2)}` },
        ],
      };
    },
  },
  {
    slug: "molarity-normality-calculator",
    name: "Molarity & Normality Calculator",
    description:
      "Calculate moles, molarity, and normality from mass, molar mass, volume, and n-factor.",
    category: "Solutions & Concentration",
    icon: "molarity",
    formula: "Moles = Mass (g) ÷ Molar mass (g/mol)\nMolarity (M) = Moles ÷ Volume (L)\nNormality (N) = Molarity × n-factor",
    formulaNote: "n-factor is the number of equivalents per mole (for example, 1 for NaCl, 2 for H₂SO₄).",
    notes: [
      "Volume is entered in millilitres and converted to litres inside the calculation.",
      "Normality is expressed as equivalents per litre (eq/L), which is the same as N.",
    ],
    fields: [
      { key: "mass", label: "Mass of solute", type: "number", unit: "g", defaultValue: "5.844", step: "any", min: "0" },
      { key: "molarMass", label: "Molar mass of solute", type: "number", unit: "g/mol", defaultValue: "58.44", step: "any", min: "0" },
      { key: "volume", label: "Volume of solution", type: "number", unit: "mL", defaultValue: "1000", step: "any", min: "0" },
      { key: "nFactor", label: "n-factor (equivalents per mole)", type: "number", defaultValue: "1", step: "any", min: "0", help: "Use 1 for NaCl and 2 for H₂SO₄." },
    ],
    compute: (values) => {
      const mass = readPositive(values, "mass", "Mass of solute");
      const molarMass = readPositive(values, "molarMass", "Molar mass");
      const volume = readPositive(values, "volume", "Volume of solution");
      const nFactor = readPositive(values, "nFactor", "n-factor");
      const moles = mass / molarMass;
      const volumeL = volume / 1000;
      const molarity = moles / volumeL;
      const normality = molarity * nFactor;
      return {
        results: [
          { label: "Amount of solute", value: formatNumber(moles, 4), unit: "mol" },
          { label: "Molarity", value: formatNumber(molarity, 4), unit: "mol/L (M)", highlight: true },
          { label: "Normality", value: formatNumber(normality, 4), unit: "eq/L (N)", highlight: true },
          { label: "Total equivalents", value: formatNumber(moles * nFactor, 4), unit: "eq" },
        ],
      };
    },
  },
  {
    slug: "dilution-calculator",
    name: "Dilution Calculator",
    description:
      "Use C₁V₁ = C₂V₂ to find the final volume, final concentration, or initial volume of a dilution.",
    category: "Solutions & Concentration",
    icon: "dilution",
    formula: "C₁ × V₁ = C₂ × V₂",
    formulaNote: "Dilution factor = C₁ ÷ C₂. Volume of diluent = V₂ − V₁.",
    notes: [
      "Keep the same concentration unit on both sides (for example, mg/mL or %).",
      "Keep the same volume unit on both sides (for example, mL).",
      "This tool expects a dilution: the final concentration must be lower than the initial concentration.",
    ],
    fields: [
      {
        key: "solveFor",
        label: "Find",
        type: "select",
        defaultValue: "V2",
        options: [
          { label: "Final volume (V₂)", value: "V2" },
          { label: "Final concentration (C₂)", value: "C2" },
          { label: "Initial volume (V₁)", value: "V1" },
        ],
      },
      {
        key: "c1",
        label: "Initial concentration (C₁)",
        type: "number",
        unit: "concentration unit",
        defaultValue: "10",
        step: "any",
        min: "0",
      },
      {
        key: "v1",
        label: "Initial volume (V₁)",
        type: "number",
        unit: "volume unit",
        defaultValue: "10",
        step: "any",
        min: "0",
        showWhen: (v) => v.solveFor !== "V1",
      },
      {
        key: "c2",
        label: "Final concentration (C₂)",
        type: "number",
        unit: "concentration unit",
        defaultValue: "1",
        step: "any",
        min: "0",
        showWhen: (v) => v.solveFor !== "C2",
      },
      {
        key: "v2",
        label: "Final volume (V₂)",
        type: "number",
        unit: "volume unit",
        defaultValue: "100",
        step: "any",
        min: "0",
        showWhen: (v) => v.solveFor !== "V2",
      },
    ],
    compute: (values) => {
      const mode = values.solveFor || "V2";
      const c1 = readPositive(values, "c1", "Initial concentration (C₁)");

      if (mode === "V2") {
        const v1 = readPositive(values, "v1", "Initial volume (V₁)");
        const c2 = readPositive(values, "c2", "Final concentration (C₂)");
        if (c2 >= c1) {
          throw new Error("Final concentration (C₂) must be lower than initial concentration (C₁) for a dilution.");
        }
        const v2 = (c1 * v1) / c2;
        const diluent = v2 - v1;
        return {
          results: [
            { label: "Final volume (V₂)", value: formatNumber(v2, 3), unit: "volume unit", highlight: true },
            { label: "Dilution factor (C₁ ÷ C₂)", value: formatNumber(c1 / c2, 3) },
            { label: "Volume of diluent to add", value: formatNumber(diluent, 3), unit: "volume unit" },
          ],
        };
      }

      if (mode === "C2") {
        const v1 = readPositive(values, "v1", "Initial volume (V₁)");
        const v2 = readPositive(values, "v2", "Final volume (V₂)");
        if (v2 <= v1) {
          throw new Error("Final volume (V₂) must be greater than initial volume (V₁) for a dilution.");
        }
        const c2 = (c1 * v1) / v2;
        return {
          results: [
            { label: "Final concentration (C₂)", value: formatNumber(c2, 4), unit: "concentration unit", highlight: true },
            { label: "Dilution factor (C₁ ÷ C₂)", value: formatNumber(v2 / v1, 3) },
            { label: "Volume of diluent to add", value: formatNumber(v2 - v1, 3), unit: "volume unit" },
          ],
        };
      }

      const c2 = readPositive(values, "c2", "Final concentration (C₂)");
      const v2 = readPositive(values, "v2", "Final volume (V₂)");
      if (c2 >= c1) {
        throw new Error("Final concentration (C₂) must be lower than initial concentration (C₁) for a dilution.");
      }
      const v1 = (c2 * v2) / c1;
      return {
        results: [
          { label: "Initial volume (V₁)", value: formatNumber(v1, 3), unit: "volume unit", highlight: true },
          { label: "Dilution factor (C₁ ÷ C₂)", value: formatNumber(c1 / c2, 3) },
          { label: "Volume of diluent to add", value: formatNumber(v2 - v1, 3), unit: "volume unit" },
        ],
      };
    },
  },
  {
    slug: "alligation-calculator",
    name: "Alligation Calculator",
    description:
      "Mix two strengths to get a target strength (alternate), or find the final strength of two mixed quantities (medial).",
    category: "Solutions & Concentration",
    icon: "alligation",
    formula:
      "Alternate: Quantity A = Total × |Target − B| ÷ |A − B|\nQuantity B = Total × |A − Target| ÷ |A − B|\nMedial: Final % = (Q₁C₁ + Q₂C₂) ÷ (Q₁ + Q₂)",
    formulaNote: "For alligation alternate, the target strength must fall between strength A and strength B.",
    notes: [
      "Use the same strength unit on all sides (for example, % w/v or % w/w).",
      "Use the same quantity unit for both components and the total (for example, g or mL).",
    ],
    fields: [
      {
        key: "mode",
        label: "Method",
        type: "select",
        defaultValue: "alternate",
        options: [
          { label: "Alternate — find quantities to mix", value: "alternate" },
          { label: "Medial — find final strength", value: "medial" },
        ],
      },
      { key: "strengthA", label: "Strength A", type: "number", unit: "%", defaultValue: "70", step: "any", min: "0" },
      { key: "strengthB", label: "Strength B", type: "number", unit: "%", defaultValue: "20", step: "any", min: "0" },
      {
        key: "targetStrength",
        label: "Target strength",
        type: "number",
        unit: "%",
        defaultValue: "50",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "medial",
      },
      {
        key: "totalQuantity",
        label: "Total quantity to prepare",
        type: "number",
        unit: "quantity unit",
        defaultValue: "100",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "medial",
      },
      {
        key: "quantityA",
        label: "Quantity of Strength A",
        type: "number",
        unit: "quantity unit",
        defaultValue: "60",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode === "medial",
      },
      {
        key: "quantityB",
        label: "Quantity of Strength B",
        type: "number",
        unit: "quantity unit",
        defaultValue: "40",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode === "medial",
      },
    ],
    compute: (values) => {
      const mode = values.mode || "alternate";
      const strengthA = readNonNegative(values, "strengthA", "Strength A");
      const strengthB = readNonNegative(values, "strengthB", "Strength B");

      if (mode === "medial") {
        const quantityA = readPositive(values, "quantityA", "Quantity of Strength A");
        const quantityB = readPositive(values, "quantityB", "Quantity of Strength B");
        const total = quantityA + quantityB;
        const finalStrength = (quantityA * strengthA + quantityB * strengthB) / total;
        return {
          results: [
            { label: "Final strength", value: formatNumber(finalStrength, 3), unit: "%", highlight: true },
            { label: "Total quantity", value: formatNumber(total, 3), unit: "quantity unit" },
            {
              label: "Active ingredient from A and B",
              value: formatNumber((quantityA * strengthA + quantityB * strengthB) / 100, 3),
              unit: "quantity unit",
            },
          ],
        };
      }

      const targetStrength = readNonNegative(values, "targetStrength", "Target strength");
      const totalQuantity = readPositive(values, "totalQuantity", "Total quantity to prepare");
      const low = Math.min(strengthA, strengthB);
      const high = Math.max(strengthA, strengthB);
      if (strengthA === strengthB) {
        throw new Error("Strength A and Strength B must be different for alligation alternate.");
      }
      if (targetStrength <= low || targetStrength >= high) {
        throw new Error("Target strength must be between Strength A and Strength B.");
      }
      const diff = Math.abs(strengthA - strengthB);
      const ratioA = Math.abs(targetStrength - strengthB) / diff;
      const ratioB = Math.abs(strengthA - targetStrength) / diff;
      const quantityA = totalQuantity * ratioA;
      const quantityB = totalQuantity * ratioB;
      return {
        results: [
          { label: "Quantity of Strength A", value: formatNumber(quantityA, 3), unit: "quantity unit", highlight: true, note: `Strength ${formatNumber(strengthA, 3)}%` },
          { label: "Quantity of Strength B", value: formatNumber(quantityB, 3), unit: "quantity unit", highlight: true, note: `Strength ${formatNumber(strengthB, 3)}%` },
          { label: "Alligation ratio (A : B)", value: `${formatNumber(Math.abs(targetStrength - strengthB), 3)} : ${formatNumber(Math.abs(strengthA - targetStrength), 3)}` },
        ],
      };
    },
  },
  {
    slug: "dose-calculator",
    name: "Dose Calculator",
    description:
      "Calculate a dose by body weight, or find how many tablets or capsules are needed for a prescribed dose.",
    category: "Dose & Clinical",
    icon: "dose",
    formula: "Dose (mg) = Dose per kg (mg/kg) × Body weight (kg)\nVolume (mL) = Dose (mg) ÷ Concentration (mg/mL)\nNumber of units = Required dose (mg) ÷ Strength per unit (mg)",
    formulaNote: "Daily totals are shown when a dose frequency is entered.",
    notes: [
      "For education only. Always check the dose against the product label and local clinical guidelines.",
      "Leave concentration or frequency empty to hide the extra results.",
    ],
    fields: [
      {
        key: "mode",
        label: "Calculation type",
        type: "select",
        defaultValue: "weight",
        options: [
          { label: "Dose by body weight", value: "weight" },
          { label: "Number of tablets or capsules", value: "units" },
        ],
      },
      {
        key: "bodyWeight",
        label: "Body weight",
        type: "number",
        unit: "kg",
        defaultValue: "70",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "units",
      },
      {
        key: "dosePerKg",
        label: "Dose per kg",
        type: "number",
        unit: "mg/kg",
        defaultValue: "5",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "units",
      },
      {
        key: "concentration",
        label: "Concentration (optional)",
        type: "number",
        unit: "mg/mL",
        placeholder: "e.g., 250",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "units",
      },
      {
        key: "requiredDose",
        label: "Prescribed dose",
        type: "number",
        unit: "mg",
        defaultValue: "500",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode === "units",
      },
      {
        key: "unitStrength",
        label: "Strength per tablet or capsule",
        type: "number",
        unit: "mg",
        defaultValue: "250",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode === "units",
      },
      {
        key: "frequency",
        label: "Doses per day (optional)",
        type: "number",
        unit: "per day",
        defaultValue: "3",
        placeholder: "e.g., 3",
        step: "any",
        min: "0",
      },
    ],
    compute: (values) => {
      const mode = values.mode || "weight";
      const frequency = readOptionalPositive(values, "frequency", "Doses per day");

      if (mode === "units") {
        const requiredDose = readPositive(values, "requiredDose", "Prescribed dose");
        const unitStrength = readPositive(values, "unitStrength", "Strength per tablet or capsule");
        const unitsPerDose = requiredDose / unitStrength;
        const results: CalculatorResultRow[] = [
          { label: "Number of tablets or capsules per dose", value: formatNumber(unitsPerDose, 3), unit: "units", highlight: true },
        ];
        if (frequency !== undefined) {
          results.push({ label: "Total tablets or capsules per day", value: formatNumber(unitsPerDose * frequency, 3), unit: "units" });
          results.push({ label: "Total daily dose", value: formatNumber(requiredDose * frequency, 3), unit: "mg" });
        }
        return { results };
      }

      const bodyWeight = readPositive(values, "bodyWeight", "Body weight");
      const dosePerKg = readPositive(values, "dosePerKg", "Dose per kg");
      const concentration = readOptionalPositive(values, "concentration", "Concentration");
      const dosePerDose = bodyWeight * dosePerKg;
      const results: CalculatorResultRow[] = [
        { label: "Dose per administration", value: formatNumber(dosePerDose, 3), unit: "mg", highlight: true },
      ];
      if (concentration !== undefined) {
        results.push({ label: "Volume per dose", value: formatNumber(dosePerDose / concentration, 3), unit: "mL" });
      }
      if (frequency !== undefined) {
        results.push({ label: "Total daily dose", value: formatNumber(dosePerDose * frequency, 3), unit: "mg" });
      }
      if (frequency !== undefined && concentration !== undefined) {
        results.push({ label: "Total daily volume", value: formatNumber((dosePerDose * frequency) / concentration, 3), unit: "mL" });
      }
      return { results };
    },
  },
  {
    slug: "ph-calculator",
    name: "pH Calculator",
    description:
      "Convert between hydrogen ion concentration and pH, and find pOH and hydroxide ion concentration.",
    category: "Chemical & Physical",
    icon: "ph",
    formula: "pH = −log₁₀[H⁺]\npOH = 14 − pH\n[OH⁻] = 10^−pOH",
    formulaNote: "Calculated for water at 25 °C, where pKw = 14.",
    notes: [
      "Enter hydrogen ion concentration in mol/L (for example, 0.001 or 1e-3).",
      "For the pH to concentration mode, enter a pH value from 0 to 14.",
    ],
    fields: [
      {
        key: "mode",
        label: "Conversion type",
        type: "select",
        defaultValue: "h",
        options: [
          { label: "From [H⁺] concentration to pH", value: "h" },
          { label: "From pH to [H⁺] concentration", value: "ph" },
        ],
      },
      {
        key: "hConcentration",
        label: "Hydrogen ion concentration [H⁺]",
        type: "number",
        unit: "mol/L",
        defaultValue: "0.001",
        placeholder: "e.g., 0.001",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "ph",
      },
      {
        key: "ph",
        label: "pH value",
        type: "number",
        unit: "pH",
        defaultValue: "7",
        step: "any",
        min: "0",
        max: "14",
        showWhen: (v) => v.mode === "ph",
      },
    ],
    compute: (values) => {
      const mode = values.mode || "h";
      if (mode === "ph") {
        const ph = readNumber(values, "ph", "pH value");
        if (ph < 0 || ph > 14) throw new Error("Enter a pH value from 0 to 14.");
        const pOH = 14 - ph;
        const h = Math.pow(10, -ph);
        const oh = Math.pow(10, -pOH);
        return {
          results: [
            { label: "pH", value: formatNumber(ph, 3), highlight: true },
            { label: "pOH", value: formatNumber(pOH, 3) },
            { label: "Hydrogen ion concentration [H⁺]", value: formatNumber(h, 4), unit: "mol/L" },
            { label: "Hydroxide ion concentration [OH⁻]", value: formatNumber(oh, 4), unit: "mol/L" },
          ],
        };
      }

      const h = readPositive(values, "hConcentration", "Hydrogen ion concentration [H⁺]");
      const ph = -Math.log10(h);
      const pOH = 14 - ph;
      const oh = Math.pow(10, -pOH);
      return {
        results: [
          { label: "pH", value: formatNumber(ph, 3), highlight: true },
          { label: "pOH", value: formatNumber(pOH, 3) },
          { label: "Hydrogen ion concentration [H⁺]", value: formatNumber(h, 4), unit: "mol/L" },
          { label: "Hydroxide ion concentration [OH⁻]", value: formatNumber(oh, 4), unit: "mol/L" },
        ],
      };
    },
  },
  {
    slug: "molecular-weight-calculator",
    name: "Molecular Weight Calculator",
    description:
      "Calculate molecular weight from a chemical formula, with element composition and hydrate support.",
    category: "Chemical & Physical",
    icon: "molecular",
    formula: "Molecular weight = Σ (number of atoms × atomic weight) for each element",
    formulaNote: "Supports groups like Ca(OH)₂ and hydrates like CuSO₄·5H₂O.",
    notes: [
      "Uses standard average atomic weights.",
      "Type element symbols with the correct capital letter, for example Na, Cl, or Ca.",
      "Use · or . for hydrates, for example CuSO4·5H2O.",
    ],
    fields: [
      {
        key: "formula",
        label: "Chemical formula",
        type: "text",
        defaultValue: "C6H12O6",
        placeholder: "e.g., C6H12O6, Ca(OH)2, CuSO4·5H2O",
        help: "Parentheses (), brackets [], and hydrate dots are supported.",
      },
    ],
    compute: (values) => {
      const counts = parseChemicalFormula(values.formula || "");
      let totalWeight = 0;
      let totalAtoms = 0;

      for (const [symbol, count] of counts) {
        totalWeight += count * ATOMIC_WEIGHTS[symbol];
        totalAtoms += count;
      }

      // Build composition rows now that the total weight is known.
      const rows = [...counts.entries()].map(([symbol, count]) => {
        const mass = count * ATOMIC_WEIGHTS[symbol];
        return {
          label: `${symbol} × ${count}`,
          value: `${formatNumber(mass, 3)} g/mol`,
          unit: `${formatNumber((mass / totalWeight) * 100, 2)}%`,
        };
      });

      return {
        results: [
          { label: "Molecular weight", value: formatNumber(totalWeight, 3), unit: "g/mol", highlight: true },
          { label: "Total atoms in one molecule", value: formatNumber(totalAtoms, 0), unit: "atoms" },
          ...rows,
        ],
      };
    },
  },
  {
    slug: "half-life-calculator",
    name: "Half-Life Calculator",
    description:
      "Find the amount remaining, the time to reach a target amount, or the half-life from measured data.",
    category: "Dose & Clinical",
    icon: "half-life",
    formula: "Amount remaining = A₀ × (1/2)^(t ÷ t½)\nTime = t½ × log₂(A₀ ÷ At)\nHalf-life = t × ln(2) ÷ ln(A₀ ÷ At)",
    formulaNote: "A₀ is the initial amount, At is the target or measured amount, t is time, and t½ is half-life.",
    notes: [
      "Use the same time unit for half-life and elapsed time.",
      "Use the same amount unit for all amounts (for example, mg or mL).",
      "This is first-order decay. It does not model loading doses or saturable kinetics.",
    ],
    fields: [
      {
        key: "mode",
        label: "Find",
        type: "select",
        defaultValue: "remaining",
        options: [
          { label: "Amount remaining after time", value: "remaining" },
          { label: "Time to reach a target amount", value: "time" },
          { label: "Half-life from measured data", value: "halfLife" },
        ],
      },
      {
        key: "initialAmount",
        label: "Initial amount (A₀)",
        type: "number",
        unit: "amount unit (e.g., mg)",
        defaultValue: "100",
        step: "any",
        min: "0",
      },
      {
        key: "halfLife",
        label: "Half-life (t½)",
        type: "number",
        unit: "time unit (e.g., h)",
        defaultValue: "6",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "halfLife",
      },
      {
        key: "elapsedTime",
        label: "Elapsed time (t)",
        type: "number",
        unit: "same time unit as half-life",
        defaultValue: "24",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "time",
      },
      {
        key: "targetAmount",
        label: "Target or measured amount (At)",
        type: "number",
        unit: "amount unit (e.g., mg)",
        defaultValue: "25",
        step: "any",
        min: "0",
        showWhen: (v) => v.mode !== "remaining",
      },
    ],
    compute: (values) => {
      const mode = values.mode || "remaining";
      const initial = readPositive(values, "initialAmount", "Initial amount (A₀)");

      if (mode === "time") {
        const halfLife = readPositive(values, "halfLife", "Half-life (t½)");
        const target = readPositive(values, "targetAmount", "Target amount (At)");
        if (target >= initial) {
          throw new Error("Target amount must be less than the initial amount.");
        }
        const halfLives = Math.log2(initial / target);
        const time = halfLife * halfLives;
        return {
          results: [
            { label: "Time required", value: formatNumber(time, 3), unit: "time unit", highlight: true },
            { label: "Number of half-lives", value: formatNumber(halfLives, 3) },
            { label: "Fraction remaining", value: formatNumber((target / initial) * 100, 3), unit: "%" },
          ],
        };
      }

      if (mode === "halfLife") {
        const target = readPositive(values, "targetAmount", "Measured amount (At)");
        const elapsed = readPositive(values, "elapsedTime", "Elapsed time (t)");
        if (target >= initial) {
          throw new Error("Measured amount must be less than the initial amount.");
        }
        const halfLives = Math.log2(initial / target);
        const halfLife = elapsed / halfLives;
        return {
          results: [
            { label: "Half-life (t½)", value: formatNumber(halfLife, 3), unit: "time unit", highlight: true },
            { label: "Number of half-lives elapsed", value: formatNumber(halfLives, 3) },
            { label: "Fraction remaining", value: formatNumber((target / initial) * 100, 3), unit: "%" },
          ],
        };
      }

      const halfLife = readPositive(values, "halfLife", "Half-life (t½)");
      const elapsed = readPositive(values, "elapsedTime", "Elapsed time (t)");
      const halfLives = elapsed / halfLife;
      const fraction = Math.pow(0.5, halfLives);
      const remaining = initial * fraction;
      return {
        results: [
          { label: "Amount remaining", value: formatNumber(remaining, 3), unit: "amount unit", highlight: true },
          { label: "Fraction remaining", value: formatNumber(fraction * 100, 3), unit: "%" },
          { label: "Number of half-lives elapsed", value: formatNumber(halfLives, 3) },
          { label: "Amount decayed", value: formatNumber(initial - remaining, 3), unit: "amount unit" },
        ],
      };
    },
  },
];

export const PHARMA_TOOLS: PharmaToolMeta[] = [
  {
    slug: "cone-angle-calculator",
    name: "Angle of Repose Calculator",
    description:
      "Measure a powder cone angle, height, and diameter from a camera image or photo with server-side image analysis.",
    category: "Density & Flow",
    icon: "cone",
    kind: "camera",
  },
  ...PHARMA_CALCULATORS.map((calc) => ({
    slug: calc.slug,
    name: calc.name,
    description: calc.description,
    category: calc.category,
    icon: calc.icon,
    kind: "calculator" as const,
  })),
];

export function getPharmaCalculator(slug: string): CalculatorDefinition | undefined {
  return PHARMA_CALCULATORS.find((calc) => calc.slug === slug);
}

export function getPharmaTool(slug: string): PharmaToolMeta | undefined {
  return PHARMA_TOOLS.find((tool) => tool.slug === slug);
}
