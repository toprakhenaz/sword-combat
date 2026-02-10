/**
 * Result type patterns for consistent error handling
 */

export type Result<T, E = string> =
    | { success: true; data: T }
    | { success: false; error: E }

export type AsyncResult<T, E = string> = Promise<Result<T, E>>

/**
 * Helper functions for working with Result types
 */

export function success<T>(data: T): Result<T, never> {
    return { success: true, data }
}

export function failure<E = string>(error: E): Result<never, E> {
    return { success: false, error }
}

/**
 * Unwrap a Result type, throwing an error if it failed
 */
export function unwrap<T, E>(result: Result<T, E>): T {
    if (result.success) {
        return result.data
    }
    throw new Error(String(result.error))
}

/**
 * Map over the success value of a Result
 */
export function mapResult<T, U, E>(
    result: Result<T, E>,
    fn: (value: T) => U
): Result<U, E> {
    if (result.success) {
        return success(fn(result.data))
    }
    return result
}

/**
 * Async version of mapResult
 */
export async function mapResultAsync<T, U, E>(
    result: Result<T, E>,
    fn: (value: T) => Promise<U>
): AsyncResult<U, E> {
    if (result.success) {
        return success(await fn(result.data))
    }
    return result
}
