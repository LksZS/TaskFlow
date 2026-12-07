import type { Config } from "tailwindcss";
import preset from "../../packages/config/tailwind-preset";

/**
 * O app herda o design system de `@taskflow/config`. Só declarações locais
 * (caminhos de conteúdo e contentores específicos da Web) ficam aqui.
 */
const config: Config = {
  presets: [preset],
  content: ["./src/**/*.{ts,tsx}", "../../packages/ui/src/**/*.{ts,tsx}"],
};

export default config;
