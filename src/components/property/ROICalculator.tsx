"use client";

import { useState, useEffect, useId } from "react";
import { FaChartLine, FaCheckCircle, FaInfoCircle } from "react-icons/fa";

interface ROICalculatorProps {
    price: number;
    dict: {
        title: string;
        description: string;
        price: string;
        downPayment: string;
        interestRate: string;
        managementFee: string;
        occupancy: string;
        avgNightlyRate: string;
        confotur: string;
        confoturNote: string;
        results: string;
        annualRevenue: string;
        netIncome: string;
        roi: string;
        disclaimer: string;
    };
    propertyType: string;
    initialNightlyRate?: number;
    defaultConfotur?: boolean;
}

export default function ROICalculator({
    price,
    dict,
    propertyType,
    initialNightlyRate,
    defaultConfotur,
}: ROICalculatorProps) {
    const resolvedInitialRate =
        initialNightlyRate && initialNightlyRate >= 50
            ? Math.round(initialNightlyRate / 10) * 10
            : propertyType === "villa"
            ? price > 500000
                ? 500
                : 200
            : price > 500000
            ? 500
            : 150;
    const baseId = useId();
    const nightlyId = `${baseId}-nightly`;
    const occupancyId = `${baseId}-occupancy`;
    const [nightlyRate, setNightlyRate] = useState(resolvedInitialRate);
    const [occupancy, setOccupancy] = useState(65);
    const [managementFee, setManagementFee] = useState(20);
    const [useConfotur, setUseConfotur] = useState(defaultConfotur ?? true);

    // Results
    const [annualGross, setAnnualGross] = useState(0);
    const [annualNet, setAnnualNet] = useState(0);
    const [roi, setRoi] = useState(0);

    useEffect(() => {
        const gross = nightlyRate * 365 * (occupancy / 100);
        const managedExpenses = gross * (managementFee / 100);

        // Estimated fixed costs (utilities, insurance, etc)
        const fixedMonthly = propertyType === "villa" ? 500 : 250;
        const fixedAnnual = fixedMonthly * 12;

        // IPI Tax (Property Tax) in DR
        // Approx 1% of value above ~9.5M DOP (~175k USD)
        const taxThreshold = 175000;
        let propertyTax = 0;
        if (!useConfotur && price > taxThreshold) {
            propertyTax = (price - taxThreshold) * 0.01;
        }

        const net = gross - managedExpenses - fixedAnnual - propertyTax;

        setAnnualGross(gross);
        setAnnualNet(net);
        setRoi(price > 0 ? (net / price) * 100 : 0);
    }, [price, nightlyRate, occupancy, managementFee, useConfotur, propertyType]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        }).format(val);
    };

    return (
        <div className="bg-dark-gray p-8 border border-white/5 rounded-lg relative overflow-hidden" data-roi-calculator="true" data-initial-nightly-rate={resolvedInitialRate}>
            {/* Background Texture/glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-luxury-gold/5 blur-3xl rounded-full -mr-32 -mt-32 pointer-events-none"></div>

            <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-2 uppercase tracking-wider flex items-center gap-3">
                <FaChartLine aria-hidden="true" /> {dict.title}
            </h2>
            <p className="text-gray-300 text-sm mb-8 font-light">
                {dict.description}
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Inputs */}
                <div className="space-y-6">
                    <div>
                        <label htmlFor={nightlyId} className="block text-gray-300 text-xs uppercase font-bold mb-3 flex justify-between">
                            <span>{dict.avgNightlyRate}</span>
                            <span data-roi-nightly-value="true" className="text-luxury-gold font-bold">{formatCurrency(nightlyRate)}</span>
                        </label>
                        <input
                            id={nightlyId}
                            type="range"
                            data-roi-nightly-slider="true"
                            min="50"
                            max={Math.max(1000, price * 0.005)}
                            step="10"
                            value={nightlyRate}
                            aria-label={dict.avgNightlyRate || "Tarifa promedio por noche"}
                            onChange={(e) => setNightlyRate(Number(e.target.value))}
                            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
                        />
                    </div>

                    <div>
                        <label htmlFor={occupancyId} className="block text-gray-300 text-xs uppercase font-bold mb-3 flex justify-between">
                            <span>{dict.occupancy}</span>
                            <span className="text-luxury-gold font-bold">{occupancy}%</span>
                        </label>
                        <input
                            id={occupancyId}
                            type="range"
                            min="30"
                            max="95"
                            step="5"
                            value={occupancy}
                            aria-label={dict.occupancy || "Tasa de ocupación"}
                            onChange={(e) => setOccupancy(Number(e.target.value))}
                            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
                        />
                    </div>

                    <button
                        type="button"
                        role="switch"
                        aria-checked={useConfotur}
                        className="w-full text-left flex items-center justify-between p-4 bg-black/40 border border-white/10 rounded-lg group cursor-pointer transition-colors hover:border-luxury-gold/30"
                        onClick={() => setUseConfotur(!useConfotur)}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${useConfotur ? "border-luxury-gold bg-luxury-gold" : "border-gray-500"}`}>
                                {useConfotur && <FaCheckCircle aria-hidden="true" className="text-black text-xs" />}
                            </div>
                            <div>
                                <span className={`text-sm font-bold block ${useConfotur ? "text-luxury-gold" : "text-gray-300"}`}>{dict.confotur}</span>
                                <span className="text-[11px] text-gray-300 uppercase tracking-tight font-medium">{dict.confoturNote}</span>
                            </div>
                        </div>
                        <FaInfoCircle aria-hidden="true" className={`transition-colors ${useConfotur ? "text-luxury-gold" : "text-gray-400"}`} />
                    </button>
                </div>

                {/* Outcome */}
                <div className="bg-black/50 p-8 rounded-xl border border-luxury-gold/20 flex flex-col justify-center text-center relative">
                    <div className="mb-6">
                        <span className="text-gray-300 text-xs uppercase tracking-[0.2em] mb-2 block">{dict.roi}</span>
                        <div className="text-5xl md:text-6xl font-bold text-white font-serif transition-all duration-300">
                            {roi.toFixed(1)}%
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                        <div className="text-left">
                            <span className="text-[11px] text-gray-300 uppercase block mb-1 font-medium">{dict.annualRevenue}</span>
                            <span className="text-lg font-bold text-gray-200">{formatCurrency(annualGross)}</span>
                        </div>
                        <div className="text-right">
                            <span className="text-[11px] text-gray-300 uppercase block mb-1 font-medium">{dict.netIncome}</span>
                            <span className="text-lg font-bold text-luxury-gold">{formatCurrency(annualNet)}</span>
                        </div>
                    </div>

                    <p className="text-xs text-gray-300 mt-6 italic leading-snug font-medium">
                        {dict.disclaimer}
                    </p>
                </div>
            </div>
        </div>
    );
}
