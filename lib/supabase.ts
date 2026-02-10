// Dummy supabase export for backwards compatibility
// This prevents import errors but does nothing
// Demo mode uses localStorage instead

export const supabase = {
    from: () => ({
        select: () => Promise.resolve({ data: null, error: { message: 'Supabase disabled in demo mode' } }),
        insert: () => Promise.resolve({ data: null, error: { message: 'Supabase disabled in demo mode' } }),
        update: () => Promise.resolve({ data: null, error: { message: 'Supabase disabled in demo mode' } }),
        delete: () => Promise.resolve({ data: null, error: { message: 'Supabase disabled in demo mode' } }),
        eq: function () { return this },
        single: function () { return this },
    }),
}

export function createServerClient() {
    return supabase
}

export function createClientComponentClient() {
    return supabase
}
