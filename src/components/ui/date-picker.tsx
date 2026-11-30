"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { cn } from "@/lib/utils"

const DATE_LABELS = {
    es: {
        day: "Día",
        month: "Mes",
        year: "Año",
        months: [
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
        ],
    },
    en: {
        day: "Day",
        month: "Month",
        year: "Year",
        months: [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December",
        ],
    },
    fr: {
        day: "Jour",
        month: "Mois",
        year: "Année",
        months: [
            "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
            "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
        ],
    },
}

interface DatePickerProps {
    field?: {
        name?: string;
        value?: Date | string | null;
        onChange?: (val: Date | undefined) => void;
    };
    className?: string;
    /** Minimum legal age in years (e.g. 18 for KYC birth dates -> restricts year options to adults only). */
    minAgeYears?: number;
    /** Keep empty placeholders when field.value is undefined instead of pre-filling today's date. */
    allowEmpty?: boolean;
}

function parseValidDate(raw: unknown): Date | null {
    if (!raw) return null;
    const d = raw instanceof Date ? raw : new Date(String(raw));
    return Number.isNaN(d.getTime()) ? null : d;
}

function daysInMonth(year: number, month1Based: number): number {
    if (!year || !month1Based) return 31;
    return new Date(year, month1Based, 0).getDate();
}

// Professional multi-select DatePicker to ensure explicit Day/Month/Year selection
const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
    ({ field, className, minAgeYears, allowEmpty = false }, ref) => {
        const params = useParams()
        const langKey = (params?.lang === "en" || params?.lang === "fr" ? params.lang : "es") as "es" | "en" | "fr"
        const loc = DATE_LABELS[langKey]

        const initialDate = parseValidDate(field?.value)
        const shouldStartEmpty = allowEmpty || Boolean(minAgeYears)

        const [day, setDay] = React.useState(
            initialDate ? String(initialDate.getDate()) : shouldStartEmpty ? "" : String(new Date().getDate())
        )
        const [month, setMonth] = React.useState(
            initialDate ? String(initialDate.getMonth() + 1) : shouldStartEmpty ? "" : String(new Date().getMonth() + 1)
        )
        const [year, setYear] = React.useState(
            initialDate ? String(initialDate.getFullYear()) : shouldStartEmpty ? "" : String(new Date().getFullYear())
        )

        // Sync local dropdowns when form.reset(...) or draft hydration changes field.value externally
        const fieldTimestamp = initialDate ? initialDate.getTime() : null
        React.useEffect(() => {
            if (fieldTimestamp === null) {
                if (shouldStartEmpty) {
                    setDay("")
                    setMonth("")
                    setYear("")
                }
                return
            }
            const ext = new Date(fieldTimestamp)
            const extD = String(ext.getDate())
            const extM = String(ext.getMonth() + 1)
            const extY = String(ext.getFullYear())
            if (extD !== day || extM !== month || extY !== year) {
                setDay(extD)
                setMonth(extM)
                setYear(extY)
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [fieldTimestamp])

        const commitDate = (nextDay: string, nextMonth: string, nextYear: string) => {
            let safeDay = nextDay
            if (nextYear && nextMonth && safeDay) {
                const maxD = daysInMonth(parseInt(nextYear, 10), parseInt(nextMonth, 10))
                if (parseInt(safeDay, 10) > maxD) {
                    safeDay = String(maxD)
                }
            }
            setDay(safeDay)
            setMonth(nextMonth)
            setYear(nextYear)

            if (safeDay && nextMonth && nextYear) {
                const newDate = new Date(parseInt(nextYear, 10), parseInt(nextMonth, 10) - 1, parseInt(safeDay, 10))
                if (!Number.isNaN(newDate.getTime())) {
                    field?.onChange?.(newDate)
                }
            } else if (shouldStartEmpty) {
                field?.onChange?.(undefined)
            }
        }

        const currentYear = new Date().getFullYear()
        const maxSelectableYear = minAgeYears && minAgeYears > 0 ? currentYear - minAgeYears : currentYear
        const yearsCount = minAgeYears && minAgeYears > 0 ? 100 : 120
        const years = Array.from({ length: yearsCount }, (_, i) => String(maxSelectableYear - i))

        const maxDayForSelection =
            year && month ? daysInMonth(parseInt(year, 10), parseInt(month, 10)) : 31
        const days = Array.from({ length: maxDayForSelection }, (_, i) => String(i + 1))

        const selectClass =
            "flex h-10 w-full items-center justify-between rounded-md border border-luxury-gold/50 bg-zinc-900/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-luxury-gold cursor-pointer"

        return (
            <div className={cn("flex gap-2 w-full", className)} ref={ref} data-date-picker={field?.name || "date"}>
                <select
                    value={day}
                    onChange={(e) => commitDate(e.target.value, month, year)}
                    className={selectClass}
                    aria-label={loc.day}
                    data-date-part="day"
                >
                    <option value="">{loc.day}</option>
                    {days.map((d) => (
                        <option key={d} value={d}>{d}</option>
                    ))}
                </select>
                <select
                    value={month}
                    onChange={(e) => commitDate(day, e.target.value, year)}
                    className={selectClass}
                    aria-label={loc.month}
                    data-date-part="month"
                >
                    <option value="">{loc.month}</option>
                    {loc.months.map((m, i) => (
                        <option key={m} value={String(i + 1)}>{m}</option>
                    ))}
                </select>
                <select
                    value={year}
                    onChange={(e) => commitDate(day, month, e.target.value)}
                    className={selectClass}
                    aria-label={loc.year}
                    data-date-part="year"
                >
                    <option value="">{loc.year}</option>
                    {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
            </div>
        )
    }
)
DatePicker.displayName = "DatePicker"

export { DatePicker }
