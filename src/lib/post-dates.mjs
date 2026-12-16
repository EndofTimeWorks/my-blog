// Publication calendar is Arizona time, independent of the build host.
export const PUBLICATION_TIME_ZONE = "America/Phoenix";

const displayFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: PUBLICATION_TIME_ZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
});

const calendarFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: PUBLICATION_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});

/**
 * Parse quoted ISO calendar dates or ISO timestamps with an explicit offset.
 * Date-only posts use local midnight as their ordering/RSS convention;
 * their actual publication time is unknown.
 * @param {string} value
 * @returns {Date}
 */
export function parsePostDate(value) {
    const calendar = /^\d{4}-\d{2}-\d{2}$/;
    const timestamp = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
    if (!calendar.test(value) && !timestamp.test(value)) {
        throw new Error("Use YYYY-MM-DD or an ISO timestamp with Z or an explicit UTC offset.");
    }

    const day = value.slice(0, 10);
    const check = new Date(day + "T00:00:00Z");
    if (!Number.isFinite(check.valueOf()) || check.toISOString().slice(0, 10) !== day) {
        throw new Error("Invalid calendar date.");
    }

    // Phoenix has observed UTC-07:00 year-round since 1968.
    const date = new Date(calendar.test(value) ? value + "T00:00:00-07:00" : value);
    if (!Number.isFinite(date.valueOf())) {
        throw new Error("Invalid publication date.");
    }
    return date;
}

/** @param {Date} date */
export function formatPostDate(date) {
    return displayFormatter.format(date);
}

/** @param {Date} date */
export function publicationCalendarDate(date) {
    const parts = Object.fromEntries(calendarFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
}
