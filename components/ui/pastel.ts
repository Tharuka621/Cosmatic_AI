export type PastelColor = "pink" | "yellow" | "orange" | "green";

export const pastelSolid: Record<PastelColor, string> = {
  pink: "bg-pastel-pink",
  yellow: "bg-pastel-yellow",
  orange: "bg-pastel-orange",
  green: "bg-pastel-green",
};

export const pastelDeepText: Record<PastelColor, string> = {
  pink: "text-pastel-pink-deep",
  yellow: "text-pastel-yellow-deep",
  orange: "text-pastel-orange-deep",
  green: "text-pastel-green-deep",
};
