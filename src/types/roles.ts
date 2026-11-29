// ? Define USER_ROLES as read-only array.
// src/constants/roles.ts
export const USER_ROLES = {
    ATTENDEE: "attendee",
    ORGANISER: "organiser",
} as const;

// ? Derive the role types from the object instead of writing manual union
// ? like "attendee"|"organiser". This, if we only edit the object, the type would be derived
// ? as well. Otherwise, we would have to edit both object and type manually. TEDIOUS.
export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];