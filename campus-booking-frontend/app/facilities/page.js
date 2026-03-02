import Link from "next/link";
import { API } from "../../lib/api";

export default async function FacilitiesPage() {
    let facilities = [];
    let error = null;

    try {
        facilities = await API.getFacilities();
    } catch (e) {
        error = e?.message || "Failed to load facilities";
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-indigo-100">
            {/* Navigation */}
            <nav className="border-b border-indigo-200 bg-white shadow-sm">
                <div className="mx-auto max-w-7xl px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700">
                                <span className="text-lg font-bold text-white">🏛️</span>
                            </div>
                            <Link href="/" className="text-xl font-bold text-slate-900 hover:text-indigo-600 transition">
                                Campus Booking
                            </Link>
                        </div>
                        <div className="hidden sm:flex items-center gap-6">
                            <Link href="/facilities" className="text-sm font-medium text-indigo-600">
                                Facilities
                            </Link>
                            <Link href="/bookings" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">
                                My Bookings
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
                <div className="mx-auto max-w-7xl px-6 py-14">
                    <h1 className="text-4xl font-bold tracking-tight mb-3">All Facilities</h1>
                    <p className="text-indigo-100 text-lg">
                        Browse available campus facilities and make a booking.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <main className="mx-auto max-w-7xl px-6 py-14">
                {error && (
                    <div className="mb-8 rounded-xl border border-red-300 bg-red-50 p-4 text-red-700 text-sm font-medium">
                        ❌ {error}
                    </div>
                )}

                {facilities && facilities.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {facilities.map((f) => (
                            <Link key={f.id} href={`/facilities/${f.id}`}>
                                <div className="group h-full rounded-xl border border-indigo-200 bg-white p-6 shadow-sm transition hover:shadow-lg hover:border-indigo-300 cursor-pointer">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600 transition">
                                                {f.name}
                                            </h2>
                                        </div>
                                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                                            ✓ Available
                                        </span>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        {f.location && (
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <span>🏛️</span>
                                                <span>{f.location}</span>
                                            </div>
                                        )}
                                        {typeof f.capacity !== "undefined" && (
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <span>👥</span>
                                                <span>Capacity: {f.capacity} people</span>
                                            </div>
                                        )}
                                        {f.description && (
                                            <p className="text-xs text-slate-500 line-clamp-2">{f.description}</p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-indigo-100">
                                        <span className="text-xs font-medium text-indigo-600 group-hover:text-indigo-700">
                                            View &amp; Book →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : !error ? (
                    <div className="rounded-xl border border-indigo-200 bg-white p-12 text-center">
                        <div className="text-4xl mb-3">📭</div>
                        <p className="text-lg font-semibold text-slate-900 mb-2">No Facilities Available</p>
                        <p className="text-sm text-slate-600">
                            Please check back later or contact support.
                        </p>
                    </div>
                ) : null}
            </main>
        </div>
    );
}
