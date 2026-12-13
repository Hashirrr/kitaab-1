import axios from '../axios';
import { ENDPOINTS } from '@/constants/endpoints';
import { decryptValue } from '@/utils/encryption';
import { CreateRecordsPayload, DeedRangeChild, DeedRangeItem, RecordResponse, RecordsRangeResponse } from './interface';

const { create_records, get_records, get_records_range } = ENDPOINTS;

export const getRecordsByDate = async (date: string): Promise<RecordResponse[]> => {
  const { data } = await axios.get<RecordResponse[]>(get_records(date));
  return data;
};

export const createRecords = async (payload: CreateRecordsPayload): Promise<RecordResponse[]> => {
  const { data } = await axios.post<RecordResponse[]>(create_records, payload);
  return data;
};

const decryptRangeChild = async <T extends DeedRangeChild>(item: T): Promise<T> => ({
  ...item,
  name: await decryptValue(item.name),
  scales: item.scales ? await Promise.all(item.scales.map(async (scale) => ({ ...scale, name: await decryptValue(scale.name) }))) : item.scales
});

const decryptRangeItem = async (item: DeedRangeItem): Promise<DeedRangeItem> => ({
  ...(await decryptRangeChild(item)),
  children: item.children ? await Promise.all(item.children.map(decryptRangeChild)) : item.children
});

export const getRecordsRange = async (startDate: string, endDate: string): Promise<RecordsRangeResponse> => {
  const { data } = await axios.get<RecordsRangeResponse>(get_records_range(startDate, endDate));
  return Promise.all(data.map(decryptRangeItem));
};