import type { ProductCategory } from "@/types/product";

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  "Marketing & Growth",
  "Operations & Back-Office",
  "Sales & Customer Service",
  "Decision Intelligence",
  "Custom Builds",
];

export const CATEGORY_TO_SLUG: Readonly<Record<string, string>> = {
  All: "all",
  "Marketing & Growth": "marketing-growth",
  "Operations & Back-Office": "operations-back-office",
  "Sales & Customer Service": "sales-customer-service",
  "Decision Intelligence": "decision-intelligence",
  "Custom Builds": "custom-builds",
};

export interface ProductCategoryMeta {
  readonly description: string;
  readonly accentColor: string;
}

export const PRODUCT_CATEGORY_META: Readonly<Record<ProductCategory, ProductCategoryMeta>> = {
  "Marketing & Growth": {
    description: "Agents that find, attract, and re-engage customers.",
    accentColor: "#80E9FF",
  },
  "Operations & Back-Office": {
    description: "Agents that handle the work nobody wants to do manually.",
    accentColor: "#00D4AA",
  },
  "Sales & Customer Service": {
    description: "Agents that catch every inbound and route it intelligently.",
    accentColor: "#1590FF",
  },
  "Decision Intelligence": {
    description: "Agents that analyze, forecast, and brief you.",
    accentColor: "#6B7FFF",
  },
  "Custom Builds": {
    description: "Bespoke agent engineering for your specific problem.",
    accentColor: "#94A3B8",
  },
};
