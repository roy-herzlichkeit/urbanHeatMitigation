/**
 * Server-side Logger
 * Structured logging for debugging and monitoring
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

class Logger {
  private isDevelopment = process.env.NODE_ENV !== 'production';

  private formatEntry(entry: LogEntry): string {
    if (this.isDevelopment) {
      // Pretty format for development
      const { timestamp, level, message, context, error } = entry;
      let output = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
      
      if (context && Object.keys(context).length > 0) {
        output += `\n  Context: ${JSON.stringify(context, null, 2)}`;
      }
      
      if (error) {
        output += `\n  Error: ${error.name}: ${error.message}`;
        if (error.stack) {
          output += `\n  Stack: ${error.stack}`;
        }
      }
      
      return output;
    }
    
    // JSON format for production
    return JSON.stringify(entry);
  }

  private log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
    };

    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    const formatted = this.formatEntry(entry);

    switch (level) {
      case 'debug':
        if (this.isDevelopment) console.debug(formatted);
        break;
      case 'info':
        console.info(formatted);
        break;
      case 'warn':
        console.warn(formatted);
        break;
      case 'error':
        console.error(formatted);
        break;
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    this.log('error', message, context, error);
  }

  /**
   * Log simulation execution
   */
  simulation(action: string, data: {
    inputSummary?: Record<string, number>;
    resultSummary?: Record<string, number>;
    durationMs?: number;
    error?: Error;
  }): void {
    if (data.error) {
      this.error(`Simulation ${action} failed`, data.error, {
        inputSummary: data.inputSummary,
      });
    } else {
      this.info(`Simulation ${action}`, {
        inputSummary: data.inputSummary,
        resultSummary: data.resultSummary,
        durationMs: data.durationMs,
      });
    }
  }

  /**
   * Log API/Action call
   */
  action(name: string, data: {
    input?: Record<string, unknown>;
    durationMs?: number;
    success: boolean;
    error?: Error;
  }): void {
    if (data.success) {
      this.info(`Action ${name} completed`, {
        durationMs: data.durationMs,
      });
    } else {
      this.error(`Action ${name} failed`, data.error, {
        input: data.input,
        durationMs: data.durationMs,
      });
    }
  }
}

// Singleton instance
export const logger = new Logger();
