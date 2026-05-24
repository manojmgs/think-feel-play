import React from 'react';
import { Meta, Story } from '@storybook/react';
import { ThemeProvider, ThemeSwitcherFloat } from '@/modules/kid-theme';

export default {
  title: 'Theme/ThemeSwitcherFloat',
  component: ThemeSwitcherFloat,
} as Meta;

const Template: Story = (args) => (
  <ThemeProvider>
    <div style={{ height: '100vh' }}>
      <ThemeSwitcherFloat {...args} />
    </div>
  </ThemeProvider>
);

export const Default = Template.bind({});
Default.args = { position: 'bottom-left' };

