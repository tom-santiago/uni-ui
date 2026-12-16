import type { ComponentType, ReactNode } from "react";

/**
 * Base SVG shared by all icons — React Native implementation (react-native-svg).
 *
 * ⚠️ Rendering icons requires `react-native-svg` as a peer dependency
 * (optional in package.json). If the package is NOT installed, this base
 * throws a runtime error with a clear message — but only when an icon
 * tries to render. Simply `import`ing this module NEVER throws: access to
 * `react-native-svg` is lazy via `require` inside `getSvgPrimitives`.
 *
 * Differences vs the web wrapper:
 * - `className` has no React Native analogue and is ignored;
 * - `title` becomes `accessibilityLabel` + `accessibilityRole="image"` (the
 *   native SVG does not support the `<title>` element).
 */

/**
 * Base properties shared by all lib icons.
 *
 * Same value semantics between web and React Native (`number` = px),
 * following the View's `DimensionProps` pattern.
 */
export interface IconProps {
  /** Icon size (width and height). Number = px or CSS string. Default: 24. */
  size?: number | string;
  /** Icon color (outline stroke or solid fill). Default: "currentColor". */
  color?: string;
  /** Extra CSS class (ignored in React Native — kept for parity with web). */
  className?: string;
  /**
   * Accessible label: when given, the icon becomes informative
   * (`accessibilityRole="image"` + `accessibilityLabel`); without it it is
   * decorative (`accessibilityRole="none"`).
   */
  title?: string;
}

/** Props of outline (stroke) icons — most of the lib. */
export interface StrokeIconProps extends IconProps {
  /** Stroke width. Default: 2. */
  strokeWidth?: number;
}

/** Visual variants of an icon that has a filled/outline pair in M3. */
export type IconVisualVariant = "solid" | "outline";

/**
 * Props of "bivalent" icons: accept `variant` to choose between the
 * filled glyph ("solid", M3 default) and the outline ("outline").
 * E.g. `<FavoriteIcon variant="outline" />`.
 */
export interface VariantIconProps extends IconProps {
  /** "solid" (filled, default) or "outline" (contour only). */
  variant?: IconVisualVariant;
}

interface BaseSvgProps extends IconProps {
  /**
   * "outline" = stroked drawing; "solid" = filled.
   * Default: "outline".
   */
  variant?: "outline" | "solid";
  strokeWidth?: number;
  children: ReactNode;
}

/** `react-native-svg` components consumed by the base and the icons. */
interface SvgPrimitives {
  Svg: ComponentType<any>;
  Path: ComponentType<any>;
  Circle: ComponentType<any>;
  Line: ComponentType<any>;
  Polyline: ComponentType<any>;
  Polygon: ComponentType<any>;
  Rect: ComponentType<any>;
  G: ComponentType<any>;
}

// Type the primitives from the package itself (type-only: disappears at runtime).
type RNSvg = typeof import("react-native-svg");

declare const require: ((id: string) => unknown) | undefined;

let primitivesCache: SvgPrimitives | null = null;

/**
 * Loads `react-native-svg` on demand (cached). Throws a clear error ONLY
 * when an icon tries to render without the package installed — never at
 * import time.
 */
export function getSvgPrimitives(): SvgPrimitives {
  if (primitivesCache) return primitivesCache;
  if (typeof require !== "function") {
    throw new Error(
      "[uni-ui-react-native] Rendering icons requires an environment with `require` support " +
        "(e.g. Metro/RN) and `react-native-svg` installed as a peer dependency.",
    );
  }
  let mod: unknown;
  try {
    mod = require("react-native-svg");
  } catch {
    throw new Error(
      "[uni-ui-react-native] Icons require `react-native-svg` as a peer dependency, " +
        "but the package was not found. Install it with: npm install react-native-svg " +
        "(on iOS also run `cd ios && pod install`).",
    );
  }
  primitivesCache = mod as unknown as SvgPrimitives;
  return primitivesCache;
}

/** Creates a proxy component that resolves the real primitive only at render time. */
function lazyPrimitive(name: keyof SvgPrimitives): ComponentType<any> {
  const Lazy = (props: Record<string, unknown>) => {
    const Mod = getSvgPrimitives();
    const Real = Mod[name] as ComponentType<Record<string, unknown>>;
    return <Real {...props} />;
  };
  Lazy.displayName = name;
  return Lazy as ComponentType<any>;
}

/** `react-native-svg` primitives available to the icons. */
export const Path = lazyPrimitive("Path") as RNSvg["Path"];
export const Circle = lazyPrimitive("Circle") as RNSvg["Circle"];
export const Line = lazyPrimitive("Line") as RNSvg["Line"];
export const Polyline = lazyPrimitive("Polyline") as RNSvg["Polyline"];
export const Polygon = lazyPrimitive("Polygon") as RNSvg["Polygon"];
export const Rect = lazyPrimitive("Rect") as RNSvg["Rect"];
export const G = lazyPrimitive("G") as RNSvg["G"];

/**
 * Base SVG shared by all icons — React Native wrapper.
 *
 * Same swap point as the web version: the icons stay exactly the same,
 * only the base changes (HTML `<svg>` → react-native-svg `<Svg>`).
 * Fixed `viewBox` of "0 0 24 24", 24x24 default like on web.
 */
export function BaseSvg({
  size = 24,
  color = "currentColor",
  className,
  title,
  variant = "outline",
  strokeWidth = 2,
  children,
}: BaseSvgProps) {
  const { Svg } = getSvgPrimitives();
  const solid = variant === "solid";
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityLabel={title}
      accessibilityRole={title ? "image" : "none"}
      {...(solid
        ? { fill: color }
        : {
            fill: "none",
            stroke: color,
            strokeWidth,
            strokeLinecap: "round" as const,
            strokeLinejoin: "round" as const,
          })}
    >
      {children}
    </Svg>
  );
}