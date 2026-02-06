import { useCallback, useEffect, useRef, useState } from 'react';
import { GoogleAdMob } from '@apps-in-toss/web-framework';

const AD_GROUP_ID = 'ait.v2.live.039c1b894c3945e5';

interface RewardedAdCallbacks {
  onRewarded?: () => void;
  onDismiss?: () => void;
}

export function useRewardedAd() {
  const [loading, setLoading] = useState(true);
  const loadingRef = useRef(true);
  const loadResolversRef = useRef<Array<() => void>>([]);
  const cleanupRef = useRef<(() => void) | undefined>();
  const rewardCallbackRef = useRef<(() => void) | undefined>();
  const dismissCallbackRef = useRef<(() => void) | undefined>();

  const loadRewardAd = useCallback(() => {
    setLoading(true);
    loadingRef.current = true;

    if (GoogleAdMob.loadAppsInTossAdMob.isSupported?.() === false) {
      return;
    }

    cleanupRef.current?.();
    cleanupRef.current = undefined;

    const cleanup = GoogleAdMob.loadAppsInTossAdMob({
      options: {
        adGroupId: AD_GROUP_ID,
      },
      onEvent: (event) => {
        if (event.type === 'loaded') {
          setLoading(false);
          loadingRef.current = false;
          // 광고 로드를 기다리는 모든 resolve 호출
          loadResolversRef.current.forEach((resolve) => resolve());
          loadResolversRef.current = [];
        }
      },
      onError: () => {
        // 에러 시에도 대기 중인 resolve 호출
        loadResolversRef.current.forEach((resolve) => resolve());
        loadResolversRef.current = [];
      },
    });

    cleanupRef.current = cleanup;
  }, []);

  useEffect(() => {
    loadRewardAd();
    return () => {
      cleanupRef.current?.();
    };
  }, [loadRewardAd]);

  // 광고가 로드될 때까지 기다리는 함수 (최대 timeout ms)
  const waitForAdLoad = useCallback((timeout: number): Promise<void> => {
    if (!loadingRef.current) return Promise.resolve();

    return new Promise<void>((resolve) => {
      loadResolversRef.current.push(resolve);
      setTimeout(resolve, timeout);
    });
  }, []);

  const showRewardAd = ({ onRewarded, onDismiss }: RewardedAdCallbacks) => {
    if (loadingRef.current || GoogleAdMob.showAppsInTossAdMob.isSupported?.() === false) {
      onDismiss?.();
      return;
    }

    rewardCallbackRef.current = onRewarded;
    dismissCallbackRef.current = onDismiss;

    GoogleAdMob.showAppsInTossAdMob({
      options: {
        adGroupId: AD_GROUP_ID,
      },
      onEvent: (event) => {
        switch (event.type) {
          case 'dismissed':
            dismissCallbackRef.current?.();
            dismissCallbackRef.current = undefined;
            loadRewardAd();
            break;
          case 'userEarnedReward':
            rewardCallbackRef.current?.();
            rewardCallbackRef.current = undefined;
            break;
        }
      },
      onError: () => {
        dismissCallbackRef.current?.();
        dismissCallbackRef.current = undefined;
      },
    });
  };

  return {
    loading,
    loadRewardAd,
    waitForAdLoad,
    showRewardAd,
  };
}
