/**
 * Comprehensive, type-safe configuration system
 * Highly reusable across PCF projects
 */

export interface IFieldsConfig {
  title: string;
  startTime: string;
  endTime: string;
  progress?: string;
  taskType?: string;
  parentRecord?: string;
  colorText?: string;
  colorOption?: string;
}

export interface IColorConfig {
  default: string;
  themeIndices: {
    background: number;
    backgroundSelected: number;
    progress: number;
    progressSelected: number;
  };
}

export interface IStylingConfig {
  fontSize: string;
  fontFamily: string;
  headerHeight: number;
  rowHeight: number;
  barCornerRadius: number;
  listCellWidth: string;
}

export interface ITimeConfig {
  defaultLocale: string;
  timezoneOffsetMultiplier: number;
}

export interface ICacheConfig {
  enabled: boolean;
  ttl: number;
  maxSize: number;
}

export interface IRetryConfig {
  enabled: boolean;
  maxRetries: number;
  backoffMultiplier: number;
  initialDelayMs: number;
}

export interface IFeaturesConfig {
  debug: boolean;
  enableCaching: boolean;
  enableMemoization: boolean;
  enableBatching: boolean;
  enableVirtualScrolling: boolean;
}

export interface IGanttConfiguration {
  dataset: {
    name: string;
    pageSize: number;
  };
  fields: IFieldsConfig;
  styling: IStylingConfig;
  colors: IColorConfig;
  time: ITimeConfig;
  cache: ICacheConfig;
  retry: IRetryConfig;
  features: IFeaturesConfig;
  defaultTaskTypeMapping: Record<string, string>;
}

/**
 * Default Gantt configuration
 */
export const DEFAULT_GANTT_CONFIG: IGanttConfiguration = {
  dataset: {
    name: "entityDataSet",
    pageSize: 5000,
  },
  fields: {
    title: "title",
    startTime: "startTime",
    endTime: "endTime",
    progress: "progress",
    taskType: "taskTypeOption",
    parentRecord: "parentRecord",
    colorText: "displayColorText",
    colorOption: "displayColorOption",
  },
  styling: {
    fontSize: "14px",
    fontFamily: "SegoeUI, Segoe UI",
    headerHeight: 50,
    rowHeight: 50,
    barCornerRadius: 0,
    listCellWidth: "auto",
  },
  colors: {
    default: "#2975B2",
    themeIndices: {
      background: 2,
      backgroundSelected: 3,
      progress: 4,
      progressSelected: 5,
    },
  },
  time: {
    defaultLocale: "en",
    timezoneOffsetMultiplier: 60000,
  },
  cache: {
    enabled: true,
    ttl: 300000,
    maxSize: 100,
  },
  retry: {
    enabled: true,
    maxRetries: 3,
    backoffMultiplier: 2,
    initialDelayMs: 1000,
  },
  features: {
    debug: false,
    enableCaching: true,
    enableMemoization: true,
    enableBatching: true,
    enableVirtualScrolling: false,
  },
  defaultTaskTypeMapping: {
    "1": "task",
    "2": "milestone",
    "3": "project",
  },
};

/**
 * Configuration builder for fluent API
 */
export class ConfigurationBuilder {
  private config: IGanttConfiguration;

  constructor(baseConfig: IGanttConfiguration = DEFAULT_GANTT_CONFIG) {
    this.config = structuredClone(baseConfig);
  }

  withPageSize(size: number): ConfigurationBuilder {
    this.config.dataset.pageSize = size;
    return this;
  }

  withFields(fields: Partial<IFieldsConfig>): ConfigurationBuilder {
    this.config.fields = { ...this.config.fields, ...fields };
    return this;
  }

  withStyling(styling: Partial<IStylingConfig>): ConfigurationBuilder {
    this.config.styling = { ...this.config.styling, ...styling };
    return this;
  }

  withColors(colors: Partial<IColorConfig>): ConfigurationBuilder {
    this.config.colors = { ...this.config.colors, ...colors };
    return this;
  }

  withCaching(cache: Partial<ICacheConfig>): ConfigurationBuilder {
    this.config.cache = { ...this.config.cache, ...cache };
    return this;
  }

  withRetry(retry: Partial<IRetryConfig>): ConfigurationBuilder {
    this.config.retry = { ...this.config.retry, ...retry };
    return this;
  }

  withFeatures(features: Partial<IFeaturesConfig>): ConfigurationBuilder {
    this.config.features = { ...this.config.features, ...features };
    return this;
  }

  withTaskTypeMapping(mapping: Record<string, string>): ConfigurationBuilder {
    this.config.defaultTaskTypeMapping = mapping;
    return this;
  }

  build(): IGanttConfiguration {
    this.validate();
    return structuredClone(this.config);
  }

  private validate(): void {
    if (!this.config.fields.title) {
      throw new Error("Fields configuration must include 'title'");
    }
    if (!this.config.fields.startTime) {
      throw new Error("Fields configuration must include 'startTime'");
    }
    if (!this.config.fields.endTime) {
      throw new Error("Fields configuration must include 'endTime'");
    }
  }
}
