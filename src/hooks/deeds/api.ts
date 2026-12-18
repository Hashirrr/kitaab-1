import axios from '../axios';
import { ENDPOINTS } from '@/constants/endpoints';
import { decryptOptional, decryptValue, encryptOptional, encryptValue } from '@/utils/encryption';
import { GetHasanaatItemsResponse, CreateHasanaatItemPayload, CreateHasanaatChildPayload, DeedItem, UpdateDeedPayload, UpdateDeedsDisplayOrderPayload } from './interface';

const {
  get_deeds,
  update_deed,
  delete_deed,
  create_deeds,
  update_deeds_display_order
} = ENDPOINTS;

const decryptDeedItem = async (item: DeedItem): Promise<DeedItem> => ({
  ...item,
  name: await decryptValue(item.name),
  description: (await decryptOptional(item.description)) as string | null,
  children: item.children ? await Promise.all(item.children.map(decryptDeedItem)) : item.children
});

const encryptDeedChild = async (item: CreateHasanaatChildPayload): Promise<CreateHasanaatChildPayload> => ({
  ...item,
  name: await encryptValue(item.name),
  description: (await encryptOptional(item.description)) as string | undefined
});

const encryptDeedPayload = async (item: CreateHasanaatItemPayload): Promise<CreateHasanaatItemPayload> => ({
  ...(await encryptDeedChild(item)),
  parent_deed_item_id: item.parent_deed_item_id,
  children: item.children ? await Promise.all(item.children.map(encryptDeedChild)) : item.children
});

export const getDeeds = async (type: string): Promise<GetHasanaatItemsResponse> => {
  const response = await axios.get<GetHasanaatItemsResponse>(get_deeds(type));
  const data = await Promise.all(response.data.map(decryptDeedItem));
  data.sort((a, b) => Number(a.display_order) - Number(b.display_order));
  return data;
};

export const createDeed = async (type: string, payload: CreateHasanaatItemPayload): Promise<GetHasanaatItemsResponse> => {
  const { data } = await axios.post<GetHasanaatItemsResponse>(create_deeds(type), await encryptDeedPayload(payload));
  return data;
};

export const updateDeed = async ( id: string, type: string, payload : UpdateDeedPayload): Promise<DeedItem> => {
  const { data } = await axios.patch<DeedItem>(update_deed(id, type), {
    ...payload,
    name: await encryptOptional(payload.name),
    description: await encryptOptional(payload.description)
  });
  return decryptDeedItem(data);
};

export const deleteDeed = async (id: string, type: string): Promise<void> => {
  await axios.delete(delete_deed(id, type));
};


export const updateDeedsDisplayOrder = async (type: string, payload: UpdateDeedsDisplayOrderPayload): Promise<void> => {
  await axios.patch(update_deeds_display_order(type), payload);
};