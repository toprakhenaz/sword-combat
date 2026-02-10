/**
 * Logger Service
 * Centralized logging service with support for different log levels and environments
 */

type LogLevel = 'error' | 'warn' | 'info' | 'debug'

interface LogContext {
    [key: string]: any
}

class Logger {
    private isDevelopment: boolean

    constructor() {
        // Always true in browser, use environment check only in Node
        this.isDevelopment = typeof window !== 'undefined'
    }

    /**
     * Log an error message
     */
    error(message: string, context?: LogContext): void {
        this.log('error', message, context)
    }

    /**
     * Log a warning message
     */
    warn(message: string, context?: LogContext): void {
        this.log('warn', message, context)
    }

    /**
     * Log an info message
     */
    info(message: string, context?: LogContext): void {
        this.log('info', message, context)
    }

    /**
     * Log a debug message (only in development)
     */
    debug(message: string, context?: LogContext): void {
        if (this.isDevelopment) {
            this.log('debug', message, context)
        }
    }

    /**
     * Internal logging method
     */
    private log(level: LogLevel, message: string, context?: LogContext): void {
        const timestamp = new Date().toISOString()
        const logObject = {
            timestamp,
            level,
            message,
            ...(context && { context }),
        }

        // In development, use colored console output
        if (this.isDevelopment) {
            const colors = {
                error: '\x1b[31m', // Red
                warn: '\x1b[33m', // Yellow
                info: '\x1b[36m', // Cyan
                debug: '\x1b[90m', // Gray
            }
            const reset = '\x1b[0m'
            const color = colors[level]

            console.log(`${color}[${level.toUpperCase()}]${reset} ${message}`)
            if (context) {
                console.log(`${color}Context:${reset}`, context)
            }
        } else {
            // In production, use structured JSON logging
            if (level === 'error' || level === 'warn') {
                console.error(JSON.stringify(logObject))
            } else {
                console.log(JSON.stringify(logObject))
            }
        }

        // TODO: In the future, you can add external logging service integration here
        // For example: Sentry, LogRocket, CloudWatch, etc.
        // this.sendToExternalService(logObject)
    }

    /**
     * Example method for external logging service integration
     */
    // private sendToExternalService(logObject: any): void {
    //   // Send to Sentry, LogRocket, etc.
    // }
}

// Export singleton instance
export const logger = new Logger()
