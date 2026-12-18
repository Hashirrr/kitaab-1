'use client';

import { store } from './index';
import { Provider } from 'react-redux';
import { FormProvider } from './FormProvider';
import { ChildrenProps } from './slices/interface';
import Modal from '@/components/primitive/modal/Modal';
import { ViewportWatcher } from './slices/ViewportWatcher';
import Snackbar from '@/components/primitive/snackbar/Snackbar';
import { SnackbarVariant } from '@/constants/enums';
import { clearUserSession, rememberReturnPath } from '@/utils/session';
import { openSnackbar } from './slices/uiSlice';
import { MASTER_KEY_MISSING } from '@/utils/encryption';
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import VisitorTracker from '@/components/composite/visitortracker/VisitorTracker';

const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error) => {
      if (error.message !== MASTER_KEY_MISSING) return;
      store.dispatch(openSnackbar({ message: MASTER_KEY_MISSING, variant: SnackbarVariant.error }));
      rememberReturnPath();
      clearUserSession();
      setTimeout(() => window.location.assign('/auth'), 1500);
    }
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5
    }
  }
});

export default function StoreProvider({ children }: ChildrenProps) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <FormProvider>
          <ViewportWatcher />
          <VisitorTracker />
          {children}
          <Modal />
          <Snackbar />
        </FormProvider>
      </QueryClientProvider>
    </Provider>
  );
};