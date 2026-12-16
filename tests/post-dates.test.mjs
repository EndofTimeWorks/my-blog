import assert from "node:assert/strict";
import test from "node:test";
import { parsePostDate, formatPostDate, publicationCalendarDate } from "../src/lib/post-dates.mjs";

test("UTC timestamp after midnight retains the previous Arizona publication date", () => {
    const date = parsePostDate("2026-12-16T05:03:03Z");
    assert.equal(date.toISOString(), "2026-12-16T05:03:03.000Z");
    assert.equal(formatPostDate(date), "Dec 15, 2026");
    assert.equal(publicationCalendarDate(date), "2026-12-15");
    assert.equal(parsePostDate("2026-12-15T22:03:03-07:00").valueOf(), date.valueOf());
});

test("calendar-only posts stay on their stated local day", () => {
    for (const value of ["2026-12-05", "2026-12-15", "2025-12-24", "2026-07-01"]) {
        const date = parsePostDate(value);
        assert.equal(date.toISOString(), value + "T07:00:00.000Z");
        assert.equal(publicationCalendarDate(date), value);
    }
});

test("Arizona midnight boundary is stable in winter and summer", () => {
    for (const month of ["07", "12"]) {
        assert.equal(publicationCalendarDate(parsePostDate(`2026-${month}-16T06:59:59Z`)), `2026-${month}-15`);
        assert.equal(publicationCalendarDate(parsePostDate(`2026-${month}-16T07:00:00Z`)), `2026-${month}-16`);
    }
});

test("same-day timestamped posts retain chronological ordering", () => {
    assert.ok(parsePostDate("2026-11-13T23:35:00Z") > parsePostDate("2026-11-13T23:20:00Z"));
    assert.ok(parsePostDate("2026-12-16T05:03:03Z") > parsePostDate("2026-12-15"));
});

test("reject ambiguous formats and impossible dates", () => {
    for (const value of ["2026-12-15T22:03:03", "24 Dec 2025", "2026-02-30", "2026-02-30T12:00:00Z", "2026-12-15T24:00:00Z", "2026-13-01"]) {
        assert.throws(() => parsePostDate(value), value);
    }
    assert.equal(publicationCalendarDate(parsePostDate("2024-02-29")), "2024-02-29");
});
