/**
 * Custom error classes for the AI service.
 * Extends the patterns from the orchestrator with engine-specific errors.
 */

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed') {
    super(message, 400);
  }
}

// ─── Engine-Specific Errors ──────────────────────────────────

export class EngineError extends AppError {
  constructor(
    public readonly engineName: string,
    message: string,
    public readonly recoverable: boolean = true
  ) {
    super(`[${engineName}] ${message}`, 500);
  }
}

export class ModelError extends EngineError {
  constructor(engineName: string, message: string) {
    super(engineName, `Model error: ${message}`, true);
  }
}

export class ToolError extends EngineError {
  constructor(engineName: string, toolName: string, message: string) {
    super(engineName, `Tool "${toolName}" failed: ${message}`, true);
  }
}

export class ConfigError extends EngineError {
  constructor(engineName: string, message: string) {
    super(engineName, `Config error: ${message}`, false);
  }
}
