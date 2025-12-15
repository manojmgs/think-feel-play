import { Helmet } from 'react-helmet-async';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Think & Feel Challenge - Educational Game for Kids</title>
        <meta 
          name="description" 
          content="A fun 2-player educational game for children ages 6-8. Build critical thinking and emotional intelligence through playful challenges!" 
        />
        <meta name="keywords" content="kids game, educational, emotional intelligence, critical thinking, multiplayer" />
      </Helmet>
      
      <main className="min-h-screen">
        <ThinkFeelGame />
      </main>
    </>
  );
};

export default Index;
