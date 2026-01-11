import { Helmet } from 'react-helmet-async';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>PEqUEMENTE - Little Mind, Big Games</title>
        <meta
          name="description" 
          content="PEqUEMENTE (Little Mind): A fun educational platform where little minds grow big! Enhance emotional intelligence and critical thinking in children ages 6-8."
        />
        <meta name="keywords" content="pequemente, little mind, kids game, educational, emotional intelligence, critical thinking, multiplayer, child development" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "PEqUEMENTE",
              "applicationCategory": "EducationalGame",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "description": "A fun educational platform where little minds grow big! Enhance emotional intelligence and critical thinking.",
              "author": {
                "@type": "Organization",
                "name": "PEqUEMENTE",
                "url": "https://pequemente.com",
                "logo": "https://pequemente.com/favicon.ico"
              }
            }
          `}
        </script>
      </Helmet>
      
      <main className="min-h-screen">
        <ThinkFeelGame />
      </main>
    </>
  );
};

export default Index;
