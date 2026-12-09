export const VIN_LENGTH = 17;

const VALID_VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
const DIRECT_VIN_RE = /[A-HJ-NPR-Z0-9]{17}/g;

const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const VIN_VALUES: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
  "0": 0, "1": 1, "2": 2, "3": 3, "4": 4,
  "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
};

// Characters that OCR commonly swaps on etched dashboards and reflective glass.
const OCR_ALTERNATIVES: Record<string, readonly string[]> = {
  "0": ["D"], D: ["0"],
  "1": ["L"], L: ["1"],
  "2": ["Z"], Z: ["2"],
  "5": ["S"], S: ["5"],
  "6": ["G"], G: ["6"],
  "7": ["T"], T: ["7"],
  "8": ["B"], B: ["8"],
};

/**
 * VINs never contain I, O or Q. OCR commonly confuses those glyphs with
 * 1 and 0, so correct them only for camera/OCR candidates.
 */
function repairOcrGlyphs(value: string): string {
  return value.replace(/I/g, "1").replace(/[OQ]/g, "0");
}

export function sanitizeVinInput(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-HJ-NPR-Z0-9]/g, "")
    .slice(0, VIN_LENGTH);
}

export function isValidVin(value: string): boolean {
  return VALID_VIN_RE.test(value.trim().toUpperCase());
}

/** Verify the ISO/NHTSA VIN check digit at position 9. */
export function hasValidVinChecksum(value: string): boolean {
  const vin = value.trim().toUpperCase();
  if (!VALID_VIN_RE.test(vin)) return false;
  const total = [...vin].reduce(
    (sum, character, index) => sum + (VIN_VALUES[character] ?? -1000) * VIN_WEIGHTS[index],
    0
  );
  const remainder = total % 11;
  return vin[8] === (remainder === 10 ? "X" : String(remainder));
}

function repairCandidateWithChecksum(value: string): string | null {
  const base = repairOcrGlyphs(value);
  if (!VALID_VIN_RE.test(base)) return null;
  if (hasValidVinChecksum(base)) return base;

  // Try one or two conservative glyph substitutions. Requiring the VIN check
  // digit prevents an arbitrary OCR-looking string from being silently used.
  const mutablePositions = [...base]
    .map((character, index) => ({ index, alternatives: OCR_ALTERNATIVES[character] ?? [] }))
    .filter(({ alternatives }) => alternatives.length > 0);

  for (const first of mutablePositions) {
    for (const replacement of first.alternatives) {
      const candidate = `${base.slice(0, first.index)}${replacement}${base.slice(first.index + 1)}`;
      if (hasValidVinChecksum(candidate)) return candidate;
    }
  }

  for (let firstIndex = 0; firstIndex < mutablePositions.length; firstIndex += 1) {
    const first = mutablePositions[firstIndex];
    for (let secondIndex = firstIndex + 1; secondIndex < mutablePositions.length; secondIndex += 1) {
      const second = mutablePositions[secondIndex];
      for (const firstReplacement of first.alternatives) {
        for (const secondReplacement of second.alternatives) {
          const characters = [...base];
          characters[first.index] = firstReplacement;
          characters[second.index] = secondReplacement;
          const candidate = characters.join("");
          if (hasValidVinChecksum(candidate)) return candidate;
        }
      }
    }
  }

  // VINs outside North America do not universally use the check digit, so an
  // otherwise well-formed exact read remains usable and is verified by decode.
  return base;
}

function candidateFromCompactText(value: string): string | null {
  const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!compact) return null;

  const withoutLabel = compact
    .replace(/^VEHICLEIDENTIFICATIONNUMBER/, "")
    .replace(/^VINNUMBER/, "")
    .replace(/^VINNO/, "")
    .replace(/^VIN/, "");

  if (withoutLabel.length < VIN_LENGTH) return null;

  // OCR can attach a logo, label or punctuation-free word to the VIN. Evaluate
  // every 17-character window and prefer one with a valid check digit.
  const candidates: string[] = [];
  for (let start = 0; start <= withoutLabel.length - VIN_LENGTH; start += 1) {
    const candidate = repairCandidateWithChecksum(
      withoutLabel.slice(start, start + VIN_LENGTH)
    );
    if (candidate) candidates.push(candidate);
  }
  return candidates.find(hasValidVinChecksum) ?? candidates[0] ?? null;
}

/** Extract a complete VIN from barcode, QR or OCR text. */
export function extractVin(rawValue: string): string | null {
  const raw = String(rawValue || "").toUpperCase();

  // Barcode/QR payloads normally contain the VIN as one uninterrupted value.
  for (const match of raw.matchAll(DIRECT_VIN_RE)) {
    const index = match.index ?? 0;
    const before = raw[index - 1] || "";
    const after = raw[index + VIN_LENGTH] || "";
    // Do not silently accept the first 17 characters of a longer identifier.
    if (!/[A-Z0-9]/.test(before) && !/[A-Z0-9]/.test(after)) {
      return repairCandidateWithChecksum(match[0]);
    }
  }

  // Structured QR payloads and OCR often prefix the value with "VIN:".
  const labelled = raw.match(
    /(?:VEHICLE\s+IDENTIFICATION\s+NUMBER|VIN(?:\s*(?:NUMBER|NO))?)\s*[:#-]?\s*([A-Z0-9][A-Z0-9\s._-]{16,48})/
  );
  if (labelled?.[1]) {
    const compact = labelled[1].replace(/[^A-Z0-9]/g, "").slice(0, VIN_LENGTH);
    const repaired = repairCandidateWithChecksum(compact);
    if (repaired) return repaired;
  }

  // OCR engines return one block per visible line. This also handles VINs
  // printed with a space or separator between individual characters.
  for (const line of raw.split(/\r?\n/)) {
    const candidate = candidateFromCompactText(line);
    if (candidate) return candidate;
  }

  // OCR engines sometimes split a VIN into several blocks/lines. Check a
  // compact sliding window after the safer line-based passes above.
  return candidateFromCompactText(raw);
}
