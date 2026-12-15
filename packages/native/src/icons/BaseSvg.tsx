import type { ComponentType, ReactNode } from "react";

/**
 * Base SVG de todos os ícones — implementação React Native (react-native-svg).
 *
 * ⚠️ A renderização dos ícones exige `react-native-svg` como peer dependency
 * (opcional no package.json). Se o pacote NÃO estiver instalado, esta base
 * lança um erro em tempo de execução com uma mensagem clara — mas apenas
 * quando um ícone tenta renderizar. O simples `import` deste módulo NUNCA
 * lança: o acesso a `react-native-svg` é feito de forma preguiçosa (lazy)
 * via `require` dentro de `getSvgPrimitives`.
 *
 * Diferenças em relação ao wrapper web:
 * - `className` não tem análogo em React Native e é ignorado;
 * - `title` vira `accessibilityLabel` + `accessibilityRole="image"` (o SVG
 *   nativo não suporta o elemento `<title>`).
 */

/**
 * Propriedades base compartilhadas por todos os ícones da lib.
 *
 * Mesma semântica de valores entre web e React Native (`number` = px),
 * seguindo o padrão de `DimensionProps` do View.
 */
export interface IconProps {
  /** Tamanho do ícone (largura e altura). Número = px ou string CSS. Padrão: 24. */
  size?: number | string;
  /** Cor do ícone (traço outline ou preenchimento solid). Padrão: "currentColor". */
  color?: string;
  /** Classe CSS adicional (ignorada no React Native — mantida por paridade com a web). */
  className?: string;
  /**
   * Rótulo acessível: quando informado, o ícone vira informativo
   * (`accessibilityRole="image"` + `accessibilityLabel`); sem ele é
   * decorativo (`accessibilityRole="none"`).
   */
  title?: string;
}

/** Props dos ícones outline (traço/stroke) — a maioria da lib. */
export interface StrokeIconProps extends IconProps {
  /** Espessura do traço. Padrão: 2. */
  strokeWidth?: number;
}

/** Variantes visuais de um ícone que tem par filled/outline no M3. */
export type IconVisualVariant = "solid" | "outline";

/**
 * Props dos ícones "bivalentes": aceitam `variant` para escolher entre o
 * glifo preenchido ("solid", padrão M3) e o contorno ("outline").
 * Ex.: `<FavoriteIcon variant="outline" />` substitui o antigo
 * `FavoriteBorderIcon`.
 */
export interface VariantIconProps extends IconProps {
  /** "solid" (preenchido, padrão) ou "outline" (só contorno). */
  variant?: IconVisualVariant;
}

interface BaseSvgProps extends IconProps {
  /**
   * "outline" = desenho a traço (stroke); "solid" = preenchimento (fill).
   * Padrão: "outline".
   */
  variant?: "outline" | "solid";
  strokeWidth?: number;
  children: ReactNode;
}

/** Componentes de `react-native-svg` consumidos pela base e pelos ícones. */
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

// Tipagem dos primitivos a partir do próprio pacote (type-only: some em runtime).
type RNSvg = typeof import("react-native-svg");

declare const require: ((id: string) => unknown) | undefined;

let primitivesCache: SvgPrimitives | null = null;

/**
 * Carrega `react-native-svg` sob demanda (com cache). Lança erro claro
 * SOMENTE quando um ícone tenta renderizar sem o pacote instalado — nunca
 * em import time.
 */
export function getSvgPrimitives(): SvgPrimitives {
  if (primitivesCache) return primitivesCache;
  if (typeof require !== "function") {
    throw new Error(
      "[uni-ui-react-native] Renderizar ícones exige um ambiente com suporte a `require` " +
        "(ex.: Metro/RN) e `react-native-svg` como peer dependency instalada.",
    );
  }
  let mod: unknown;
  try {
    mod = require("react-native-svg");
  } catch {
    throw new Error(
      "[uni-ui-react-native] Os ícones exigem `react-native-svg` como peer dependency, " +
        "mas o pacote não foi encontrado. Instale com: npm install react-native-svg " +
        "(no iOS, rode também `cd ios && pod install`).",
    );
  }
  primitivesCache = mod as unknown as SvgPrimitives;
  return primitivesCache;
}

/** Cria um componente proxy que resolve o primitivo real só em render time. */
function lazyPrimitive(name: keyof SvgPrimitives): ComponentType<any> {
  const Lazy = (props: Record<string, unknown>) => {
    const Mod = getSvgPrimitives();
    const Real = Mod[name] as ComponentType<Record<string, unknown>>;
    return <Real {...props} />;
  };
  Lazy.displayName = name;
  return Lazy as ComponentType<any>;
}

/** Primitivos `react-native-svg` disponíveis para os ícones. */
export const Path = lazyPrimitive("Path") as RNSvg["Path"];
export const Circle = lazyPrimitive("Circle") as RNSvg["Circle"];
export const Line = lazyPrimitive("Line") as RNSvg["Line"];
export const Polyline = lazyPrimitive("Polyline") as RNSvg["Polyline"];
export const Polygon = lazyPrimitive("Polygon") as RNSvg["Polygon"];
export const Rect = lazyPrimitive("Rect") as RNSvg["Rect"];
export const G = lazyPrimitive("G") as RNSvg["G"];

/**
 * Base SVG de todos os ícones — wrapper React Native.
 *
 * Mesmo ponto de troca da versão web: os ícones continuam exatamente
 * iguais, só a base muda (`<svg>` HTML → `<Svg>` do react-native-svg).
 * `viewBox` fixo em "0 0 24 24", padrão 24×24 como na web.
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