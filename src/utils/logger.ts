type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
  [key: string]: any
}

class Logger {
  private isDevelopment = __DEV__

  private log(level: LogLevel, message: string, context?: LogContext) {
    if (!this.isDevelopment && level === 'debug') {
      return
    }

    const timestamp = new Date().toISOString()
    const contextStr = context ? ` ${JSON.stringify(context)}` : ''

    switch (level) {
      case 'debug':
        console.log(`[${timestamp}] DEBUG: ${message}${contextStr}`)
        break
      case 'info':
        console.info(`[${timestamp}] INFO: ${message}${contextStr}`)
        break
      case 'warn':
        console.warn(`[${timestamp}] WARN: ${message}${contextStr}`)
        break
      case 'error':
        console.error(`[${timestamp}] ERROR: ${message}${contextStr}`)
        break
    }
  }

  debug(message: string, context?: LogContext) {
    this.log('debug', message, context)
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, context)
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, context)
  }

  error(message: string, context?: LogContext) {
    this.log('error', message, context)
  }
}

export const logger = new Logger()
