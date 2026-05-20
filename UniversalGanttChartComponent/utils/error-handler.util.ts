/**
 * Error Handler Utility
 */

export enum ErrorType {
  NETWORK = "NETWORK",
  VALIDATION = "VALIDATION",
  AUTHORIZATION = "AUTHORIZATION",
  NOT_FOUND = "NOT_FOUND",
  TIMEOUT = "TIMEOUT",
  UNKNOWN = "UNKNOWN",
}

export interface IErrorInfo {
  type: ErrorType;
  message: string;
  originalError: any;
  statusCode?: number;
  isRetryable: boolean;
}

export class ErrorHandler {
  static classifyError(error: any): IErrorInfo {
    if (!error) {
      return {
        type: ErrorType.UNKNOWN,
        message: "Unknown error occurred",
        originalError: error,
        isRetryable: false,
      };
    }

    const statusCode = error.status || error.statusCode;
    const message = error.message || String(error);

    if (
      error instanceof TypeError &&
      (message.includes("fetch") ||
        message.includes("network") ||
        message.includes("offline"))
    ) {
      return {
        type: ErrorType.NETWORK,
        message,
        originalError: error,
        statusCode,
        isRetryable: true,
      };
    }

    if (statusCode) {
      if (statusCode === 401 || statusCode === 403) {
        return {
          type: ErrorType.AUTHORIZATION,
          message,
          originalError: error,
          statusCode,
          isRetryable: false,
        };
      }

      if (statusCode === 404) {
        return {
          type: ErrorType.NOT_FOUND,
          message,
          originalError: error,
          statusCode,
          isRetryable: false,
        };
      }

      if (statusCode === 408 || statusCode >= 500) {
        return {
          type: ErrorType.TIMEOUT,
          message,
          originalError: error,
          statusCode,
          isRetryable: true,
        };
      }
    }

    if (message.includes("timeout") || message.includes("timed out")) {
      return {
        type: ErrorType.TIMEOUT,
        message,
        originalError: error,
        isRetryable: true,
      };
    }

    if (message.includes("invalid") || message.includes("validation")) {
      return {
        type: ErrorType.VALIDATION,
        message,
        originalError: error,
        isRetryable: false,
      };
    }

    return {
      type: ErrorType.UNKNOWN,
      message,
      originalError: error,
      statusCode,
      isRetryable: false,
    };
  }

  static formatMessage(error: IErrorInfo): string {
    switch (error.type) {
      case ErrorType.NETWORK:
        return "Network error. Please check your connection and try again.";
      case ErrorType.AUTHORIZATION:
        return "You do not have permission to perform this action.";
      case ErrorType.NOT_FOUND:
        return "The requested resource was not found.";
      case ErrorType.TIMEOUT:
        return "The operation timed out. Please try again.";
      case ErrorType.VALIDATION:
        return `Validation error: ${error.message}`;
      default:
        return error.message || "An unexpected error occurred.";
    }
  }

  static logError(error: any, context: string = "Unknown"): void {
    const classifiedError = this.classifyError(error);
    console.error(
      `[${context}] ${classifiedError.type}: ${classifiedError.message}`,
      classifiedError.originalError
    );
  }
}
