'use client';

import { useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

interface ReadMoreProps {
    preview: ReactNode;
    children: ReactNode;
    moreText?: string;
    lessText?: string;
}

export default function ReadMore({ preview, children, moreText, lessText }: ReadMoreProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const pathname = usePathname() || '';
    const routeLang = /^\/en(\/|$)/i.test(pathname)
        ? 'en'
        : /^\/fr(\/|$)/i.test(pathname)
        ? 'fr'
        : 'es';

    const resolvedMoreText =
        moreText || (routeLang === 'en' ? 'Read More' : routeLang === 'fr' ? 'Lire la Suite' : 'Leer Más');
    const resolvedLessText =
        lessText || (routeLang === 'en' ? 'Read Less' : routeLang === 'fr' ? 'Réduire' : 'Leer Menos');

    return (
        <div className="relative">
            {/* Contenido Siempre Visible */}
            <div className="mb-4">
                {preview}
            </div>

            {/* Contenido Expandible */}
            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <div className="pb-6">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Botón de Acción */}
            <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-flex items-center gap-2 text-luxury-gold hover:text-white font-bold uppercase tracking-widest text-xs md:text-sm transition-colors mt-2"
            >
                {isExpanded ? resolvedLessText : resolvedMoreText}
                {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
            </button>
        </div>
    );
}
