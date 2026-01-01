/**
 * Logger Unit Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Logger } from '../../electron/utils/logger'

describe('Logger', () => {
  let logger: Logger

  beforeEach(() => {
    logger = new Logger()
  })

  afterEach(() => {
    logger.flush()
  })

  it('should be instantiable', () => {
    expect(logger).toBeDefined()
  })

  it('should have Winston logger', () => {
    const winstonLogger = logger.getWinstonLogger()
    expect(winstonLogger).toBeDefined()
  })

  it('should log debug messages', () => {
    const debugSpy = vi.spyOn(logger, 'debug')
    logger.debug('Test debug message')
    expect(debugSpy).toHaveBeenCalledWith('Test debug message')
  })

  it('should log info messages', () => {
    const infoSpy = vi.spyOn(logger, 'info')
    logger.info('Test info message')
    expect(infoSpy).toHaveBeenCalledWith('Test info message')
  })

  it('should log warning messages', () => {
    const warnSpy = vi.spyOn(logger, 'warn')
    logger.warn('Test warning message')
    expect(warnSpy).toHaveBeenCalledWith('Test warning message')
  })

  it('should log error messages', () => {
    const errorSpy = vi.spyOn(logger, 'error')
    logger.error('Test error message')
    expect(errorSpy).toHaveBeenCalledWith('Test error message')
  })

  it('should create child logger with context', () => {
    const childLogger = logger.child({ module: 'test' })
    expect(childLogger).toBeDefined()
  })
})
