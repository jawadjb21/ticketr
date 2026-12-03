export const createUserRoleEnum = `
    DO $$ BEGIN
        CREATE TYPE user_role AS ENUM('attendee','organizer');
    EXCEPTION
        WHEN duplicate_object THEN NULL;
    END $$;
`
export const createEventCategoryEnum = `
    DO $$ BEGIN
    CREATE TYPE event_category AS ENUM (
        'music',
        'tech',
        'sports',
        'arts',
        'theatre',
        'comedy',
        'film',
        'food',
        'business',
        'education',
        'health',
        'gaming',
        'charity',
        'festival',
        'other'
    );
    EXCEPTION
        WHEN duplicate_object THEN NULL;
    END $$;
`;

export const createBookingStatusEnum = `
    DO $$ BEGIN
        CREATE TYPE booking_status AS ENUM('confirmed', 'cancelled');
    EXCEPTION
        WHEN duplicate_object THEN NULL;
    END $$;
`;


export const createUserTable = `
    CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(32) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role user_role NOT NULL DEFAULT 'attendee',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
);
`;

export const createEventsTable = `
    CREATE TABLE IF NOT EXISTS events(
        id SERIAL PRIMARY KEY,
        title VARCHAR(64) NOT NULL,
        description TEXT NOT NULL,
        category "event_category" NOT NULL,
        date DATE NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats	INT NOT NULL CHECK(total_seats>0),
        available_seats	INT NOT NULL CHECK(available_seats BETWEEN 0 AND total_seats),
        price NUMERIC(8,2) NOT NULL CHECK (price >= 0), 
        organizer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
    );
`

export const createBookingsTable = `
    CREATE TABLE IF NOT EXISTS bookings(
        id SERIAL PRIMARY KEY,
        event_id INT NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
        attendee_id INT NOT NULL references users(id),
        tickets_booked INT NOT NULL CHECK(tickets_booked > 0),
        total_price NUMERIC(10,2) NOT NULL CHECK(total_price >= 0),
        status booking_status NOT NULL DEFAULT 'confirmed',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
    );
`

export const createIndexes = `
    -- Users table
    CREATE INDEX IF NOT EXISTS idx_user_name ON users(name);

    -- Foreing key indexes
    CREATE INDEX IF NOT EXISTS idx_events_organizer_id ON events(organizer_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_event_id ON bookings(event_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_attendee_id ON bookings(attendee_id);

    --Common filters
    CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
    CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
    CREATE INDEX IF NOT EXISTS idx_events_location ON events(location);
`;

export const eventWithOrganizerView = `
    CREATE OR REPLACE VIEW events_with_organizer AS
    SELECT e.*,
        u.name AS username,
        u.email AS user_email
    FROM events e JOIN users u ON e.organizer_id = u.id;
`;

export const bookingWithEventView = `
    CREATE OR REPLACE VIEW booking_with_event AS
    SELECT b.*,
        e.title as title,
        e.date as date,
        e.location as location
    FROM bookings b JOIN events e ON b.event_id = e.id
    `