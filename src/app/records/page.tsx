'use client';

import dayjs from 'dayjs';
import RecordCards from './RecordCards';
import { getLatestDate, handleDateChange, handleSaveSuccess } from './utils';
import { DeedItem } from '@/hooks/deeds/interface';
import { useGetDeeds } from '@/hooks/deeds/hook';
import { useAppDispatch } from '@/store/hooks';
import { openSnackbar } from '@/store/slices/uiSlice';
import { SnackbarVariant } from '@/constants/enums';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { useGetRecordsRange, useSameAsYesterday } from '@/hooks/records/hook';
import { useEffect, useMemo, useRef, useState } from 'react';
import Calendar from '@/components/composite/calendar/Calendar';

const SAME_AS_YESTERDAY_PARAM = 'same_as_yesterday';

export default function Records() {
  const dispatch = useAppDispatch();
  const hasRunSameAsYesterday = useRef(false);
  const { mutate: copyYesterday } = useSameAsYesterday();
  const { data: deeds, isPending: isDeedsPending } = useGetDeeds();

  const startDate = useMemo(() => {
    if (!deeds) return undefined;
    if (!deeds.length) return dayjs().subtract(1, 'month').format('YYYY-MM-DD');
    const dates: dayjs.Dayjs[] = [];
    const collectDates = (item: DeedItem) => {
      if (item.created_at && dayjs(item.created_at).isValid()) {
        dates.push(dayjs(item.created_at));
      }
      item.children?.forEach(collectDates);
    };
    deeds.forEach(collectDates);
    if (!dates.length) return dayjs().subtract(1, 'month').format('YYYY-MM-DD');
    const minCreated = dates.reduce((min, curr) => (curr.isBefore(min) ? curr : min));
    return minCreated.format('YYYY-MM-DD');
  }, [deeds]);

  const endDate = useMemo(() => dayjs().format('YYYY-MM-DD'), []);

  const { data: recordsRange, isPending: isRecordsRangePending } = useGetRecordsRange(startDate, endDate);

  const isInitialLoading = isDeedsPending || Boolean(deeds && deeds.length > 0 && isRecordsRangePending && !recordsRange);

  const latestRecordedDate = useMemo(() => {
    if (isInitialLoading) return undefined;
    return getLatestDate(deeds, recordsRange);
  }, [deeds, recordsRange, isInitialLoading]);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!isInitialLoading && latestRecordedDate && !isInitializedRef.current) {
      isInitializedRef.current = true;
      setSelectedDate(dayjs(latestRecordedDate).toDate());
    }
  }, [latestRecordedDate, isInitialLoading]);

  // The "Same as yesterday" button on the reminder push opens this page with the flag in the address.
  // It runs here, once, because the user is signed in here; the flag is then removed so a refresh does not repeat it.
  useEffect(() => {
    if (hasRunSameAsYesterday.current || new URLSearchParams(window.location.search).get(SAME_AS_YESTERDAY_PARAM) !== '1') return;
    hasRunSameAsYesterday.current = true;
    window.history.replaceState(null, '', window.location.pathname);
    const { SAME_AS_YESTERDAY_DONE, SAME_AS_YESTERDAY_NOTHING, SAME_AS_YESTERDAY_FAILED } = PLACEHOLDERS;
    copyYesterday(undefined, {
      onSuccess: (copied) => {
        isInitializedRef.current = true;
        setSelectedDate(dayjs().toDate());
        dispatch(openSnackbar({ message: copied ? SAME_AS_YESTERDAY_DONE : SAME_AS_YESTERDAY_NOTHING, variant: SnackbarVariant.success }));
      },
      onError: () => dispatch(openSnackbar({ message: SAME_AS_YESTERDAY_FAILED, variant: SnackbarVariant.error }))
    });
  }, [copyYesterday, dispatch]);

  return (
    <>
      <Calendar
        value={selectedDate}
        onChange={(date) => handleDateChange({ date, setSelectedDate, isInitializedRef })}
        latestRecordedDate={latestRecordedDate}
      />
      <RecordCards
        selectedDate={selectedDate}
        latestRecordedDate={latestRecordedDate}
        onSaveSuccess={(savedDate) => handleSaveSuccess({ savedDate, setSelectedDate })}
      />
    </>
  );
};