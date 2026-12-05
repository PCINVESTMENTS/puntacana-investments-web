'use client';

import { useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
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
            {isExpanded && (
                <div className="pb-6 transition-opacity duration-300">
                    {children}
                </div>
            )}

            {/* Botón de Acción */}
            <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-flex items-center gap-2 text-luxury-gold hover:text-white font-bold uppercase tracking-widest text-xs md:text-sm transition-colors mt-2 cursor-pointer"
            >
                {isExpanded ? resolvedLessText : resolvedMoreText}
                {isExpanded ? <FaChevronUp aria-hidden="true" /> : <FaChevronDown aria-hidden="true" />}
            </button>
        </div>
    );
}
