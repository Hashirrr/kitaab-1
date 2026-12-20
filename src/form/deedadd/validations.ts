import * as Yup from 'yup';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { normalizeDeedName } from '@/utils/deedname';

const { DEED_NAME_REQUIRED_HELPER, DEED_NAME_EXISTS_HELPER } = PLACEHOLDERS;

// takenNames are the other main deeds in this category. Names are encrypted, so only the browser can compare them.
export const createDeedAddValidationSchema = (takenNames: string[]) => {
  const taken = new Set(takenNames.map(normalizeDeedName));

  return Yup.object({
    name: Yup.string()
      .trim()
      .required(DEED_NAME_REQUIRED_HELPER)
      .test('unique-deed-name', DEED_NAME_EXISTS_HELPER, (value) => !value || !taken.has(normalizeDeedName(value))),
    description: Yup.string().trim()
  });
};
