import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  isDemoProgressInviteDismissed,
  readDemoSessionMetadata,
  setDemoProgressInviteDismissed,
  startParentFtueFromDemo,
} from '@/components/ftue/ftueState';

import { DEMO_FTUE_ROUTE } from './GameResults.constants';

/**
 * Manages the kid demo progress invite visibility and parent FTUE handoff.
 */
export function useDemoProgressInvite(isSinglePlayer: boolean) {
  const navigate = useNavigate();
  const [demoInviteDismissed, setDemoInviteDismissedState] = useState(() =>
    isDemoProgressInviteDismissed(),
  );
  const demoMetadata = readDemoSessionMetadata();
  const shouldShowDemoProgressInvite =
    isSinglePlayer &&
    !demoInviteDismissed &&
    demoMetadata?.isDemo === true &&
    demoMetadata?.role === 'kid';

  const handleDemoInviteAccept = async () => {
    const ftueSeed = await startParentFtueFromDemo({
      language: demoMetadata?.language,
      age: demoMetadata?.age,
    });
    if (ftueSeed) {
      navigate(DEMO_FTUE_ROUTE, { state: { ftueSeed } });
      return;
    }

    navigate(DEMO_FTUE_ROUTE);
  };

  const handleDemoInviteDismiss = () => {
    setDemoProgressInviteDismissed();
    setDemoInviteDismissedState(true);
  };

  return {
    demoInviteAge: demoMetadata?.age,
    shouldShowDemoProgressInvite,
    onDemoInviteAccept: handleDemoInviteAccept,
    onDemoInviteDismiss: handleDemoInviteDismiss,
  };
}

