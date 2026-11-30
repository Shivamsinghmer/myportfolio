import { NextResponse } from 'next/server';

const username = 'ShivamSinghMer';
const revalidate = 3600;

function contributionDay(date, count) {
    const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4;
    return { date, count, level };
}

async function fetchGraphQLCalendar(token) {
    const query = `
        query($username: String!) {
            user(login: $username) {
                contributionsCollection {
                    contributionCalendar {
                        totalContributions
                        weeks {
                            contributionDays {
                                contributionCount
                                date
                            }
                        }
                    }
                }
            }
        }
    `;

    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { username } }),
        next: { revalidate },
        signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;

    const { data, errors } = await response.json();
    const calendar = data?.user?.contributionsCollection?.contributionCalendar;
    if (errors?.length || !calendar?.weeks?.length) return null;
    return {
        totalContributions: calendar.totalContributions,
        contributions: calendar.weeks.flatMap(({ contributionDays }) =>
            contributionDays.map(({ date, contributionCount }) => contributionDay(date, contributionCount))),
    };
}

async function fetchPublicCalendar() {
    const response = await fetch(`https://github.com/users/${username}/contributions`, {
        headers: { 'Accept-Language': 'en-US' },
        next: { revalidate },
        signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const html = await response.text();
    // GitHub puts the exact count in each cell's associated tooltip.
    const counts = new Map();
    for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+)\s+contributions?\b/gi)) {
        counts.set(id, count.toLowerCase() === 'no' ? 0 : Number(count.replaceAll(',', '')));
    }

    const days = new Map();
    for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
        const date = cell.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
        const id = cell.match(/\sid="([^"]+)"/)?.[1];
        const count = counts.get(id);
        if (!date || !Number.isSafeInteger(count)) return null;
        days.set(date, contributionDay(date, count));
    }
    if (days.size < 365) return null;

    const contributions = Array.from(days.values()).sort((a, b) => a.date.localeCompare(b.date));
    return {
        totalContributions: contributions.reduce((sum, day) => sum + day.count, 0),
        contributions,
    };
}

export async function GET() {
    const token = process.env.GITHUB_TOKEN?.trim();
    const authenticated = token ? await fetchGraphQLCalendar(token).catch(() => null) : null;
    const calendar = authenticated ?? await fetchPublicCalendar().catch(() => null);
    if (!calendar) {
        return NextResponse.json({ error: 'GitHub activity is temporarily unavailable.' }, { status: 503 });
    }
    return NextResponse.json(calendar);
}
