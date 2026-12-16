import type { SizesNamesTypes } from "uni-ui-core";

/**
 * Resolves the size (`SizesNamesTypes`) to the matching typography class
 * defined in `styles/css/typography.css`.
 *
 * - `extra_small` / `small` -> `label-small`
 * - `medium`               -> `label-medium`
 * - `large` / `extra_large` -> `label-large`
 */
export function getTypographyClass(size: SizesNamesTypes): string {
  if (size === "extra_small" || size === "small") return "label-small";
  if (size === "medium") return "label-medium";
  return "label-large";
}

/**
 * Resolves the size (`SizesNamesTypes`) to the matching corner-radius class
 * defined in `styles/css/shapeRadius.css`.
 *
 * - `extra_small` -> `shape-extra-small`
 * - `small`       -> `shape-small`
 * - `medium`      -> `shape-medium`
 * - `large`       -> `shape-large`
 * - `extra_large` -> `shape-extra-large`
 */
export function getShapeClass(size: SizesNamesTypes): string {
  switch (size) {
    case "extra_small":
      return "shape-extra-small";
    case "small":
      return "shape-small";
    case "medium":
      return "shape-medium";
    case "large":
      return "shape-large";
    case "extra_large":
      return "shape-extra-large";
    default:
      return "shape-none";
  }
}
