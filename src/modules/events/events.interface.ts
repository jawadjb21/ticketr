export const EVENT_CATEGORIES = {
    MUSIC: 'music',
    TECH: 'tech',
    SPORTS: 'sports',
    ARTS: 'arts',
    THEATRE: 'theatre',
    COMEDY: 'comedy',
    FILM: 'film',
    FOOD: 'food',
    BUSINESS: 'business',
    EDUCATION: 'education',
    HEALTH: 'health',
    GAMING: 'gaming',
    CHARITY: 'charity',
    FESTIVAL: 'festival',
    OTHER: 'other'
} as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[keyof typeof EVENT_CATEGORIES];

// ? Type for DB row return
export interface IEvent {
    id: number,
    title: string,
    description: string,
    category: EventCategory,
    date: string,
    location: string,
    total_seats: number,
    available_seats: number,
    price: string,
    organizer_id: number,
    created_at: string,
    updated_at: string
}


// ? Type for create event input.
export type IEventCreate = Pick<IEvent, "title" | "description" | "category" | "location" | "total_seats"> & {
    date: string,
    price: number
}


export interface IEventOrganizerQueryRow extends IEvent {
    username: string,
    user_email: string,
}

export interface IEventOrganizer extends IEvent {
    organizer: { id: number, name: string, email: string }
}


export type IEventUpdate = Partial<IEvent>;