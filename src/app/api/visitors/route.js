import { JWT } from 'google-auth-library';

export const runtime = 'nodejs';

const trafficMetrics = ['totalUsers', 'sessions', 'screenPageViews', 'averageSessionDuration'];
const currentWeek = { startDate: '7daysAgo', endDate: 'yesterday' };
const previousWeek = { startDate: '14daysAgo', endDate: '8daysAgo' };
const byDayMetrics = ['totalUsers', 'screenPageViews'];

function reportRequest(dateRange, names) {
    return { dateRanges: [dateRange], metrics: names.map((name) => ({ name })) };
}

function validateReport(report, names) {
    if (!names.every((name, index) => report?.metricHeaders?.[index]?.name === name)) {
        throw new Error('Unexpected GA4 metrics');
    }
    if (report.metadata?.subjectToThresholding) throw new Error('GA4 metrics may be withheld');
}

function readMetrics(row, names) {
    const values = names.map((name, index) => {
        const value = row ? Number(row.metricValues?.[index]?.value) : 0;
        const isValid = name === 'averageSessionDuration' ? Number.isFinite(value) : Number.isSafeInteger(value);
        if (!isValid || value < 0) throw new Error('Invalid GA4 metric');
        return value;
    });
    return Object.fromEntries(names.map((name, index) => [name, values[index]]));
}

function completeWeek(report, requestedAt) {
    // GA4's relative dates use the property's calendar, including at midnight and DST changes.
    const timeZone = report.metadata?.timeZone ?? 'UTC';
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(requestedAt);
    const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
    const rows = new Map((report.rows ?? []).map((row) => [row.dimensionValues?.[0]?.value, row]));

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(Date.UTC(year, month - 1, day - 7 + index)).toISOString().slice(0, 10);
        return { date, ...readMetrics(rows.get(date.replaceAll('-', '')), byDayMetrics) };
    });
}

export async function GET() {
    const propertyId = process.env.GA4_PROPERTY_ID;
    const serviceAccount = process.env.GA4_SERVICE_ACCOUNT_JSON;

    if (!propertyId || !serviceAccount) {
        return Response.json({ status: 'unconfigured' }, { headers: { 'Cache-Control': 'no-store' } });
    }

    try {
        const { client_email, private_key } = JSON.parse(serviceAccount);
        if (!/^\d+$/.test(propertyId) || !client_email || !private_key) throw new Error('Invalid GA4 configuration');

        const auth = new JWT({
            email: client_email,
            key: private_key,
            scopes: ['https://www.googleapis.com/auth/analytics.readonly'],
        });
        const requestedAt = new Date();
        const { data } = await auth.request({
            url: `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:batchRunReports`,
            method: 'POST',
            timeout: 6000,
            data: {
                requests: [
                    reportRequest(currentWeek, trafficMetrics),
                    reportRequest(previousWeek, trafficMetrics),
                    { ...reportRequest(currentWeek, byDayMetrics), dimensions: [{ name: 'date' }] },
                ],
            },
        });

        const [current, previous, daily] = data.reports ?? [];
        validateReport(current, trafficMetrics);
        validateReport(previous, trafficMetrics);
        validateReport(daily, byDayMetrics);

        return Response.json({
            status: 'ready',
            current: readMetrics(current.rows?.[0], trafficMetrics),
            previous: readMetrics(previous.rows?.[0], trafficMetrics),
            days: completeWeek(daily, requestedAt),
        }, {
            headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
        });
    } catch {
        return Response.json({ status: 'unavailable' }, {
            status: 502,
            headers: { 'Cache-Control': 'no-store' },
        });
    }
}
