import React from 'react';
import PresenterSpace, { PresentedTask } from '../components/kid/PresenterSpace';

export const PresenterDemo: React.FC = () => {
  // Create a sample task that references the media files expected under /media
  const mediaTask: PresentedTask = {
    id: 'demo-media-task',
    title: 'Recite: Demo Poem',
    type: 'poem',
    content: `This is the poem text that will also be displayed alongside the media.`,
    instructions: 'Recite along with the audio. The lyrics will highlight as the audio plays.',
    mediaUrl: '/media/media%201.mpeg',
    mediaType: 'audio',
    responseType: 'video',
    assignedBy: { type: 'teacher', name: 'Demo Teacher' },
    status: 'new',
    createdAt: new Date(),
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Presenter Demo (Kid view)</h2>
      <p>Note: please place media files under <code>/public/media/</code> as <code>media 1.mpeg</code> and <code>media 1.txt</code>.</p>
      <PresenterSpace childId="demo-child" childName="Demo Child" ageGroup="5-7" tasks={[mediaTask]} />
    </div>
  );
};

export default PresenterDemo;
