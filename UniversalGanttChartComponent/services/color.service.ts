/**
 * Color Service with Caching
 */

import { generate } from "@ant-design/colors";
import { CacheService } from "./cache.service";

export interface IColorTheme {
  entityLogicalName: string;
  backgroundColor: string;
  backgroundSelectedColor: string;
  progressColor: string;
  progressSelectedColor: string;
}

export class ColorService {
  private colorPaletteCache = new CacheService<string[]>(50, 3600000);
  private colorThemeCache = new CacheService<IColorTheme>(100, 1800000);

  generatePalette(baseColor: string): string[] {
    return this.colorPaletteCache.getOrExecuteSync(baseColor, () =>
      generate(baseColor)
    );
  }

  getColorFromPalette(baseColor: string, index: number): string {
    const palette = this.generatePalette(baseColor);
    return palette[index] || palette[0];
  }

  createTheme(
    baseColor: string,
    entityName: string,
    themeIndices: {
      background: number;
      backgroundSelected: number;
      progress: number;
      progressSelected: number;
    },
    overrides?: Partial<IColorTheme>
  ): IColorTheme {
    const cacheKey = `${entityName}:${baseColor}`;

    return this.colorThemeCache.getOrExecuteSync(cacheKey, () => {
      const palette = this.generatePalette(baseColor);

      return {
        entityLogicalName: entityName,
        backgroundColor:
          overrides?.backgroundColor ||
          palette[themeIndices.background] ||
          palette[0],
        backgroundSelectedColor:
          overrides?.backgroundSelectedColor ||
          palette[themeIndices.backgroundSelected] ||
          palette[1],
        progressColor:
          overrides?.progressColor ||
          palette[themeIndices.progress] ||
          palette[2],
        progressSelectedColor:
          overrides?.progressSelectedColor ||
          palette[themeIndices.progressSelected] ||
          palette[3],
      };
    });
  }

  clearCaches(): void {
    this.colorPaletteCache.clear();
    this.colorThemeCache.clear();
  }

  getStats() {
    return {
      palette: this.colorPaletteCache.getStats(),
      theme: this.colorThemeCache.getStats(),
    };
  }
}
