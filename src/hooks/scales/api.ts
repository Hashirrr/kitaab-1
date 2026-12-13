import axios from '../axios';
import { ENDPOINTS } from "@/constants/endpoints";
import { decryptOptional, decryptValue, encryptOptional, encryptValue } from "@/utils/encryption";
import { ScaleItem, ScaleDetailResponse, UpdateScaleTypePayload, CreateScaleItemPayload, UpdateScaleItemPayload, UpdateScalesDisplayOrderPayload } from './interface';

const { get_scale, get_scales, create_scales, update_scale, delete_scale, update_scale_type, update_scales_display_order } = ENDPOINTS;

const decryptScaleItem = async (item: ScaleItem): Promise<ScaleItem> => ({
  ...item,
  name: await decryptValue(item.name),
  description: (await decryptOptional(item.description)) as string | null
});

export const getScale = async (id: string): Promise<ScaleDetailResponse> => {
  const { data } = await axios.get<ScaleDetailResponse>(get_scale(id));
  return data.items ? { ...data, items: await Promise.all(data.items.map(decryptScaleItem)) } : data;
};

export const updateScaleType = async (id: string, payload: UpdateScaleTypePayload): Promise<void> => {
  await axios.post(update_scale_type(id), payload);
};

export const getScales = async (id: string): Promise<ScaleItem[]> => {
  const response = await axios.get<ScaleItem[]>(get_scales(id));
  const data = await Promise.all(response.data.map(decryptScaleItem));
  data.sort((a, b) => Number(a.display_order) - Number(b.display_order));
  return data;
};

export const createScales = async (id: string, payload: CreateScaleItemPayload[]): Promise<CreateScaleItemPayload[]> => {
  const items = await Promise.all(payload.map(async (item) => ({
    ...item,
    name: await encryptValue(item.name),
    description: (await encryptOptional(item.description)) as string | null
  })));
  const { data } = await axios.post<CreateScaleItemPayload[]>(create_scales(id), { items });
  return data;
};

export const updateScale = async (scaleId: string, itemId: string, payload: UpdateScaleItemPayload): Promise<ScaleItem> => {
  const { data } = await axios.patch<ScaleItem>(update_scale(scaleId, itemId), {
    name: await encryptValue(payload.name),
    description: await encryptOptional(payload.description)
  });
  return decryptScaleItem(data);
};

export const deleteScale = async (scaleId: string, itemId: string): Promise<void> => {
  await axios.delete(delete_scale(scaleId, itemId));
};

export const updateScalesDisplayOrder = async (scaleId: string, payload: UpdateScalesDisplayOrderPayload): Promise<void> => {
  await axios.patch(update_scales_display_order(scaleId), payload);
};

export const deleteAllScales = async (scaleId: string, items?: ScaleItem[]): Promise<void> => {
  const scaleItems = items ?? (await getScales(scaleId));
  if (scaleItems && scaleItems.length > 0) await Promise.all(scaleItems.map((item) => deleteScale(scaleId, item.scale_items_id)));
};