/**
 * LocalStorage Service
 * Type-safe localStorage wrapper with JSON serialization
 */

import { logger } from './logger'

export const storage = {
    /**
     * Get item from localStorage
     */
    get<T>(key: string, defaultValue?: T): T | null {
        if (typeof window === 'undefined') return defaultValue || null

        try {
            const item = window.localStorage.getItem(key)
            if (item === null) return defaultValue || null
            return JSON.parse(item) as T
        } catch (error) {
            logger.error('Error reading from localStorage', { key, error })
            return defaultValue || null
        }
    },

    /**
     * Set item in localStorage
     */
    set<T>(key: string, value: T): void {
        if (typeof window === 'undefined') return

        try {
            window.localStorage.setItem(key, JSON.stringify(value))
        } catch (error) {
            logger.error('Error writing to localStorage', { key, error })
        }
    },

    /**
     * Remove item from localStorage
     */
    remove(key: string): void {
        if (typeof window === 'undefined') return

        try {
            window.localStorage.removeItem(key)
        } catch (error) {
            logger.error('Error removing from localStorage', { key, error })
        }
    },

    /**
     * Clear all items from localStorage
     */
    clear(): void {
        if (typeof window === 'undefined') return

        try {
            window.localStorage.clear()
        } catch (error) {
            logger.error('Error clearing localStorage', { error })
        }
    },

    /**
     * Check if key exists
     */
    has(key: string): boolean {
        if (typeof window === 'undefined') return false
        return window.localStorage.getItem(key) !== null
    },
}
