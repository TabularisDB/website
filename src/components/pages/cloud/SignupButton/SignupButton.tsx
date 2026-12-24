'use client';

import {ArrowUpRightIcon} from 'lucide-react';
import {Button} from '@/components/ui/Button/Button';
import {trackEvent} from '@/lib/analytics';

interface SignupButtonProps {
    name: string;
    href: string;
    /** Where the button sits in the page, for the click statistics. */
    placement: 'hero' | 'start' | 'closing';
}

export function SignupButton({name, href, placement}: SignupButtonProps) {
    return (
        <Button href={href} size="lg" onClick={() => trackEvent('cloud-signup', name, placement)}>
            Sign up for {name} <ArrowUpRightIcon size={18} aria-hidden="true" />
        </Button>
    );
}
