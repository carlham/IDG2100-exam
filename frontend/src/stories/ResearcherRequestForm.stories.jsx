import React from 'react';
import ResearcherRequestForm from '../components/ResearcherRequestForm';

export default {
  title: 'Components/ResearcherRequestForm',
  component: ResearcherRequestForm,
  parameters: {
    layout: 'padded',
  },
};

export const Default = {
  render: () => <ResearcherRequestForm />
};