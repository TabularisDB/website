import type {Metadata} from 'next';
import {VideoModal} from '@/components/ui/VideoModal/VideoModal';

const description = 'Explore a query with AI, join tables in the visual query builder, and turn the results into a chart in a SQL notebook.';

export const metadata: Metadata = {
    title: 'Product overview | Tabularis',
    description,
    alternates: {canonical: '/overview'},
    openGraph: {title: 'Tabularis product overview', description, url: '/overview'},
};

export default function OverviewPage() {
    return <VideoModal description={description} />;
}
