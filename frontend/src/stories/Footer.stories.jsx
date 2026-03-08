import Footer from '../components/Footer';

export default {
    title: 'Assets/Footer',
    component: Footer,
    parameters: {
        layout: 'fullscreen',
        chromatic: { disableSnapshot: true },
    },
    decorators: [
        (Story) => (
            <Story />
        ),
    ],
};

// Simple story for the footer component
export const DefaultFooter = {
    render: () => <Footer />
};
