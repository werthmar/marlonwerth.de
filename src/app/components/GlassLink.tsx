'use client';

import type { ComponentProps, ReactNode } from 'react';

import { GlassButton } from '@/components/liquid-glass/glass-button';

type GlassLinkProps = Omit<ComponentProps<'a'>, 'ref'> &
    Pick<
        ComponentProps<typeof GlassButton>,
        'material' | 'size' | 'icon' | 'iconPosition'
    > & { children: ReactNode };

/** A link made of liquid glass. GlassButton clones its child, so the <a> has to be created on the client. */
export default function GlassLink({
    material,
    size = 'lg',
    icon,
    iconPosition,
    className,
    children,
    ...link
}: GlassLinkProps) {
    return (
        <GlassButton
            asChild
            material={material}
            size={size}
            icon={icon}
            iconPosition={iconPosition}
            className={className}
        >
            <a {...link}>{children}</a>
        </GlassButton>
    );
}
